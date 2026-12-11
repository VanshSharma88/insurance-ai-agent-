from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
import chromadb


# Load embedding model once
model = SentenceTransformer("all-MiniLM-L6-v2")


def ingest_pdf(pdf_path: str):

    # -----------------------------
    # Read PDF
    # -----------------------------
    reader = PdfReader(pdf_path)

    text = ""

    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted

    # -----------------------------
    # Split into Chunks
    # -----------------------------
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = splitter.split_text(text)

    # -----------------------------
    # Generate Embeddings
    # -----------------------------
    embeddings = model.encode(chunks).tolist()

    # -----------------------------
    # Connect ChromaDB
    # -----------------------------
    client = chromadb.PersistentClient(
        path="./chroma_db"
    )

    # Delete old collection if it exists
    try:
        client.delete_collection("insurance_policies")
    except Exception:
        pass

    collection = client.create_collection(
        name="insurance_policies"
    )

    ids = [f"chunk_{i}" for i in range(len(chunks))]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings
    )

    return {
    "pages": len(reader.pages),
    "chunks": len(chunks)
    }


# For standalone testing
if __name__ == "__main__":

    stats = ingest_pdf("data/policy.pdf")
    print(f"Pages : {stats['pages']}")
    print(f"Chunks: {stats['chunks']}")