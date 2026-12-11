from graph.workflow import insurance_graph

# -----------------------------------
# User Input
# -----------------------------------

claim = input("Enter Insurance Claim: ")

# -----------------------------------
# Initial Graph State
# -----------------------------------

initial_state = {
    "claim": claim,

    "retrieved_docs": [],

    "relevance_score": 0.0,
    "relevance_reason": "",

    "rewritten_query": "",
    "retry_count": 0,

    "decision": "",
    "reasoning": "",

    "grounded": False,
    "hallucination_reason": ""
}

# -----------------------------------
# Run LangGraph
# -----------------------------------

result = insurance_graph.invoke(initial_state)

# -----------------------------------
# Final Output
# -----------------------------------

print("\n==============================")
print("Insurance Claim Decision")
print("==============================")

print(f"Decision : {result['decision']}")
print(f"Reason   : {result['reasoning']}")

print("\nGrounded :", result["grounded"])

print("Hallucination Check:")
print(result["hallucination_reason"])