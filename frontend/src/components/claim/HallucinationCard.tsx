import { motion } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  FileCheck2,
  Calculator,
  Scale,
  Sparkles,
} from "lucide-react";
import type { VerificationChecks } from "../../types/dashboard";

interface HallucinationCardProps {
  grounded: boolean;
  reason: string;
  checks?: VerificationChecks;
}

function HallucinationCard({ grounded, reason, checks }: HallucinationCardProps) {
  const verified = grounded;

  const pillars = [
    {
      title: "Claim Facts",
      desc: "Patient facts matched to submission",
      icon: FileCheck2,
      passed: checks ? checks.claim_facts_verified : verified,
    },
    {
      title: "Policy Grounding",
      desc: "Clauses verified against ChromaDB",
      icon: ShieldCheck,
      passed: checks ? checks.policy_grounded : verified,
    },
    {
      title: "Decision Logic",
      desc: "Verdict follows policy evidence",
      icon: Scale,
      passed: checks ? checks.decision_consistent : verified,
    },
    {
      title: "Amount Calculation",
      desc: "Sub-limits & rules validated",
      icon: Calculator,
      passed: checks ? checks.calculation_verified : verified,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`rounded-xl border ${
        verified ? "border-emerald-200" : "border-amber-200"
      } bg-white shadow-xs overflow-hidden`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between border-b px-6 py-4 ${
          verified
            ? "border-emerald-100 bg-emerald-50/50"
            : "border-amber-100 bg-amber-50/50"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-2xs ${
              verified ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
            }`}
          >
            {verified ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#111827] truncate">
              {verified ? "Verification: Grounded" : "Verification: Manual Review"}
            </h2>
            <p className="text-xs text-[#64748B] truncate">
              {verified
                ? "All 4 verification checks passed"
                : "Flagged by anti-hallucination guardrail"}
            </p>
          </div>
        </div>

        <span
          className={`rounded-lg px-2.5 py-1 text-xs font-bold font-mono shrink-0 ${
            verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
          }`}
        >
          {verified ? "PASS" : "REVIEW"}
        </span>
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-2 text-[#64748B]">
            <Sparkles size={14} className="text-[#2563EB]" />
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Auditor Explanation
            </p>
          </div>
          <p className="text-sm text-[#111827] leading-relaxed font-normal">
            {reason || "No auditor notes returned."}
          </p>
        </div>

        {/* 4 Pillars Breakdown */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
            4-Check Verification Pillars
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                    pillar.passed
                      ? "border-[#E2E8F0] bg-slate-50/50"
                      : "border-rose-200 bg-rose-50/40"
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                      pillar.passed
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="text-xs font-semibold text-[#111827] truncate">
                        {pillar.title}
                      </p>
                      {pillar.passed ? (
                        <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle size={13} className="text-rose-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default HallucinationCard;
