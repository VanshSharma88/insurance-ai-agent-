from graph.state import InsuranceState
from models.schemas import RelevanceGrade
from services.llm import get_structured_llm

structured_llm = get_structured_llm(RelevanceGrade)


def relevance_grader_node(state: InsuranceState):

    claim = state["claim"]
    retrieved_docs = "\n".join(state["retrieved_docs"])

    prompt = f"""
You are an expert insurance document relevance grader.

Claim:
{claim}

Retrieved Documents:
{retrieved_docs}

Determine whether these retrieved documents are relevant enough
to evaluate the insurance claim.

Scoring Rules:

1.0 = Completely relevant
0.8 = Mostly relevant
0.6 = Somewhat relevant
0.3 = Slightly relevant
0.0 = Completely unrelated

Return:
- score
- reason
"""

    result = structured_llm.invoke(prompt)

    return {
        "relevance_score": result.score,
        "relevance_reason": result.reason,
    }