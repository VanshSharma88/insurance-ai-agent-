import os
from typing import List
import chromadb
from chromadb.utils.embedding_functions import ONNXMiniLM_L6_V2

# Keep CPU thread count low so memory stays well within Render Free Tier (512 MB)
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
os.environ.setdefault("OMP_NUM_THREADS", "1")

_chroma_client = None
_embedding_fn = None


def get_chroma_client() -> chromadb.PersistentClient:
    """Return a shared ChromaDB PersistentClient instance."""
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path="./chroma_db")
    return _chroma_client


def get_embedding_function() -> ONNXMiniLM_L6_V2:
    """
    Lazy-load a single shared ONNXMiniLM_L6_V2 embedding function.
    Produces 384-dim all-MiniLM-L6-v2 embeddings via onnxruntime without PyTorch.
    """
    global _embedding_fn
    if _embedding_fn is None:
        _embedding_fn = ONNXMiniLM_L6_V2()
    return _embedding_fn


def embed_texts(texts: List[str]) -> List[List[float]]:
    """Encode a list of texts into 384-dimensional float lists."""
    if not texts:
        return []
    ef = get_embedding_function()
    vectors = ef(texts)
    return [vec.tolist() if hasattr(vec, "tolist") else list(vec) for vec in vectors]
