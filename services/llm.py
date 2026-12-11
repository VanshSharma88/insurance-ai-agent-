import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()

PRIMARY_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
FALLBACK_MODEL = os.getenv("GROQ_FALLBACK_MODEL", "qwen/qwen3.8-27b")


def get_structured_llm(schema):
    """
    Returns a structured output LLM with an automatic fallback model
    to guarantee reliability against transient Groq tool errors.
    """
    primary = ChatGroq(model=PRIMARY_MODEL, temperature=0)
    fallback = ChatGroq(model=FALLBACK_MODEL, temperature=0)
    return primary.with_structured_output(schema).with_fallbacks([
        fallback.with_structured_output(schema)
    ])
