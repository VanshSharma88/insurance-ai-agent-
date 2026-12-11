import { motion } from "framer-motion";
import { ShieldCheck, BrainCircuit, Zap, CheckCircle2, Upload, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ClaimHeroProps {
  activePolicyName?: string | null;
  totalChunks?: number;
  backendOnline?: boolean;
}

function ClaimHero({
  activePolicyName,
  totalChunks = 0,
  backendOnline = true,
}: ClaimHeroProps) {
  const navigate = useNavigate();

  const capabilities = [
    {
      icon: BrainCircuit,
      title: "LangGraph Orchestration",
      description: "Stateful conditional workflow with relevance grading and automatic query rewriting.",
    },
    {
      icon: Zap,
      title: "ChromaDB Semantic Retrieval",
      description: "Vector embeddings match diagnosis and procedure details to active policy clauses.",
    },
    {
      icon: ShieldCheck,
      title: "4-Check Grounding Auditor",
      description: "Independently verifies claim facts, policy citations, logic, and payout math.",
    },
  ];

  const hasPolicy = Boolean(activePolicyName) || totalChunks > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                !backendOnline
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : hasPolicy
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  !backendOnline
                    ? "bg-rose-500"
                    : hasPolicy
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-amber-500"
                }`}
              />
              {!backendOnline
                ? "Backend Offline"
                : hasPolicy
                ? "RAG Engine Live"
                : "No Policy Indexed"}
            </span>
            <span className="text-sm text-slate-300">·</span>
            <span className="text-xs sm:text-sm text-[#64748B] font-medium">
              {hasPolicy
                ? "Ready for real-time claim evaluation"
                : "Upload a policy PDF first to index clauses"}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            AI Adjudication Engine
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Evaluate medical claims against indexed clauses with strict grounding verification and automated payout calculation.
          </p>
        </div>

        <div className="flex items-center gap-3.5 self-start lg:self-auto rounded-xl bg-slate-50/80 border border-[#E2E8F0] px-4 py-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg shadow-2xs ${
              hasPolicy ? "bg-blue-50 text-[#2563EB]" : "bg-amber-50 text-amber-600"
            }`}
          >
            {hasPolicy ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          </div>
          <div className="text-left min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Active Policy
            </p>
            <p
              className="text-sm font-bold text-[#111827] truncate max-w-[200px] sm:max-w-[260px]"
              title={activePolicyName || "No policy uploaded"}
            >
              {activePolicyName || (totalChunks > 0 ? "Indexed Vector Store" : "None Loaded")}
            </p>
          </div>
          {hasPolicy ? (
            <span className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1 text-xs font-bold font-mono text-[#111827] shrink-0">
              {totalChunks} Chunks
            </span>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/upload")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors shrink-0"
            >
              <Upload size={12} />
              <span>Upload</span>
            </button>
          )}
        </div>
      </div>

      {/* Feature capabilities row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {capabilities.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-xl bg-slate-50/70 border border-[#E2E8F0] p-5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] shadow-2xs text-[#2563EB]">
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#111827] leading-snug">{item.title}</p>
                <p className="text-xs text-[#64748B] leading-relaxed mt-1">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default ClaimHero;
