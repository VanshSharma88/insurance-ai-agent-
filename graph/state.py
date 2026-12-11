from typing import TypedDict, List


class InsuranceState(TypedDict, total=False):
    # User Input
    claim: str

    # Retrieval
    retrieved_docs: List[str]

    # Relevance
    relevance_score: float
    relevance_reason: str

    # Query Rewrite
    rewritten_query: str
    retry_count: int

    # Decision
    decision: str
    confidence: int
    approved_amount: int
    reasoning: str
    citations: List[str]

    # Hallucination / Verification
    grounded: bool
    hallucination_reason: str
    verification_checks: dict

    # Web Search
    web_search_used: bool

    # Final Response
    final_answer: str