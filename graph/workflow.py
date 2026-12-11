from langgraph.graph import StateGraph, END

from graph.state import InsuranceState

from nodes.retrieve import retrieve_node
from nodes.relevance_grader import relevance_grader_node
from nodes.rewrite_query import rewrite_query_node
from nodes.decision import decision_node
from nodes.hallucination_grader import hallucination_grader_node


# -----------------------------
# Build Graph
# -----------------------------

builder = StateGraph(InsuranceState)

# -----------------------------
# Add Nodes
# -----------------------------

builder.add_node("retrieve", retrieve_node)
builder.add_node("relevance_grader", relevance_grader_node)
builder.add_node("rewrite_query", rewrite_query_node)
builder.add_node("decision", decision_node)
builder.add_node("hallucination", hallucination_grader_node)

# -----------------------------
# Entry Point
# -----------------------------

builder.set_entry_point("retrieve")

# -----------------------------
# Retrieve -> Relevance Grader
# -----------------------------

builder.add_edge(
    "retrieve",
    "relevance_grader"
)

# -----------------------------
# Conditional Routing
# -----------------------------

def relevance_router(state: InsuranceState):

    if state["relevance_score"] >= 0.6:
        return "decision"

    if state["retry_count"] >= 2:
        return "decision"

    return "rewrite_query"


builder.add_conditional_edges(
    "relevance_grader",
    relevance_router,
    {
        "decision": "decision",
        "rewrite_query": "rewrite_query"
    }
)

# -----------------------------
# Rewrite -> Retrieve
# -----------------------------

builder.add_edge(
    "rewrite_query",
    "retrieve"
)

# -----------------------------
# Decision -> Hallucination
# -----------------------------

builder.add_edge(
    "decision",
    "hallucination"
)

# -----------------------------
# Final Routing -> END
# -----------------------------

builder.add_edge("hallucination", END)

# -----------------------------
# Compile Graph
# -----------------------------

insurance_graph = builder.compile()