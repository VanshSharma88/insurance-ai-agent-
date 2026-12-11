import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowRight, Sparkles, Database, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SuccessCardProps {
  filename: string;
  onUploadAnother?: () => void;
}

function SuccessCard({ filename, onUploadAnother }: SuccessCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs space-y-6"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-2xs">
          <CheckCircle2 size={24} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 border border-emerald-200 rounded-lg px-2.5 py-0.5">
              Indexed &amp; Embedded
            </span>
            <Sparkles size={14} className="text-emerald-600" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
            Policy Successfully Vectorized
          </h2>
          <p className="text-sm text-[#64748B] mt-1 font-normal">
            Policy clauses and sub-limits have been indexed into ChromaDB and are ready for automated AI claim adjudication.
          </p>
        </div>
      </div>

      {/* Filename & status pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50 border border-[#E2E8F0] p-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E2E8F0] text-[#2563EB]">
            <FileText size={17} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Active Policy Document
            </p>
            <p className="text-sm font-bold text-[#111827] truncate" title={filename}>
              {filename}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#111827] shadow-2xs self-start sm:self-auto shrink-0">
          <Database size={13} className="text-emerald-600" />
          <span>ChromaDB Synchronized</span>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => navigate("/claim")}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#1D4ED8] transition-colors"
        >
          <span>Proceed to Claim Adjudication</span>
          <ArrowRight size={16} />
        </button>

        {onUploadAnother && (
          <button
            type="button"
            onClick={onUploadAnother}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors"
          >
            <Upload size={15} className="text-[#64748B]" />
            <span>Upload Another</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default SuccessCard;
