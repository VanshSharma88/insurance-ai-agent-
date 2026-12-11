from typing import List
from pypdf import PdfReader

from vectorstore.embeddings import embed_texts, get_chroma_client


def _split_recursive(
    text: str,
    chunk_size: int,
    separators: List[str],
) -> List[str]:
    """Split text recursively using ordered separators to stay within chunk_size."""
    if len(text) <= chunk_size:
        return [text] if text else []

    sep = ""
    remaining_seps: List[str] = []
    for i, candidate in enumerate(separators):
        if candidate == "" or candidate in text:
            sep = candidate
            remaining_seps = separators[i + 1 :]
            break

    splits = text.split(sep) if sep else list(text)
    chunks: List[str] = []
    current = ""

    for part in splits:
        piece = f"{part}{sep}" if sep and part != splits[-1] else part
        if len(current) + len(piece) <= chunk_size:
            current += piece
        else:
            if current:
                chunks.append(current)
            if len(piece) > chunk_size and remaining_seps:
                chunks.extend(_split_recursive(piece, chunk_size, remaining_seps))
                current = ""
            elif len(piece) > chunk_size:
                for start in range(0, len(piece), chunk_size):
                    chunks.append(piece[start : start + chunk_size])
                current = ""
            else:
                current = piece

    if current:
        chunks.append(current)

    return chunks


def split_text_with_overlap(
    text: str,
    chunk_size: int = 1000,
    chunk_overlap: int = 200,
) -> List[str]:
    """Split text into chunks of at most chunk_size with trailing character overlap."""
    effective_overlap = min(chunk_overlap, max(0, chunk_size // 2))
    core_size = max(1, chunk_size - effective_overlap)
    raw_chunks = _split_recursive(text, core_size, ["\n\n", "\n", ". ", " ", ""])
    if effective_overlap <= 0 or len(raw_chunks) <= 1:
        return [c.strip() for c in raw_chunks if c.strip()]

    overlapped: List[str] = []
    for idx, chunk in enumerate(raw_chunks):
        if idx == 0:
            overlapped.append(chunk.strip())
            continue
        prefix = raw_chunks[idx - 1][-effective_overlap:]
        overlapped.append(f"{prefix}{chunk}".strip())

    return [c for c in overlapped if c]


def ingest_pdf(pdf_path: str):
    reader = PdfReader(pdf_path)

    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted

    chunks = split_text_with_overlap(text, chunk_size=1000, chunk_overlap=200)
    embeddings = embed_texts(chunks)
    client = get_chroma_client()

    try:
        client.delete_collection("insurance_policies")
    except Exception:
        pass

    collection = client.create_collection(name="insurance_policies")

    if chunks:
        ids = [f"chunk_{i}" for i in range(len(chunks))]
        collection.add(
            ids=ids,
            documents=chunks,
            embeddings=embeddings,
        )

    return {
        "pages": len(reader.pages),
        "chunks": len(chunks),
    }


if __name__ == "__main__":
    stats = ingest_pdf("data/policy.pdf")
    print(f"Pages : {stats['pages']}")
    print(f"Chunks: {stats['chunks']}")
