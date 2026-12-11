import chromadb
from sentence_transformers import SentenceTransformer

client = chromadb.PersistentClient(
    path="./chroma_db"
)

# Load embedding model once, matching vectorstore/ingest.py
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")


def retrieve_documents(claim: str, n_results: int = 4):
    try:
        collection = client.get_collection(name="insurance_policies")
    except Exception:
        return []

    count = collection.count()
    if count == 0:
        return []

    # Encode query with SentenceTransformer to match the ingestion vector space
    query_embedding = embedding_model.encode([claim]).tolist()

    results = collection.query(
        query_embeddings=query_embedding,
        n_results=min(n_results, count)
    )

    if results.get("documents") and len(results["documents"]) > 0:
        return results["documents"][0]
    return []


if __name__ == "__main__":

    docs = retrieve_documents("Heart surgery")

    for i, doc in enumerate(docs):
        print(f"\nChunk {i+1}")
        print(doc)