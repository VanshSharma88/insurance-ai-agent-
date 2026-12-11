from pydantic import BaseModel, Field


class Decision(BaseModel):

    decision: str = Field(
        description="Insurance decision: APPROVE, DENY or ESCALATE"
    )

    confidence: int = Field(
        description="Confidence score between 0 and 100"
    )

    approved_amount: int = Field(
        default=0,
        description="Approved payable amount in INR. Must be 0 for DENY or ESCALATE. For APPROVE, must equal admissible expenses minus deductible/co-pay, capped by sub-limits and remaining sum insured."
    )

    reasoning: str = Field(
        description="Reason for the decision citing verified claim facts and specific policy rules"
    )


class RelevanceGrade(BaseModel):
    score: float = Field(
        description="Relevance score between 0 and 1"
    )

    reason: str = Field(
        description="Reason for assigning the score"
    )


class HallucinationGrade(BaseModel):
    claim_facts_verified: bool = Field(
        description="True if material claim facts cited in the reasoning are faithfully supported by the claim input without fabricating unmentioned details."
    )

    policy_grounded: bool = Field(
        description="True if all policy clauses, sections, waiting periods, exclusions, and financial limits cited in the reasoning are genuinely supported by the retrieved policy documents (accurate paraphrasing allowed; fabricated clauses/rules fail)."
    )

    decision_consistent: bool = Field(
        description="True if the decision (APPROVE, DENY, ESCALATE) logically follows from the verified claim facts and retrieved policy evidence."
    )

    calculation_verified: bool = Field(
        description="True if the approved amount correctly complies with policy limits, sub-limits, and claimed expenses (0 for DENY and ESCALATE)."
    )

    grounded: bool = Field(
        description="True if ALL four checks (claim_facts_verified, policy_grounded, decision_consistent, calculation_verified) pass. False if any check fails."
    )

    reason: str = Field(
        description="Structured verification assessment explaining the verdict for claim facts, policy grounding, decision consistency, and financial calculations."
    )


class RewrittenQuery(BaseModel):
    rewritten_query: str = Field(
        description="Improved claim query"
    )