import { useState, useMemo } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  FileText,
  Search,
  RotateCw,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Info,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { ClaimRecord } from "../../types/dashboard";

interface RecentClaimsProps {
  claims: ClaimRecord[];
  loading?: boolean;
  onRefresh?: () => void;
}

type FilterType = "ALL" | "APPROVE" | "DENY" | "ESCALATE";
type SortOption = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

function parseUtcDate(dateStr: string): Date {
  if (!dateStr) return new Date(0);
  const normalized =
    dateStr.includes("T") || dateStr.endsWith("Z")
      ? dateStr
      : `${dateStr.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? new Date(dateStr) : parsed;
}

function getDecisionBadge(decision: string) {
  switch (decision) {
    case "APPROVE":
      return {
        label: "Approved",
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        border: "border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "DENY":
      return {
        label: "Denied",
        bg: "bg-rose-50",
        text: "text-rose-700",
        border: "border-rose-200",
        dot: "bg-rose-500",
      };
    case "ESCALATE":
    default:
      return {
        label: "In Review",
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        dot: "bg-amber-500",
      };
  }
}

function formatDate(dateStr: string) {
  try {
    return parseUtcDate(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function parseClaimDetails(claimText: string) {
  const caseMatch = claimText.match(/Claim ID:\s*([A-Za-z0-9-]+)/i);
  const patientId = caseMatch ? caseMatch[1] : null;

  const amountMatch = claimText.match(/₹\s*([0-9,]+)/);
  const detectedAmount = amountMatch ? `₹${amountMatch[1]}` : null;
  const rawNumericAmount = amountMatch ? parseInt(amountMatch[1].replace(/,/g, ""), 10) : 0;

  let cleanSummary = claimText.replace(/Claim ID:\s*[A-Za-z0-9-.]+\s*/i, "").trim();
  cleanSummary = cleanSummary.replace(/Evaluate the claim\.?/i, "").trim();

  return { patientId, cleanSummary, detectedAmount, rawNumericAmount };
}

function RecentClaims({ claims, loading = false, onRefresh }: RecentClaimsProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");
  const [sortOption, setSortOption] = useState<SortOption>("date-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [selectedClaimModal, setSelectedClaimModal] = useState<ClaimRecord | null>(null);

  const counts = useMemo(
    () => ({
      all: claims.length,
      approved: claims.filter((c) => c.decision === "APPROVE").length,
      denied: claims.filter((c) => c.decision === "DENY").length,
      escalated: claims.filter((c) => c.decision === "ESCALATE").length,
    }),
    [claims]
  );

  const processedClaims = useMemo(() => {
    let result = claims.filter((claim) => {
      if (activeFilter !== "ALL" && claim.decision !== activeFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const { patientId, cleanSummary } = parseClaimDetails(claim.claim);
        const idStr = `clm-#${String(claim.id).padStart(4, "0")}`.toLowerCase();
        const matchesId = idStr.includes(query) || String(claim.id).includes(query);
        const matchesPatient = patientId ? patientId.toLowerCase().includes(query) : false;
        const matchesText = cleanSummary.toLowerCase().includes(query);
        if (!matchesId && !matchesPatient && !matchesText) {
          return false;
        }
      }

      return true;
    });

    result = [...result].sort((a, b) => {
      if (sortOption === "date-desc") {
        return parseUtcDate(b.created_at).getTime() - parseUtcDate(a.created_at).getTime();
      }
      if (sortOption === "date-asc") {
        return parseUtcDate(a.created_at).getTime() - parseUtcDate(b.created_at).getTime();
      }
      if (sortOption === "amount-desc") {
        const amtA = a.approved_amount ?? parseClaimDetails(a.claim).rawNumericAmount;
        const amtB = b.approved_amount ?? parseClaimDetails(b.claim).rawNumericAmount;
        return amtB - amtA;
      }
      if (sortOption === "amount-asc") {
        const amtA = a.approved_amount ?? parseClaimDetails(a.claim).rawNumericAmount;
        const amtB = b.approved_amount ?? parseClaimDetails(b.claim).rawNumericAmount;
        return amtA - amtB;
      }
      return 0;
    });

    return result;
  }, [claims, activeFilter, searchQuery, sortOption]);

  const paginatedClaims = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedClaims.slice(start, start + pageSize);
  }, [processedClaims, currentPage, pageSize]);

  const totalPages = Math.ceil(processedClaims.length / pageSize);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
      {/* Table Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-[#E2E8F0] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">
              Recent Claim Adjudications
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Auditable records evaluated by the multi-agent pipeline
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                title="Refresh claims list"
              >
                <RotateCw size={13} className="text-[#64748B]" />
                <span>Refresh</span>
              </button>
            )}

            <button
              onClick={() => navigate("/history")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer shadow-2xs"
            >
              <span>Full Audit Log</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Filter Tabs & Search Row */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl overflow-x-auto">
            {(
              [
                { label: `All (${counts.all})`, value: "ALL", activeClass: "text-[#111827]" },
                { label: `Approved (${counts.approved})`, value: "APPROVE", activeClass: "text-emerald-700" },
                { label: `Denied (${counts.denied})`, value: "DENY", activeClass: "text-rose-700" },
                { label: `In Review (${counts.escalated})`, value: "ESCALATE", activeClass: "text-amber-700" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setActiveFilter(tab.value);
                  setCurrentPage(1);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeFilter === tab.value
                    ? `bg-white ${tab.activeClass} shadow-xs font-semibold`
                    : "text-[#64748B] hover:text-[#111827]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                placeholder="Search by ID or description..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              aria-label="Sort claims"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#111827] focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-[#64748B] font-semibold uppercase tracking-wider text-xs">
              <th className="py-3.5 px-6 w-32">Claim ID</th>
              <th className="py-3.5 px-6 min-w-[260px]">Claim Summary</th>
              <th className="py-3.5 px-6 w-32 text-right">Claim Amount</th>
              <th className="py-3.5 px-6 w-36 text-center">Grounding</th>
              <th className="py-3.5 px-6 w-32 text-center">Decision</th>
              <th className="py-3.5 px-6 w-32 text-center">Submitted</th>
              <th className="py-3.5 px-6 w-28 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[#111827]">
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-4 px-6"><div className="h-4 w-20 bg-slate-100 rounded" /></td>
                  <td className="py-4 px-6"><div className="h-4 w-60 bg-slate-100 rounded" /></td>
                  <td className="py-4 px-6 text-right"><div className="h-4 w-16 bg-slate-100 rounded ml-auto" /></td>
                  <td className="py-4 px-6 text-center"><div className="h-6 w-24 bg-slate-100 rounded-full mx-auto" /></td>
                  <td className="py-4 px-6 text-center"><div className="h-6 w-20 bg-slate-100 rounded-full mx-auto" /></td>
                  <td className="py-4 px-6 text-center"><div className="h-4 w-20 bg-slate-100 rounded mx-auto" /></td>
                  <td className="py-4 px-6 text-right"><div className="h-6 w-14 bg-slate-100 rounded ml-auto" /></td>
                </tr>
              ))
            ) : paginatedClaims.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14 text-center text-[#64748B]">
                  <FileText size={32} className="mx-auto text-slate-300 mb-2.5" />
                  <p className="font-semibold text-base text-[#111827]">No claims found</p>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                    {searchQuery || activeFilter !== "ALL"
                      ? "Try refining your search or filter selection"
                      : "Submit a claim to view automated adjudication logs"}
                  </p>
                </td>
              </tr>
            ) : (
              paginatedClaims.map((claim) => {
                const { patientId, cleanSummary, detectedAmount } = parseClaimDetails(claim.claim);
                const badge = getDecisionBadge(claim.decision);

                return (
                  <tr
                    key={claim.id}
                    className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                    onClick={() => setSelectedClaimModal(claim)}
                  >
                    <td className="py-4 px-6">
                      <span className="font-mono font-bold text-[#111827]">
                        CLM-#{String(claim.id).padStart(4, "0")}
                      </span>
                      {patientId && (
                        <span className="text-xs font-mono text-[#64748B] block mt-0.5">
                          {patientId}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 max-w-[320px]">
                      <p className="truncate text-sm font-medium text-[#111827]" title={cleanSummary}>
                        {cleanSummary}
                      </p>
                    </td>

                    <td className="py-4 px-6 text-right font-mono font-bold text-[#111827]">
                      {claim.approved_amount
                        ? `₹${claim.approved_amount.toLocaleString("en-IN")}`
                        : detectedAmount || "—"}
                    </td>

                    <td className="py-4 px-6 text-center">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                          claim.grounded
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {claim.grounded ? (
                          <ShieldCheck size={12} className="text-emerald-600" />
                        ) : (
                          <ShieldAlert size={12} className="text-rose-600" />
                        )}
                        <span>{claim.grounded ? "Verified" : "Ungrounded"}</span>
                      </span>
                    </td>

                    <td className="py-4 px-6 text-center">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        <span>{badge.label}</span>
                      </span>
                    </td>

                    <td className="py-4 px-6 text-center text-xs text-[#64748B] font-mono">
                      {formatDate(claim.created_at)}
                    </td>

                    <td
                      className="py-4 px-6 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => setSelectedClaimModal(claim)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer shadow-2xs"
                      >
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 border-t border-[#E2E8F0] text-xs sm:text-sm text-[#64748B]">
        <span>
          Showing {processedClaims.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{" "}
          {Math.min(currentPage * pageSize, processedClaims.length)} of {processedClaims.length} records
        </span>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#111827] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="px-3 text-xs sm:text-sm font-semibold text-[#111827]">
            Page {currentPage} of {Math.max(totalPages, 1)}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="p-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#111827] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedClaimModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs transition-opacity"
          onClick={() => setSelectedClaimModal(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-[#E2E8F0] text-left space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                    CLM-#{String(selectedClaimModal.id).padStart(4, "0")}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                      getDecisionBadge(selectedClaimModal.decision).bg
                    } ${getDecisionBadge(selectedClaimModal.decision).text} ${
                      getDecisionBadge(selectedClaimModal.decision).border
                    }`}
                  >
                    {getDecisionBadge(selectedClaimModal.decision).label}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#111827]">
                  Adjudication Decision &amp; Audit Trail
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                  Processed on {formatDate(selectedClaimModal.created_at)} via LangGraph multi-agent RAG
                </p>
              </div>

              <button
                onClick={() => setSelectedClaimModal(null)}
                className="p-2 rounded-xl text-[#64748B] hover:text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* AI Adjudication Disclaimer */}
            <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-blue-900">
              <Info size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Automated Recommendation: </span>
                <span>
                  This adjudication was generated by the AI claims engine and verified against active policy clauses. Human adjusters retain final claim authorization rights.
                </span>
              </div>
            </div>

            {/* Claim Intake Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Intake Narrative &amp; Clinical Claim
              </h4>
              <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 text-sm text-[#111827] leading-relaxed">
                {selectedClaimModal.claim}
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                  Claimed Amount
                </span>
                <span className="text-xl font-bold font-mono text-[#111827] block mt-1">
                  {parseClaimDetails(selectedClaimModal.claim).detectedAmount || "As Incurred"}
                </span>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                  Payable Settlement Total
                </span>
                <span className="text-xl font-bold font-mono text-emerald-700 block mt-1">
                  {selectedClaimModal.approved_amount
                    ? `₹${selectedClaimModal.approved_amount.toLocaleString("en-IN")}`
                    : selectedClaimModal.decision === "APPROVE"
                    ? "Full Coverage"
                    : "₹0 (Not Payable)"}
                </span>
              </div>
            </div>

            {/* Reasoning & Citations */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Adjudication Reasoning &amp; Policy Citations
              </h4>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm text-[#111827] leading-relaxed whitespace-pre-line border-l-4 border-l-[#2563EB]">
                {selectedClaimModal.reasoning || "Reasoning logged under deterministic state transition in LangGraph."}
              </div>
            </div>

            {/* Grounding Status */}
            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/60 p-4 flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                {selectedClaimModal.grounded ? (
                  <ShieldCheck size={16} className="text-emerald-600" />
                ) : (
                  <ShieldAlert size={16} className="text-amber-600" />
                )}
                <span className="font-semibold text-[#111827]">
                  Evidence Grounding Status:
                </span>
                <span
                  className={`font-medium ${
                    selectedClaimModal.grounded ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {selectedClaimModal.grounded ? "Grounded in Policy" : "Manual Review Required"}
                </span>
              </div>
              <span className="font-mono text-xs text-[#64748B]">4-Check Auditor</span>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
              <button
                onClick={() => setSelectedClaimModal(null)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Close View
              </button>
              <button
                onClick={() => {
                  const claimText = selectedClaimModal.claim;
                  setSelectedClaimModal(null);
                  navigate("/claim", { state: { claimText } });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer shadow-xs"
              >
                <span>Adjudicate Similar Claim</span>
                <ExternalLink size={13} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecentClaims;
