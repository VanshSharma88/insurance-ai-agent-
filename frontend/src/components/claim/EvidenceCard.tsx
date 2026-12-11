import { motion } from "framer-motion";
import { FileSearch, Copy, Check, Hash } from "lucide-react";
import { useState } from "react";

interface EvidenceCardProps {
  documents: string[];
}

function EvidenceCard({ documents }: EvidenceCardProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyText = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!documents || documents.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: 0.05 }}
      className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E2E8F0] bg-slate-50/70 px-6 sm:px-8 py-5 gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#2563EB] shadow-2xs">
            <FileSearch size={18} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">
              Retrieved Policy Evidence
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              {documents.length} vector chunk{documents.length !== 1 ? "s" : ""} matched from ChromaDB
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-200/70 p-1.5">
          {documents.map((_, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => setActiveTab(idx)}
              className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === idx
                  ? "bg-white text-[#111827] shadow-xs"
                  : "text-[#64748B] hover:text-[#111827]"
              }`}
            >
              Chunk {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Content pane with generous padding */}
      <div className="p-6 sm:p-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="space-y-4"
        >
          {/* Subheader bar with chunk meta & copy action */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-mono font-bold text-[#111827] border border-[#E2E8F0]">
                <Hash size={12} />
                chunk_id: {activeTab}
              </span>
              <span className="text-xs sm:text-sm text-[#64748B]">
                {documents[activeTab]?.length ?? 0} characters
              </span>
            </div>

            <button
              type="button"
              onClick={() => copyText(documents[activeTab], activeTab)}
              className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#111827] transition-colors shadow-2xs cursor-pointer"
            >
              {copiedIndex === activeTab ? (
                <>
                  <Check size={14} className="text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} className="text-[#64748B]" />
                  <span>Copy Clause</span>
                </>
              )}
            </button>
          </div>

          {/* Evidence Text Box */}
          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-5 sm:p-6 font-mono text-xs sm:text-sm leading-relaxed text-[#111827] max-h-96 overflow-y-auto whitespace-pre-wrap select-text">
            {documents[activeTab]}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default EvidenceCard;