from graph.state import InsuranceState
from vectorstore.retriever import retrieve_documents


def retrieve_node(state: InsuranceState):

    # Read query from state (use rewritten query if available)
    query = state.get("rewritten_query") if state.get("rewritten_query") else state["claim"]

    # Retrieve relevant policy documents
    retrieved_docs = retrieve_documents(query)

    # Return updates to the state
    return {
        "retrieved_docs": retrieved_docs
    }