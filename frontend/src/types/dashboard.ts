export interface PolicyRecord {
  filename: string;
  pages: number;
  chunks: number;
  uploaded_at: string;
}

export interface ClaimRecord {
  id: number;
  claim: string;
  decision: "APPROVE" | "DENY" | "ESCALATE";
  grounded: boolean;
  created_at: string;
  approved_amount?: number | null;
  confidence?: number;
  reasoning?: string;
}

export interface ClaimHistoryRecord extends ClaimRecord {
  confidence: number;
  reasoning: string;
}

export interface DashboardStats {
  total_claims: number;
  approved: number;
  denied: number;
  escalated: number;
}

export interface DashboardData {
  policy: PolicyRecord | null;
  stats: DashboardStats;
  recent_claims: ClaimRecord[];
}

export interface VerificationChecks {
  claim_facts_verified: boolean;
  policy_grounded: boolean;
  decision_consistent: boolean;
  calculation_verified: boolean;
}

export interface ClaimResponse {
  decision: "APPROVE" | "DENY" | "ESCALATE" | string;
  reasoning: string;
  confidence?: number;
  approved_amount?: number;
  grounded: boolean;
  hallucination_reason: string;
  verification_checks?: VerificationChecks;
  retrieved_docs?: string[];
}

export interface UploadPolicyResponse {
  success: boolean;
  message: string;
  filename?: string;
  pages?: number;
  chunks_created?: number;
}

export interface BackendHealth {
  status: string;
  message: string;
  vector_chunks?: number;
  primary_model?: string;
}
