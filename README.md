# Insurance AI Agent — Automated Claim Adjudication

An end-to-end, full-stack **AI-powered Insurance Claim Adjudication Platform** built with **FastAPI**, **LangGraph**, **ChromaDB**, **Groq LLMs**, **SQLite**, **Clerk Auth**, and **React + TypeScript + Tailwind CSS**.

Users upload PDF insurance policies, submit natural-language clinical claims, and receive deterministic, policy-grounded adjudication verdicts (`APPROVE`, `DENY`, or `ESCALATE`) complete with payable INR amounts, confidence scores, cited policy clauses, 4-check anti-hallucination audit results, analytics, and exportable audit logs.

---

## Table of Contents

- [Key Features](#key-features)
- [System Architecture Flowchart](#system-architecture-flowchart)
- [LangGraph Corrective-RAG & Adjudication Flowchart](#langgraph-corrective-rag--adjudication-flowchart)
- [Policy Ingestion Flowchart](#policy-ingestion-flowchart)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Local Setup & Running](#local-setup--running)
- [Testing & Verification](#testing--verification)
- [Deployment Notes](#deployment-notes)

---

## Key Features

- **Corrective RAG Retrieval (`LangGraph`):** Evaluates retrieved policy chunks for relevance (`relevance_grader`) and automatically rewrites search queries (`rewrite_query`, up to 2 retries when `relevance_score < 0.6`) before adjudication.
- **4-Check Anti-Hallucination Auditor:** Independently audits every decision across four criteria:
  1. `claim_facts_verified` — Ensures cited patient facts match the submitted claim without fabrication.
  2. `policy_grounded` — Confirms cited clauses, exclusions, and waiting periods exist in retrieved policy chunks.
  3. `decision_consistent` — Validates that `APPROVE`, `DENY`, or `ESCALATE` logically follows from facts and rules.
  4. `calculation_verified` — Checks sub-limits, remaining sum insured, and enforces `approved_amount = 0` on `DENY`/`ESCALATE`.
  - Any failed check automatically overrides the verdict to **`ESCALATE`** (`approved_amount = 0`) for human review.
- **Prompt-Injection & Rule Enforcement:** Treats claim text strictly as untrusted data and enforces exclusions, waiting periods (30-day initial, 24-month specified disease, 36-month pre-existing), sub-limits, and missing-documentation escalation.
- **Structured LLM with Automatic Fallback:** Uses `ChatGroq` (`openai/gpt-oss-120b`) with Pydantic structured outputs and automatic fallback to `qwen/qwen3.8-27b`.
- **Multi-User Workspace:** Clerk authentication (`X-User-Id` scoping) isolates uploaded policy metadata, dashboard KPIs, analytics, and claim audit history per user in SQLite, with one-click CSV export and claim re-evaluation.

---

## System Architecture Flowchart

```mermaid
flowchart LR
    U["User Browser (React 19 + TypeScript + Vite)"] -->|"Auth Session"| CLK["Clerk Auth"]
    U -->|"HTTP + X-User-Id Header"| API["FastAPI Backend (api.py)"]

    subgraph Backend["Backend Services"]
        API -->|"Upload PDF"| ING["PDF Ingestion (vectorstore/ingest.py)"]
        ING -->|"1000-char / 200-overlap chunks + all-MiniLM-L6-v2"| CHROMA[("ChromaDB Persistent Store")]
        API -->|"Save / Query Policies & Claims"| DB[("SQLite (insurance.db)")]
        API -->|"Invoke StateGraph"| LG["LangGraph Pipeline (graph/workflow.py)"]
        LG <-->|"Semantic Top-4 Query"| CHROMA
        LG <-->|"Structured Output + Fallback"| GROQ["Groq ChatGroq (gpt-oss-120b / qwen3.8-27b)"]
    end
```

---

## LangGraph Corrective-RAG & Adjudication Flowchart

The core adjudication pipeline is defined in `graph/workflow.py`:

```mermaid
flowchart TD
    START(["Start: Claim Input"]) --> RET["retrieve_node (Top-4 chunks via claim or rewritten_query)"]
    RET --> REL["relevance_grader_node (Assigns relevance_score 0.0 - 1.0)"]
    REL --> ROUTER{"relevance_router"}

    ROUTER -->|"score < 0.6 AND retry_count < 2"| REW["rewrite_query_node (Optimize query, retry_count + 1)"]
    REW --> RET

    ROUTER -->|"score >= 0.6 OR retry_count >= 2"| DEC["decision_node (Adjudicate: APPROVE / DENY / ESCALATE)"]
    DEC --> HAL["hallucination_grader_node (4-Check Audit)"]

    HAL --> CHECK{"All 4 checks passed AND grounded == True?"}
    CHECK -->|"Yes"| PASS["Keep Decision & Approved Amount (grounded = True)"]
    CHECK -->|"No"| FAIL["Override: decision = ESCALATE, approved_amount = 0 (grounded = False)"]

    PASS --> END(["End: Persist to SQLite & Return JSON"])
    FAIL --> END
```

---

## Policy Ingestion Flowchart

When a user uploads a policy PDF via `/upload-policy`, `vectorstore/ingest.py` processes it as follows:

```mermaid
flowchart LR
    PDF["Uploaded PDF (.pdf)"] --> SAVE["Save file to uploads/"]
    SAVE --> READ["pypdf.PdfReader (Extract text per page)"]
    READ --> SPLIT["RecursiveCharacterTextSplitter (chunk_size=1000, chunk_overlap=200)"]
    SPLIT --> EMB["SentenceTransformer ('all-MiniLM-L6-v2')"]
    EMB --> STORE["ChromaDB ('insurance_policies' collection)"]
    STORE --> META["SQLite policies table (filename, pages, chunks, user_id)"]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Axios, Framer Motion, Lucide React |
| **Authentication** | Clerk (`@clerk/clerk-react`, `X-User-Id` request scoping) |
| **Backend API** | Python, FastAPI, Uvicorn, Pydantic v2 |
| **AI & Agents** | LangGraph (`StateGraph`), LangChain Core, `langchain-groq` (`openai/gpt-oss-120b` + `qwen/qwen3.8-27b` fallback) |
| **RAG & Embeddings** | ChromaDB (`PersistentClient`), `sentence-transformers` (`all-MiniLM-L6-v2`), `pypdf` |
| **Database** | SQLite (`insurance.db`) |

---

## Project Structure

```text
Insurance-AI-Agent/
├── api.py                      # FastAPI entry point, CORS, and REST endpoints
├── app.py                      # Standalone CLI runner for LangGraph testing
├── requirements.txt            # Python backend dependencies
├── graph/
│   ├── state.py                # InsuranceState TypedDict schema
│   └── workflow.py             # LangGraph StateGraph & conditional routing
├── nodes/
│   ├── retrieve.py             # ChromaDB document retrieval node
│   ├── relevance_grader.py     # Document relevance scoring node
│   ├── rewrite_query.py        # Query optimization node on low relevance
│   ├── decision.py             # Claim adjudication & payout calculation node
│   └── hallucination_grader.py # 4-check grounding & consistency auditor node
├── models/
│   ├── request_models.py       # FastAPI ClaimRequest model
│   └── schemas.py              # Pydantic schemas for structured LLM outputs
├── services/
│   └── llm.py                  # ChatGroq primary + fallback LLM configuration
├── vectorstore/
│   ├── ingest.py               # PDF parsing, chunking, and ChromaDB indexing
│   └── retriever.py            # Semantic similarity query helper
├── database/
│   ├── database.py             # SQLite connection & table initialization
│   ├── crud.py                 # Save policy and claim records
│   └── dashboard.py            # Per-user dashboard stats & claims history queries
├── tests/
│   └── test_adjudication.py    # 10 regression unit tests for adjudication & grounding
└── frontend/
    ├── package.json            # Frontend dependencies & scripts
    ├── vite.config.ts          # Vite + React + Tailwind v4 config
    └── src/
        ├── App.tsx             # Clerk auth guard & application routes
        ├── main.tsx            # ClerkProvider & BrowserRouter root
        ├── context/            # Shared live backend health polling context
        ├── layouts/            # MainLayout (Sidebar + Navbar + Outlet)
        ├── pages/              # Dashboard, UploadPolicy, ClaimPage, Analytics, History, SignIn/SignUp
        ├── components/         # Modular dashboard, claim, upload, and layout components
        ├── services/api.ts     # Typed Axios client
        └── types/dashboard.ts  # TypeScript interfaces
```

---

## API Reference

All user-scoped endpoints require the `X-User-Id` request header (provided automatically by the Clerk-authenticated frontend).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check returning API status, active ChromaDB `vector_chunks` count, and `primary_model` |
| `POST` | `/upload-policy` | Accepts multipart PDF `file`, indexes chunks into ChromaDB, and stores metadata in SQLite |
| `POST` | `/claim` | Accepts `{ "claim": "..." }`, runs `insurance_graph`, saves record, and returns verdict, reasoning, confidence, `approved_amount`, `grounded`, `verification_checks`, and `retrieved_docs` |
| `GET` | `/dashboard` | Returns latest uploaded policy, aggregate claim counts (`total_claims`, `approved`, `denied`, `escalated`), and last 10 claims |
| `GET` | `/claims/history` | Returns full chronological claim history for the authenticated user |

---

## Local Setup & Running

### Prerequisites

- Python 3.10+
- Node.js 18+ & npm
- A **Groq API Key** (`GROQ_API_KEY`)
- A **Clerk Publishable Key** (`VITE_CLERK_PUBLISHABLE_KEY`)

### 1. Backend Setup

```bash
# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
GROQ_FALLBACK_MODEL=qwen/qwen3.8-27b
```

Start the FastAPI server:

```bash
uvicorn api:app --host 127.0.0.1 --port 8000
```

*(Optional CLI mode for quick terminal testing after ingesting `data/policy.pdf`: `python app.py`)*

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `frontend/.env.local` file:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the Vite development server:

```bash
npm run dev
```

Open **http://localhost:5173/** in your browser, sign in with Clerk, upload a policy PDF on **Upload Policy**, and evaluate claims on **Submit Claim**.

---

## Testing & Verification

### Backend Regression Suite

Runs 10 unit tests covering explicit exclusions, waiting periods, covered inpatient claims, missing proof escalation, unknown benefits, fabricated citations, calculation errors, prompt injection, paraphrased denials, and contradictory claim facts:

```bash
./venv/bin/python -m unittest discover -s tests -v
```

### Frontend Lint & Production Build

```bash
cd frontend
npm run lint
npm run build
```

---

## Deployment Notes

- **Backend (Railway / Render / Docker):** Run `uvicorn api:app --host 0.0.0.0 --port $PORT`. Ensure sufficient memory for `torch` + `sentence-transformers` (`all-MiniLM-L6-v2`), mount persistent storage for `insurance.db` and `chroma_db/`, and add your production frontend URL to `CORSMiddleware` `allow_origins` in `api.py`.
- **Frontend (Vercel / Netlify):** Set root directory to `frontend`, build command to `npm run build`, output directory to `dist`, and configure `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_API_BASE_URL`. Add an SPA rewrite rule (`/* -> /index.html`) and whitelist your deployed domain in the Clerk Dashboard.
