from vectorstore.embeddings import embed_texts, get_chroma_client


def retrieve_documents(claim: str, n_results: int = 4):
    client = get_chroma_client()
    try:
        collection = client.get_collection(name="insurance_policies")
    except Exception:
        return []

    count = collection.count()
    if count == 0:
        return []

    # Encode query using shared ONNX all-MiniLM-L6-v2 embedding function
    query_embedding = embed_texts([claim])

    results = collection.query(
        query_embeddings=query_embedding,
        n_results=min(n_results, count),
    )

    if results.get("documents") and len(results["documents"]) > 0:
        return results["documents"][0]
    return []


if __name__ == "__main__":
    docs = retrieve_documents("Heart surgery")

    for i, doc in enumerate(docs):
        print(f"\nChunk {i+1}")
        print(doc)
