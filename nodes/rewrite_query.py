from graph.state import InsuranceState
from models.schemas import RewrittenQuery
from services.llm import get_structured_llm

structured_llm = get_structured_llm(RewrittenQuery)


def rewrite_query_node(state: InsuranceState):

    claim = state["claim"]
    relevance_reason = state["relevance_reason"]

    prompt = f"""
You are an expert insurance search query optimizer.

Original Claim:
{claim}

Reason Retrieval Failed:
{relevance_reason}

Your task is to rewrite the claim so that semantic retrieval
from the insurance policy becomes more accurate.

Rules:

1. Preserve the original meaning.
2. Do NOT invent new facts.
3. Add medically relevant terms only if implied.
4. Make the query more descriptive.
5. Return only the rewritten query.
"""

    result = structured_llm.invoke(prompt)

    return {
        "rewritten_query": result.rewritten_query,
        "retry_count": state["retry_count"] + 1
    }