import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Search,
  ShieldCheck,
  ShieldAlert,
  Banknote,
  ChevronDown,
  ChevronUp,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
} from "lucide-react";
import { useUser } from "@clerk/clerk-react";
import { fetchHistory, API_BASE_URL } from "../services/api";
import type { ClaimHistoryRecord } from "../types/dashboard";

function parseUtcDate(dateStr: string): Date {
  if (!dateStr) return new Date(0);
  const normalized =
    dateStr.includes("T") || dateStr.endsWith("Z")
      ? dateStr
      : `${dateStr.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? new Date(dateStr) : parsed;
}

function formatTimestamp(dateStr: string): string {
  try {
    return parseUtcDate(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function escapeCsvField(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function History() {
  const { user } = useUser();
  const userId = user?.id;
  const navigate = useNavigate();
  const [records, setRecords] = useState<ClaimHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "APPROVE" | "DENY" | "ESCALATE">("ALL");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const loadHistory = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    setError(false);

    fetchHistory(userId)
      .then((data) => {
        setRecords(data);
        setCurrentPage(1);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchHistory(userId)
      .then((data) => {
        if (cancelled) return;
        setRecords(data);
        setCurrentPage(1);
        setError(false);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesStatus = statusFilter === "ALL" || rec.decision === statusFilter;
      const matchesSearch =
        searchQuery === "" ||
        rec.claim.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(rec.id).includes(searchQuery) ||
        (rec.reasoning && rec.reasoning.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesStatus && matchesSearch;
    });
  }, [records, statusFilter, searchQuery]);

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize);

  const counts = useMemo(
    () => ({
      all: records.length,
      approved: records.filter((r) => r.decision === "APPROVE").length,
      denied: records.filter((r) => r.decision === "DENY").length,
      escalated: records.filter((r) => r.decision === "ESCALATE").length,
    }),
    [records]
  );

  const exportCsv = () => {
    if (filteredRecords.length === 0) return;
    const headers = [
      "ID",
      "Decision",
      "Approved Amount (INR)",
      "Confidence",
      "Grounded",
      "Created At",
      "Claim",
      "Reasoning",
    ];
    const rows = filteredRecords.map((r) =>
      [
        `CLM-#${String(r.id).padStart(4, "0")}`,
        r.decision,
        r.approved_amount ?? 0,
        r.confidence,
        r.grounded ? "TRUE" : "FALSE",
        r.created_at,
        r.claim,
        r.reasoning,
      ]
        .map(escapeCsvField)
        .join(",")
    );

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `claims_audit_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-8 pb-16 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Claim History &amp; Audit Log
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Complete chronological audit trail of all AI adjudications, evidence citations, and verdicts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCsv}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
          >
            <Download size={14} className="text-[#64748B]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={loadHistory}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            <RotateCw
              size={14}
              className={loading ? "animate-spin text-[#2563EB]" : "text-[#64748B]"}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-5 text-sm font-medium text-rose-800 flex items-center justify-between gap-4">
          <span>Could not fetch claim history from {API_BASE_URL}. Ensure the backend server is reachable.</span>
          <button
            onClick={loadHistory}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Table Container */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-b border-[#E2E8F0] p-5 sm:p-6 gap-4 bg-white">
          <div className="flex items-center gap-2 overflow-x-auto">
            {(
              [
                { label: `All (${counts.all})`, value: "ALL" },
                { label: `Approved (${counts.approved})`, value: "APPROVE" },
                { label: `Denied (${counts.denied})`, value: "DENY" },
                { label: `In Review (${counts.escalated})`, value: "ESCALATE" },
              ] as const
            ).map((filter) => (
              <button
                type="button"
                key={filter.value}
                onClick={() => {
                  setStatusFilter(filter.value);
                  setCurrentPage(1);
                }}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === filter.value
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-[#64748B] hover:text-[#111827] hover:bg-slate-100"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="relative min-w-[240px] sm:w-72">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search ID, diagnosis, or reason..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-3.5 py-2 text-xs sm:text-sm text-[#111827] placeholder-[#64748B] outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Records List */}
        <div className="divide-y divide-[#E2E8F0]">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4 p-6 animate-pulse">
                <div className="h-10 w-10 rounded-xl bg-slate-100 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-5 w-48 rounded-lg bg-slate-100" />
                  <div className="h-4 w-3/4 rounded-lg bg-slate-100" />
                </div>
              </div>
            ))
          ) : filteredRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-[#64748B] mb-3">
                <FileText size={26} />
              </div>
              <p className="text-base font-bold text-[#111827]">No records found</p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-sm">
                {searchQuery || statusFilter !== "ALL"
                  ? "No adjudications match the current filters."
                  : "No insurance claims have been submitted yet."}
              </p>
              {(searchQuery || statusFilter !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("ALL");
                    setCurrentPage(1);
                  }}
                  className="mt-4 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            paginatedRecords.map((record) => {
              const isExpanded = expandedId === record.id;
              const isApproved = record.decision === "APPROVE";
              const isDenied = record.decision === "DENY";

              return (
                <div
                  key={record.id}
                  className="p-5 sm:p-6 hover:bg-slate-50/70 transition-colors space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="flex items-start gap-4 min-w-0 flex-1 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : record.id)}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl mt-0.5 ${
                          isApproved
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : isDenied
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {isApproved ? (
                          <CheckCircle2 size={18} />
                        ) : isDenied ? (
                          <XCircle size={18} />
                        ) : (
                          <AlertTriangle size={18} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5 mb-2">
                          <span className="font-mono text-xs sm:text-sm font-bold text-[#111827] bg-slate-100 px-2.5 py-0.5 rounded border border-[#E2E8F0]">
                            CLM-#{String(record.id).padStart(4, "0")}
                          </span>

                          <span
                            className={`rounded-full px-3 py-0.5 text-xs font-semibold border ${
                              isApproved
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : isDenied
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {isApproved ? "Approved" : isDenied ? "Denied" : "In Review"}
                          </span>

                          {record.approved_amount !== undefined &&
                            record.approved_amount !== null && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 border border-[#E2E8F0] px-3 py-0.5 text-xs font-mono font-bold text-[#111827]">
                                <Banknote size={13} className="text-[#64748B]" />
                                ₹{record.approved_amount.toLocaleString("en-IN")}
                              </span>
                            )}

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold border ${
                              record.grounded
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {record.grounded ? (
                              <ShieldCheck size={12} />
                            ) : (
                              <ShieldAlert size={12} />
                            )}
                            <span>{record.grounded ? "Evidence Grounded" : "Ungrounded"}</span>
                          </span>
                        </div>

                        <p className="text-sm font-medium text-[#111827] leading-relaxed">
                          {record.claim}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs sm:text-sm text-[#64748B] font-mono whitespace-nowrap hidden sm:inline">
                        {formatTimestamp(record.created_at)}
                      </span>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : record.id)}
                        className="rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                        title={isExpanded ? "Collapse reasoning" : "Expand reasoning"}
                        aria-label={isExpanded ? "Collapse reasoning" : "Expand reasoning"}
                      >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Detail Panel */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3">
                      <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/80 p-5">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                            AI Adjudication Reasoning &amp; Policy Citations
                          </p>
                          <span className="text-xs text-[#64748B] font-mono">
                            Confidence: {record.confidence}%
                          </span>
                        </div>
                        <p className="text-sm text-[#111827] leading-relaxed font-normal whitespace-pre-line">
                          {record.reasoning || "No detailed reasoning logged for this record."}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#64748B]">
                        <span className="sm:hidden">{formatTimestamp(record.created_at)}</span>
                        <button
                          type="button"
                          onClick={() =>
                            navigate("/claim", { state: { claimText: record.claim } })
                          }
                          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 transition-colors"
                        >
                          <span>Re-evaluate Claim</span>
                          <ExternalLink size={12} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        {filteredRecords.length > pageSize && (
          <div className="flex items-center justify-between p-5 sm:p-6 border-t border-[#E2E8F0] text-xs sm:text-sm text-[#64748B]">
            <span>
              Showing {(currentPage - 1) * pageSize + 1} to{" "}
              {Math.min(currentPage * pageSize, filteredRecords.length)} of {filteredRecords.length} records
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#111827] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-3 font-semibold text-[#111827]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#111827] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
