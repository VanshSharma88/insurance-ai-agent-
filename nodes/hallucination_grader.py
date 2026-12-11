from graph.state import InsuranceState
from models.schemas import HallucinationGrade
from services.llm import get_structured_llm

structured_llm = get_structured_llm(HallucinationGrade)


def hallucination_grader_node(state: InsuranceState):

    claim = state["claim"]
    retrieved_docs = "\n".join(state["retrieved_docs"])
    decision = state["decision"]
    reasoning = state["reasoning"]
    approved_amount = state.get("approved_amount", 0)

    prompt = f"""
You are an expert insurance adjudication verification and hallucination auditor.

Your job is to independently audit an insurance claim adjudication decision by evaluating three distinct information sources:
1. CLAIM INPUT: The authentic source of user claim facts (treatment type, bill amount, dates, accident status, hospitalization status, available documents).
2. RETRIEVED POLICY EVIDENCE: The authentic source of policy rules (covered benefits, exclusions, waiting periods, sub-limits, general conditions).
3. ADJUDICATION DECISION: The decision, approved amount, and reasoning produced by the adjudicator.

CLAIM INPUT:
{claim}

RETRIEVED POLICY EVIDENCE:
{retrieved_docs}

ADJUDICATION DECISION TO AUDIT:
Decision: {decision}
Approved Amount: ₹{approved_amount}
Reasoning: {reasoning}

AUDIT INSTRUCTIONS (Evaluate all 4 distinct checks):

1. CLAIM-FACT VERIFICATION (claim_facts_verified):
- Check whether the material claim facts cited in the reasoning (e.g. treatment received, bill amount, dates, accident status, outpatient/inpatient status) are faithfully supported by the CLAIM INPUT.
- CRITICAL: DO NOT require claim-specific facts to appear in the policy documents! The policy does not and should not mention the patient's individual bill, treatment date, or clinic visit.
- If the reasoning assumes or fabricates material claim facts not present in the claim input, this check FAILS (False).

2. POLICY-GROUNDING VERIFICATION (policy_grounded):
- Check whether policy clauses, sections, waiting periods, exclusions, and financial terms cited in the reasoning actually exist in the RETRIEVED POLICY EVIDENCE.
- Accurate paraphrasing of policy clauses IS FULLY ACCEPTABLE and MUST PASS. Exact word-for-word lexical overlap is not required.
- However, fabricated policy clauses, non-existent sections, invented waiting periods, or citations that do not substantively support the stated rule MUST FAIL (False).

3. DECISION-CONSISTENCY VERIFICATION (decision_consistent):
- Check whether the decision (APPROVE, DENY, ESCALATE) logically follows from the verified claim facts and retrieved policy evidence:
  * A supported policy exclusion or unsatisfied waiting period applied to verified claim facts -> DENY is consistent.
  * A supported coverage clause with satisfied hospitalization/day-care conditions and no exclusions -> APPROVE is consistent.
  * Missing required proof, contradictory claim dates, ambiguous policy terms, or unknown benefits with no applicable policy clause -> ESCALATE is consistent.
  * If the adjudicator approved or denied without supporting policy evidence, or failed to escalate when essential proof is missing, this check FAILS (False).

4. CALCULATION VERIFICATION (calculation_verified):
- For DENY and ESCALATE: approved_amount must be exactly 0.
- For APPROVE: approved_amount must not exceed admissible expenses, applicable sub-limits, or the remaining sum insured specified in the policy evidence.
- If the calculation exceeds limits or awards money on a denied/escalated claim, this check FAILS (False).

OVERALL VERDICT:
- grounded = True ONLY IF ALL FOUR CHECKS (claim_facts_verified, policy_grounded, decision_consistent, calculation_verified) ARE TRUE.
- grounded = False if ANY of the four checks fails.
- In reason, provide a concise explanation addressing Claim Facts, Policy Grounding, Decision Consistency, and Financial Calculations.
"""

    result = structured_llm.invoke(prompt)

    all_passed = (
        bool(result.claim_facts_verified) and
        bool(result.policy_grounded) and
        bool(result.decision_consistent) and
        bool(result.calculation_verified) and
        bool(result.grounded)
    )

    updates = {
        "grounded": all_passed,
        "hallucination_reason": result.reason,
        "verification_checks": {
            "claim_facts_verified": bool(result.claim_facts_verified),
            "policy_grounded": bool(result.policy_grounded),
            "decision_consistent": bool(result.decision_consistent),
            "calculation_verified": bool(result.calculation_verified),
        },
    }

    # If verification failed (ungrounded policy citation, fabricated facts, inconsistent decision, or bad calculation)
    # escalate safely to human review
    if not all_passed:
        updates["decision"] = "ESCALATE"
        updates["approved_amount"] = 0

    return updates