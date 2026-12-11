from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, UploadFile, File, Header, HTTPException
from typing import Optional
import os
import shutil
from fastapi.middleware.cors import CORSMiddleware
from database.database import init_db
from graph.workflow import insurance_graph
from models.request_models import ClaimRequest
from vectorstore.ingest import ingest_pdf
from database.crud import save_policy, save_claim
from database.dashboard import get_dashboard_data, get_claims_history

app = FastAPI(
    title="Insurance AI Agent",
    description="AI-powered Insurance Claim Adjudication using LangGraph + RAG",
    version="1.0.0"
)

from fastapi.responses import JSONResponse
from fastapi import Request

init_db()

default_origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://insurance-ai-agent-iota.vercel.app",
]
extra_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=default_origins + extra_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print("Unhandled Exception occurred:", exc)
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
    )


def get_user_id(x_user_id: Optional[str]) -> str:
    """Extract and validate the Clerk user ID from the request header."""
    if not x_user_id:
        raise HTTPException(status_code=401, detail="Missing X-User-Id header")
    return x_user_id


# =====================================
# Health Check
# =====================================

@app.get("/")
def home():
    vector_chunks = 0
    try:
        from vectorstore.embeddings import get_chroma_client
        collection = get_chroma_client().get_collection(name="insurance_policies")
        vector_chunks = collection.count()
    except Exception:
        vector_chunks = 0

    return {
        "status": "running",
        "message": "Insurance AI Agent API 🚀",
        "vector_chunks": vector_chunks,
        "primary_model": os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
    }


# =====================================
# Dashboard Data (per-user)
# =====================================

@app.get("/dashboard")
def dashboard(x_user_id: Optional[str] = Header(default=None)):
    user_id = get_user_id(x_user_id)
    return get_dashboard_data(user_id)


# =====================================
# Claims History (per-user)
# =====================================

@app.get("/claims/history")
def claims_history(x_user_id: Optional[str] = Header(default=None)):
    user_id = get_user_id(x_user_id)
    return get_claims_history(user_id)


# =====================================
# Upload Insurance Policy
# =====================================

@app.post("/upload-policy")
async def upload_policy(
    file: UploadFile = File(...),
    x_user_id: Optional[str] = Header(default=None),
):
    user_id = get_user_id(x_user_id)

    # Validate file type
    if not file.filename.endswith(".pdf"):
        return {
            "success": False,
            "message": "Only PDF files are allowed."
        }

    # Create uploads folder if it doesn't exist
    os.makedirs("uploads", exist_ok=True)

    # Save uploaded PDF
    file_path = os.path.join("uploads", file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Generate embeddings and store in ChromaDB
    stats = ingest_pdf(file_path)

    # Save policy metadata to SQLite (scoped to user)
    save_policy(
        filename=file.filename,
        pages=stats["pages"],
        chunks=stats["chunks"],
        user_id=user_id,
    )

    return {
        "success": True,
        "message": "Policy uploaded successfully.",
        "filename": file.filename,
        "pages": stats["pages"],
        "chunks_created": stats["chunks"]
    }
    


# =====================================
# Process Insurance Claim
# =====================================

@app.post("/claim")
def process_claim(
    request: ClaimRequest,
    x_user_id: Optional[str] = Header(default=None),
):
    user_id = get_user_id(x_user_id)

    try:
        initial_state = {
            "claim": request.claim,
            "retrieved_docs": [],
            "relevance_score": 0.0,
            "relevance_reason": "",
            "rewritten_query": "",
            "retry_count": 0,
            "decision": "",
            "confidence": 0,
            "approved_amount": 0,
            "reasoning": "",
            "grounded": False,
            "hallucination_reason": ""
        }

        print("STEP 1 - Invoking LangGraph")
        result = insurance_graph.invoke(initial_state)

        print("STEP 2 - LangGraph Result")
        print(result)

        print("STEP 3 - Saving Claim")
        save_claim(
            claim=request.claim,
            decision=result["decision"],
            confidence=result["confidence"],
            grounded=result["grounded"],
            reasoning=result["reasoning"],
            user_id=user_id,
            approved_amount=result.get("approved_amount", 0),
        )

        print("STEP 4 - Claim Saved Successfully")

        return {
            "decision": result["decision"],
            "reasoning": result["reasoning"],
            "confidence": result["confidence"],
            "approved_amount": result.get("approved_amount", 0),
            "grounded": result["grounded"],
            "hallucination_reason": result["hallucination_reason"],
            "verification_checks": result.get("verification_checks"),
            "retrieved_docs": result["retrieved_docs"]
        }

    except Exception as e:
        print("ERROR OCCURRED:", e)
        raise HTTPException(status_code=500, detail=str(e))

    