import { SignIn } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import { Shield, CheckCircle2, Cpu, FileSearch } from "lucide-react";

const highlights = [
  {
    icon: FileSearch,
    title: "Corrective RAG Retrieval",
    desc: "Automatic relevance grading and query rewriting across PDF policy clauses.",
  },
  {
    icon: Cpu,
    title: "LangGraph Adjudication",
    desc: "Deterministic evaluation of exclusions, waiting periods, and sub-limits.",
  },
  {
    icon: CheckCircle2,
    title: "4-Check Hallucination Auditor",
    desc: "Verifies claim facts, policy citations, logic, and payable amounts.",
  },
];

export default function SignInPage() {
  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      {/* Left Enterprise Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[42%] flex-col justify-between bg-[#0D1830] text-white p-12 relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-md">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight block">Insurance AI Agent</span>
            <span className="text-xs text-[#94A3B8]">Automated Claim Adjudication</span>
          </div>
        </div>

        <div className="space-y-8 my-auto py-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#142140] border border-[#1E2E55] px-3 py-1 text-xs font-semibold text-blue-300">
              Enterprise Adjudication Platform
            </span>
            <h2 className="text-3xl font-bold tracking-tight leading-tight">
              Policy-grounded claim decisions in seconds.
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-md">
              Upload insurance policy documents, evaluate clinical claims with LangGraph, and audit every decision with zero-hallucination verification.
            </p>
          </div>

          <div className="space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl bg-[#142140]/80 border border-[#1E2E55] p-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/20 text-blue-400">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          Powered by FastAPI · LangGraph · ChromaDB · Groq LPU
        </p>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md space-y-6"
        >
          <div className="lg:hidden text-center space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-md">
              <Shield className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold text-[#111827] tracking-tight">
              Insurance AI Agent
            </h1>
            <p className="text-xs text-[#64748B]">Sign in to access your adjudication workspace</p>
          </div>

          <div className="flex justify-center">
            <SignIn
              path="/sign-in"
              routing="path"
              signUpUrl="/sign-up"
              appearance={{
                elements: {
                  card: "shadow-sm border border-[#E2E8F0] bg-white rounded-2xl",
                  headerTitle: "text-[#111827] font-bold text-lg",
                  headerSubtitle: "text-[#64748B] text-xs",
                  socialButtonsBlockButton:
                    "border border-[#E2E8F0] hover:bg-slate-50 text-[#111827] text-xs font-medium rounded-xl transition-all",
                  formButtonPrimary:
                    "bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl transition-all py-2.5 shadow-xs",
                  formFieldLabel: "text-xs font-semibold text-[#111827]",
                  formFieldInput:
                    "border border-[#E2E8F0] bg-slate-50/70 focus:border-[#2563EB] focus:bg-white text-xs rounded-xl transition-all py-2.5",
                  footerActionLink: "text-[#2563EB] hover:text-[#1D4ED8] text-xs font-semibold",
                },
              }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
