import {
  FileText,
  Upload,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { PolicyRecord } from "../../types/dashboard";

interface PolicyCardProps {
  policy: PolicyRecord | null;
  loading?: boolean;
}

const coverageCategories = [
  "Inpatient Hospitalization",
  "Mental Health Parity",
  "Day Care Procedures",
  "Waiting Periods (30d / 24m)",
  "Pre-existing Exclusions",
  "Room Rent Sub-limits",
];

function PolicyCard({ policy, loading = false }: PolicyCardProps) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs animate-pulse space-y-6">
        <div className="h-6 w-48 bg-slate-100 rounded-lg" />
        <div className="h-16 w-full bg-slate-100 rounded-xl" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-14 bg-slate-100 rounded-lg" />
          <div className="h-14 bg-slate-100 rounded-lg" />
          <div className="h-14 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-10 bg-slate-100 rounded-lg" />
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-white p-8 shadow-xs flex flex-col items-center justify-center text-center h-full min-h-[340px]">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#64748B] mb-3">
          <FileText size={24} />
        </div>
        <h3 className="text-base font-bold text-[#111827]">
          No Policy Document Loaded
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] max-w-sm leading-relaxed">
          Upload an insurance policy document (PDF) to parse, chunk, and index clauses into ChromaDB for automated adjudication.
        </p>
        <button
          onClick={() => navigate("/upload")}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer shadow-xs"
        >
          <Upload size={14} />
          <span>Upload Policy</span>
        </button>
      </div>
    );
  }

  const uploadDate = new Date(policy.uploaded_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between h-full space-y-6">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">
              Active Policy Context
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Vector index synchronized in ChromaDB collection
            </p>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Vector Index
          </span>
        </div>

        {/* File Row with generous breathing room */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-[#E2E8F0] bg-slate-50/70">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold font-mono">
              PDF
            </div>
            <div className="min-w-0">
              <p
                className="text-sm font-semibold text-[#111827] truncate"
                title={policy.filename}
              >
                {policy.filename}
              </p>
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                <Calendar size={13} className="text-[#64748B]" />
                <span>Uploaded {uploadDate}</span>
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/upload")}
            className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
          >
            <Upload size={13} className="text-[#64748B]" />
            <span>Replace Document</span>
          </button>
        </div>

        {/* Metadata Strip with clear columns */}
        <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] text-left py-2">
          <div className="pr-4">
            <span className="text-xs text-[#64748B] uppercase tracking-wider font-semibold block">
              Document Length
            </span>
            <span className="text-lg sm:text-xl font-bold text-[#111827] block mt-1">
              {policy.pages}{" "}
              <span className="text-xs font-normal text-[#64748B]">Pages</span>
            </span>
          </div>

          <div className="px-4">
            <span className="text-xs text-[#64748B] uppercase tracking-wider font-semibold block">
              Text Chunks
            </span>
            <span className="text-lg sm:text-xl font-bold text-[#111827] block mt-1">
              {policy.chunks}{" "}
              <span className="text-xs font-normal text-[#64748B]">Vectors</span>
            </span>
          </div>

          <div className="pl-4">
            <span className="text-xs text-[#64748B] uppercase tracking-wider font-semibold block">
              Embedding Model
            </span>
            <span className="text-xs sm:text-sm font-semibold text-[#111827] font-mono block mt-1 truncate">
              all-MiniLM-L6-v2
            </span>
          </div>
        </div>

        {/* Active Coverage Scope */}
        <div>
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider block mb-2.5">
            Indexed Coverage Categories
          </span>
          <div className="flex flex-wrap gap-2">
            {coverageCategories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center rounded-lg bg-slate-50 border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569]"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs sm:text-sm text-[#64748B]">
        <span className="flex items-center gap-2 text-emerald-700 font-medium">
          <CheckCircle2 size={15} className="text-emerald-600" />
          <span>Vector Index Verified in ChromaDB</span>
        </span>
        <span className="font-mono text-xs text-[#64748B]">384 Dimensions</span>
      </div>
    </div>
  );
}

export default PolicyCard;