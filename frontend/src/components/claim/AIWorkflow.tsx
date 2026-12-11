import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  FileSearch,
  BrainCircuit,
  ShieldCheck,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface AIWorkflowProps {
  loading: boolean;
  resultLoaded?: boolean;
}

const steps = [
  {
    title: "1. Retrieve Policy Clauses",
    description: "Semantic vector search across ChromaDB chunks",
    icon: Search,
  },
  {
    title: "2. Grade Relevance",
    description: "Verify context quality or rewrite search query",
    icon: FileSearch,
  },
  {
    title: "3. Clause Adjudication",
    description: "Evaluate coverage, waiting periods & sub-limits",
    icon: BrainCircuit,
  },
  {
    title: "4. Grounding Verification",
    description: "Audit facts, citations, logic & payout math",
    icon: ShieldCheck,
  },
  {
    title: "5. Final Verdict Logged",
    description: "Persist decision, confidence & audit trail",
    icon: CheckCircle2,
  },
];

function AIWorkflow({ loading, resultLoaded = false }: AIWorkflowProps) {
  const [elapsedStep, setElapsedStep] = useState(0);

  useEffect(() => {
    if (!loading) return;

    const start = Date.now();
    const interval = setInterval(() => {
      const next = Math.min(
        Math.floor((Date.now() - start) / 650),
        steps.length - 2
      );
      setElapsedStep(next);
    }, 200);

    return () => clearInterval(interval);
  }, [loading]);

  const activeStep = loading ? elapsedStep : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-50/70 px-6 py-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#111827] tracking-tight">
            LangGraph Pipeline
          </h2>
          <p className="text-xs text-[#64748B]">Corrective RAG state machine</p>
        </div>
        <div
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
            resultLoaded
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : loading
              ? "bg-blue-50 text-[#2563EB] border-blue-200 animate-pulse"
              : "bg-slate-100 text-[#64748B] border-[#E2E8F0]"
          }`}
        >
          <Clock size={12} />
          <span>{resultLoaded ? "Completed" : loading ? "Running" : "Ready"}</span>
        </div>
      </div>

      {/* Steps List */}
      <div className="p-5 sm:p-6 space-y-2.5">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isDone = resultLoaded || (loading && index < activeStep);
          const isActive = loading && index === activeStep;

          return (
            <div key={step.title} className="relative">
              {index !== steps.length - 1 && (
                <div
                  className={`absolute left-[20px] top-[40px] h-4 w-px z-0 ${
                    isDone ? "bg-emerald-300" : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex items-center gap-3.5 rounded-xl p-3 transition-colors ${
                  isDone
                    ? "bg-emerald-50/50 border border-emerald-200"
                    : isActive
                    ? "bg-blue-50/60 border border-blue-200"
                    : "hover:bg-slate-50/80 border border-transparent"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isDone
                      ? "bg-emerald-600 text-white shadow-2xs"
                      : isActive
                      ? "bg-[#2563EB] text-white animate-pulse"
                      : "bg-slate-100 text-[#64748B] border border-[#E2E8F0]"
                  }`}
                >
                  <Icon size={15} />
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs sm:text-sm font-semibold truncate ${
                      isDone || isActive ? "text-[#111827]" : "text-[#475569]"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-[#64748B] truncate mt-0.5">{step.description}</p>
                </div>

                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold font-mono ${
                    isDone
                      ? "bg-emerald-100 text-emerald-800"
                      : isActive
                      ? "bg-blue-100 text-blue-800 animate-pulse"
                      : "text-slate-400"
                  }`}
                >
                  {isDone ? "DONE" : isActive ? "ACTIVE" : "IDLE"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default AIWorkflow;
