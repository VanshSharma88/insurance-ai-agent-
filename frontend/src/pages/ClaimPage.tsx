import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, AlertCircle, FileSearch } from "lucide-react";

import { adjudicateClaim, fetchDashboard, API_BASE_URL } from "../services/api";
import { useBackendHealth } from "../context/backendHealthContext";
import type { ClaimResponse, PolicyRecord } from "../types/dashboard";
import ClaimHero from "../components/claim/ClaimHero";
import ClaimPrompt from "../components/claim/ClaimPrompt";
import AIWorkflow from "../components/claim/AIWorkflow";
import DecisionCard from "../components/claim/DecisionCard";
import EvidenceCard from "../components/claim/EvidenceCard";
import HallucinationCard from "../components/claim/HallucinationCard";

function ClaimPage() {
  const { user } = useUser();
  const location = useLocation();
  const { online, health } = useBackendHealth();

  const prefilledClaim =
    (location.state as { claimText?: string } | null)?.claimText ?? "";

  const [claim, setClaim] = useState(prefilledClaim);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClaimResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyRecord | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    fetchDashboard(user.id)
      .then((d) => setActivePolicy(d.policy))
      .catch(() => {});
  }, [user?.id]);

  async function analyzeClaim() {
    if (!claim.trim() || !user?.id) return;

    setLoading(true);
    setResult(null);
    setErrorMessage(null);

    try {
      const data = await adjudicateClaim(claim, user.id);
      setResult(data);
    } catch (error: unknown) {
      const errObj = error as {
        response?: { data?: { detail?: string } };
        message?: string;
      };
      const detail =
        errObj.response?.data?.detail ||
        errObj.message ||
        `Failed to analyze claim. Please ensure backend at ${API_BASE_URL} is reachable.`;
      setErrorMessage(detail);
    } finally {
      setLoading(false);
    }
  }

  const chunkCount = activePolicy?.chunks ?? health?.vector_chunks ?? 0;

  return (
    <div className="w-full space-y-8 pb-16 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Adjudicate Claim
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Submit clinical claim records for multi-agent policy verification, exclusion detection, and settlement calculation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              online
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                online ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
              }`}
            />
            {online ? "Evaluation Engine Online" : "Engine Offline"}
          </span>
        </div>
      </div>

      {/* Hero Overview with Real Policy Data */}
      <ClaimHero
        activePolicyName={activePolicy?.filename}
        totalChunks={chunkCount}
        backendOnline={online}
      />

      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: Prompt & Results */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <ClaimPrompt
            claim={claim}
            setClaim={setClaim}
            loading={loading}
            onAnalyze={analyzeClaim}
            onClear={() => {
              setClaim("");
              setResult(null);
              setErrorMessage(null);
            }}
          />

          {errorMessage && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-5 text-rose-800 text-sm">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <span className="font-bold">Evaluation Failed: </span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <DecisionCard
                  decision={result.decision}
                  reasoning={result.reasoning}
                  confidence={result.confidence}
                  approvedAmount={result.approved_amount}
                  grounded={result.grounded}
                />

                <EvidenceCard
                  documents={
                    result.retrieved_docs && result.retrieved_docs.length > 0
                      ? result.retrieved_docs
                      : ["No retrieved evidence returned from backend vectorstore."]
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: AI Workflow & Verification Card */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-28">
          <AIWorkflow loading={loading} resultLoaded={!!result} />

          <AnimatePresence>
            {result ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <HallucinationCard
                  grounded={result.grounded}
                  reason={result.hallucination_reason}
                  checks={result.verification_checks}
                />
              </motion.div>
            ) : !loading ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center shadow-xs">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#64748B] mb-3">
                  <FileSearch size={22} />
                </div>
                <h3 className="text-sm font-semibold text-[#111827]">
                  Awaiting Claim Input
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 leading-relaxed max-w-xs mx-auto">
                  Enter patient diagnosis and medical expenses on the left to trigger real-time semantic retrieval and 4-check grounding verification.
                </p>
                <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
                  <Sparkles size={13} className="text-[#2563EB]" />
                  <span>Powered by LangGraph &amp; ChromaDB</span>
                </div>
              </div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default ClaimPage;
