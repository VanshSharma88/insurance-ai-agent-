import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface UploadProgressProps {
  progress: number;
}

function UploadProgress({ progress }: UploadProgressProps) {
  const isProcessing = progress >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
          <Loader2 size={18} className="animate-spin" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-[#111827]">
            {isProcessing ? "Generating vector embeddings..." : "Uploading policy document..."}
          </p>
          <p className="text-xs text-[#64748B] mt-0.5 truncate">
            {isProcessing
              ? "Parsing clauses, chunking text, and indexing into ChromaDB vectorstore"
              : "Securely transferring PDF document to FastAPI backend"}
          </p>
        </div>
        <span className="text-lg font-bold font-mono text-[#111827] tabular-nums">
          {progress}%
        </span>
      </div>

      {/* Progress track */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-[#2563EB]"
          initial={{ width: "0%" }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>

      {/* Stage indicators */}
      <div className="mt-4 flex justify-between">
        {[
          { label: "Upload", threshold: 25 },
          { label: "Extract Text", threshold: 50 },
          { label: "Chunk Clauses", threshold: 75 },
          { label: "Index Vectorstore", threshold: 100 },
        ].map((stage) => {
          const active = progress >= stage.threshold;
          return (
            <div key={stage.label} className="flex flex-col items-center gap-1.5">
              <div
                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                  active ? "bg-[#2563EB]" : "bg-slate-200"
                }`}
              />
              <span
                className={`text-[11px] font-medium transition-colors ${
                  active ? "text-[#111827] font-semibold" : "text-[#64748B]"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default UploadProgress;
