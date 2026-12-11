import {
  Cpu,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Play,
  ArrowRight,
  GitBranch,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBackendHealth } from "../../context/backendHealthContext";

function EngineTelemetry() {
  const navigate = useNavigate();
  const { online, health } = useBackendHealth();

  const workflowStages = [
    { num: "1", title: "Retrieve", desc: "ChromaDB RAG" },
    { num: "2", title: "Grade", desc: "Relevance / rewrite" },
    { num: "3", title: "Adjudicate", desc: "Clause reasoning" },
    { num: "4", title: "Audit", desc: "4-check grounding" },
  ];

  const modelLabel = health?.primary_model
    ? health.primary_model.split("/").pop()
    : "gpt-oss-120b";

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between h-full space-y-6">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">
              Adjudication Engine
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Conditional LangGraph corrective-RAG pipeline
            </p>
          </div>
          <span
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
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
            {online ? "Operational" : "Offline"}
          </span>
        </div>

        {/* 2x2 Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
              LLM Engine &amp; Model
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <Cpu size={16} className="text-[#2563EB] shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-[#111827] truncate font-mono">
                Groq · {modelLabel}
              </span>
            </div>
            <span className="text-xs text-[#64748B] block mt-1">
              Structured output with automatic fallback
            </span>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
              Workflow Framework
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <GitBranch size={16} className="text-indigo-600 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-[#111827] truncate font-mono">
                LangGraph StateGraph
              </span>
            </div>
            <span className="text-xs text-[#64748B] block mt-1">
              Conditional query-rewrite loop (max 2 retries)
            </span>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
              Grounding Verification
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-[#111827] font-mono">
                4-Check Auditor
              </span>
            </div>
            <span className="text-xs text-[#64748B] block mt-1">
              Auto-escalates ungrounded verdicts
            </span>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
              Vector Store Index
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <Zap size={16} className="text-amber-500 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-[#111827] font-mono">
                {online ? `${health?.vector_chunks ?? 0} Chunks` : "Unavailable"}
              </span>
            </div>
            <span className="text-xs text-[#64748B] block mt-1">
              ChromaDB · all-MiniLM-L6-v2
            </span>
          </div>
        </div>

        {/* 4-Stage Workflow Stepper */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block">
            Adjudication Execution Pipeline
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 items-center">
            {workflowStages.map((stage, idx) => (
              <div key={stage.title} className="relative flex items-center">
                <div className="w-full rounded-xl border border-[#E2E8F0] bg-slate-50/80 p-3 text-center">
                  <span className="text-xs font-bold text-[#2563EB] block">
                    0{stage.num}
                  </span>
                  <span className="text-xs font-bold text-[#111827] block truncate mt-0.5">
                    {stage.title}
                  </span>
                  <span className="text-[11px] text-[#64748B] block truncate mt-0.5">
                    {stage.desc}
                  </span>
                </div>

                {idx < workflowStages.length - 1 && (
                  <ArrowRight
                    size={14}
                    className="absolute -right-2 text-slate-400 z-10 hidden sm:block pointer-events-none"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs sm:text-sm text-[#64748B]">
        {online ? (
          <span className="flex items-center gap-2 text-emerald-700 font-medium">
            <CheckCircle2 size={15} className="text-emerald-600" />
            <span>Evaluation Engine Ready</span>
          </span>
        ) : (
          <span className="flex items-center gap-2 text-rose-700 font-medium">
            <AlertCircle size={15} className="text-rose-600" />
            <span>Backend Disconnected</span>
          </span>
        )}

        <button
          onClick={() => navigate("/claim")}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors cursor-pointer"
        >
          <Play size={12} className="fill-[#2563EB] text-[#2563EB]" />
          <span>Run Test Claim</span>
        </button>
      </div>
    </div>
  );
}

export default EngineTelemetry;
