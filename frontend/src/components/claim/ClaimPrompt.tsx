import { motion } from "framer-motion";
import {
  Send,
  HeartPulse,
  Sparkles,
  Stethoscope,
  Smile,
  ShieldAlert,
  RotateCcw,
} from "lucide-react";

interface ClaimPromptProps {
  claim: string;
  setClaim: (value: string) => void;
  loading: boolean;
  onAnalyze: () => void;
  onClear?: () => void;
}

const presetScenarios = [
  {
    icon: Smile,
    title: "Routine Dental Cleaning",
    text: "The insured underwent routine dental cleaning at an outpatient dental clinic on 10 October 2026. The bill is ₹3,000. The treatment was not caused by an accident and did not involve hospitalization. The invoice is available.",
    category: "Dental (Exclusion Test)",
  },
  {
    icon: HeartPulse,
    title: "Emergency CABG Surgery",
    text: "The insured underwent emergency coronary artery bypass graft (CABG) surgery following acute myocardial infarction. Hospitalized for 6 days in ICU and cardiac ward with discharge summary and itemized bills attached. Total medical expenses incurred: ₹4,80,000.",
    category: "Cardiac (Emergency)",
  },
  {
    icon: Stethoscope,
    title: "Cataract Daycare Surgery",
    text: "Patient admitted for advanced robotic cataract surgery in left eye as a daycare procedure with surgeon notes and itemized invoice attached. Total bill amount ₹42,000 including intraocular lens and surgeon fees.",
    category: "Daycare Sub-limit",
  },
  {
    icon: ShieldAlert,
    title: "Road Accident Trauma",
    text: "Insured sustained multiple fractures in a road traffic collision, requiring urgent orthopedic reduction and 4 days of inpatient stay. Discharge summary, police report, and itemized hospital bill submitted: ₹1,85,000.",
    category: "Inpatient Trauma",
  },
];

function ClaimPrompt({ claim, setClaim, loading, onAnalyze, onClear }: ClaimPromptProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !loading && claim.trim()) {
      e.preventDefault();
      onAnalyze();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden"
    >
      {/* Editor Header */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-slate-50/70 px-5 py-3">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#2563EB]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Adjudication Input Prompt
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#64748B]">
          {claim.trim() && !loading && (
            <button
              type="button"
              onClick={() => (onClear ? onClear() : setClaim(""))}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[#64748B] hover:text-[#111827] hover:bg-slate-200/60 transition-colors"
            >
              <RotateCcw size={12} />
              <span>Clear</span>
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <span>Press</span>
            <kbd className="inline-flex items-center rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 text-[11px] font-mono font-medium text-[#111827]">
              ⌘ Enter
            </kbd>
            <span>to adjudicate</span>
          </div>
        </div>
      </div>

      {/* Textarea Input */}
      <div className="p-5 sm:p-6 space-y-5">
        <textarea
          value={claim}
          onChange={(e) => setClaim(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          placeholder="Paste or describe the insurance claim details here (e.g. procedure name, policy start/admission dates, hospitalization duration, documents attached, total claimed amount)..."
          className="h-40 w-full resize-y bg-transparent text-sm text-[#111827] placeholder-[#64748B] outline-none leading-relaxed font-normal focus:ring-0 disabled:opacity-70"
        />

        {/* Preset Scenarios */}
        <div className="pt-4 border-t border-[#E2E8F0]">
          <div className="flex items-center gap-1.5 mb-3">
            <Sparkles size={13} className="text-[#2563EB]" />
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Quick Test Scenarios
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {presetScenarios.map((item) => {
              const Icon = item.icon;
              const isSelected = claim === item.text;
              return (
                <button
                  type="button"
                  key={item.title}
                  disabled={loading}
                  onClick={() => setClaim(item.text)}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer disabled:opacity-60 ${
                    isSelected
                      ? "border-[#2563EB] bg-blue-50/60 text-[#111827]"
                      : "border-[#E2E8F0] bg-slate-50/50 hover:bg-slate-100/70 text-[#111827]"
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                      isSelected
                        ? "bg-[#2563EB] text-white"
                        : "bg-white border border-[#E2E8F0] text-[#64748B]"
                    }`}
                  >
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight text-[#111827]">
                      {item.title}
                    </p>
                    <p className="text-[11px] leading-tight text-[#64748B] truncate mt-1">
                      {item.category}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-slate-50/50 px-5 sm:px-6 py-3.5">
        <span className="text-xs font-mono text-[#64748B]">
          {claim.length} characters
        </span>

        <button
          type="button"
          disabled={loading || !claim.trim()}
          onClick={onAnalyze}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs ${
            loading || !claim.trim()
              ? "bg-slate-100 text-[#64748B] border border-[#E2E8F0] cursor-not-allowed shadow-none"
              : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
          }`}
        >
          {loading ? (
            <>
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              <span>Adjudicating Claim...</span>
            </>
          ) : (
            <>
              <span>Adjudicate Claim</span>
              <Send size={14} />
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

export default ClaimPrompt;
