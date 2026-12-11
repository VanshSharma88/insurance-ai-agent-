import { motion } from "framer-motion";
import { CalendarDays, FileText, Layers3, Clock3, ShieldCheck } from "lucide-react";

interface PolicyDetailsProps {
  filename: string;
  pages: number;
  chunks: number;
  uploadTime: string;
}

function PolicyDetails({ filename, pages, chunks, uploadTime }: PolicyDetailsProps) {
  const stats = [
    { label: "Document Pages", value: pages, icon: CalendarDays },
    { label: "Vector Chunks", value: chunks, icon: Layers3 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-5"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Policy Metadata</h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Vector index configuration</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-2xs">
          <ShieldCheck size={16} />
        </div>
      </div>

      <div className="space-y-3.5">
        {/* Filename row */}
        <div className="flex items-center gap-3.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 shadow-2xs">
            <FileText size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">File Name</p>
            <p className="text-sm font-bold text-slate-900 truncate">{filename}</p>
          </div>
        </div>

        {/* Upload timestamp row */}
        <div className="flex items-center gap-3.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 shadow-2xs">
            <Clock3 size={16} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Indexed At</p>
            <p className="text-sm font-bold text-slate-900">{uploadTime}</p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-center"
              >
                <Icon size={16} className="mx-auto mb-2 text-slate-600" />
                <p className="text-2xl font-extrabold font-mono text-slate-900">{stat.value}</p>
                <p className="text-xs font-semibold text-slate-500 mt-1">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Verification banner */}
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs sm:text-sm font-semibold text-emerald-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Active in ChromaDB · Ready for RAG Retrieval</span>
        </div>
      </div>
    </motion.div>
  );
}

export default PolicyDetails;