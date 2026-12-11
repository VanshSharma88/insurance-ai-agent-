import { useEffect, useState, useMemo, useCallback } from "react";
import {
  BarChart3,
  TrendingUp,
  Clock,
  ShieldCheck,
  RotateCw,
  Cpu,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Banknote,
  Activity,
  Layers,
  Server,
  ArrowUpRight,
} from "lucide-react";
import { useUser } from "@clerk/clerk-react";
import { fetchDashboard, fetchHistory, API_BASE_URL } from "../services/api";
import { useBackendHealth } from "../context/backendHealthContext";
import type { DashboardData, ClaimHistoryRecord } from "../types/dashboard";

function parseUtcDate(dateStr: string): Date {
  if (!dateStr) return new Date(0);
  const normalized =
    dateStr.includes("T") || dateStr.endsWith("Z")
      ? dateStr
      : `${dateStr.replace(" ", "T")}Z`;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? new Date(dateStr) : parsed;
}

function Analytics() {
  const { user } = useUser();
  const userId = user?.id;
  const { online, health, refreshHealth } = useBackendHealth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [historyData, setHistoryData] = useState<ClaimHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadAllMetrics = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    setError(false);

    Promise.all([
      fetchDashboard(userId),
      fetchHistory(userId).catch(() => [] as ClaimHistoryRecord[]),
      refreshHealth(),
    ])
      .then(([dash, hist]) => {
        setDashboardData(dash);
        setHistoryData(hist);
      })
      .catch((err) => {
        console.error("Failed to load analytics data:", err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [userId, refreshHealth]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([
      fetchDashboard(userId),
      fetchHistory(userId).catch(() => [] as ClaimHistoryRecord[]),
      refreshHealth(),
    ])
      .then(([dash, hist]) => {
        if (cancelled) return;
        setDashboardData(dash);
        setHistoryData(hist);
        setError(false);
      })
      .catch((err) => {
        console.error("Failed to load analytics data:", err);
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refreshHealth]);

  const totalClaims = dashboardData?.stats.total_claims ?? 0;
  const approvedCount = dashboardData?.stats.approved ?? 0;
  const deniedCount = dashboardData?.stats.denied ?? 0;
  const escalatedCount = dashboardData?.stats.escalated ?? 0;

  const approvalRate =
    totalClaims > 0 ? Math.round((approvedCount / totalClaims) * 100) : 0;
  const denialRate =
    totalClaims > 0 ? Math.round((deniedCount / totalClaims) * 100) : 0;
  const escalationRate =
    totalClaims > 0 ? Math.round((escalatedCount / totalClaims) * 100) : 0;
  const straightThroughRate =
    totalClaims > 0
      ? Math.round(((approvedCount + deniedCount) / totalClaims) * 100)
      : 0;

  const groundedClaimsCount = useMemo(() => {
    return historyData.filter((r) => r.grounded).length;
  }, [historyData]);

  const groundingRate =
    historyData.length > 0
      ? Math.round((groundedClaimsCount / historyData.length) * 100)
      : 0;

  const financials = useMemo(() => {
    const approvedAmounts = historyData
      .filter((r) => r.decision === "APPROVE")
      .map((r) => r.approved_amount)
      .filter((a): a is number => typeof a === "number" && a > 0);

    const totalApprovedAmount = approvedAmounts.reduce((sum, val) => sum + val, 0);
    const avgApprovedAmount =
      approvedAmounts.length > 0
        ? Math.round(totalApprovedAmount / approvedAmounts.length)
        : 0;
    const maxApprovedAmount =
      approvedAmounts.length > 0 ? Math.max(...approvedAmounts) : 0;

    return {
      totalApprovedAmount,
      avgApprovedAmount,
      maxApprovedAmount,
      countWithAmounts: approvedAmounts.length,
    };
  }, [historyData]);

  // Chronological volume distribution by date (latest 7 active days)
  const volumeByDate = useMemo(() => {
    const map = new Map<string, { label: string; ts: number; count: number }>();
    historyData.forEach((rec) => {
      const d = parseUtcDate(rec.created_at);
      const dayKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const existing = map.get(dayKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(dayKey, { label, ts: d.getTime(), count: 1 });
      }
    });

    const sorted = Array.from(map.values())
      .sort((a, b) => a.ts - b.ts)
      .slice(-7);
    const maxVal = Math.max(...sorted.map((item) => item.count), 1);

    return sorted.map((item) => ({
      date: item.label,
      count: item.count,
      pct: Math.round((item.count / maxVal) * 100),
    }));
  }, [historyData]);

  const pipelineStages = [
    {
      name: "ChromaDB Vector Retrieval",
      detail: "all-MiniLM-L6-v2 cosine similarity across chunks",
      pct: 20,
      stageLabel: "Stage 1",
    },
    {
      name: "Relevance Grader & Query Rewrite",
      detail: "Retries retrieval up to 2x if relevance < 0.6",
      pct: 25,
      stageLabel: "Stage 2",
    },
    {
      name: "LangGraph Clause Adjudication",
      detail: "Evaluates exclusions, waiting periods & sub-limits",
      pct: 35,
      stageLabel: "Stage 3",
    },
    {
      name: "4-Check Hallucination Auditor",
      detail: "Audits facts, grounding, logic & payout amounts",
      pct: 20,
      stageLabel: "Stage 4",
    },
  ];

  const primaryModel = health?.primary_model
    ? health.primary_model.split("/").pop()
    : "gpt-oss-120b";

  return (
    <div className="w-full space-y-8 pb-16 text-left">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Adjudication Analytics
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Real-time decision distribution, grounding fidelity, financial exposure, and system health.
          </p>
        </div>

        <button
          onClick={loadAllMetrics}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
        >
          <RotateCw
            size={14}
            className={loading ? "animate-spin text-[#2563EB]" : "text-[#64748B]"}
          />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-5 text-sm text-rose-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <XCircle size={18} className="text-rose-600 shrink-0" />
            <span>Unable to fetch analytics telemetry from backend server.</span>
          </div>
          <button
            onClick={loadAllMetrics}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* System Health & Subsystems */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-3">
          <div className="flex items-center gap-3">
            <Activity size={20} className="text-[#2563EB]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                System Health &amp; Subsystems
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                Live operational status across API connectivity, LLM inference, and vector storage
              </p>
            </div>
          </div>
          <span
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              online
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                online ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
              }`}
            />
            {online ? "All Subsystems Healthy" : "Backend Offline"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                API Connectivity
              </span>
              <Server size={16} className="text-[#2563EB]" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${online ? "bg-emerald-500" : "bg-rose-500"}`}
              />
              <span className="text-sm sm:text-base font-bold text-[#111827]">
                {online ? "FastAPI Connected" : "Backend Unreachable"}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1.5 truncate" title={API_BASE_URL}>
              {API_BASE_URL} · REST + SQLite
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                LLM Configuration
              </span>
              <Cpu size={16} className="text-indigo-600" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${online ? "bg-emerald-500" : "bg-amber-500"}`}
              />
              <span className="text-sm sm:text-base font-bold text-[#111827]">
                Groq Structured LLM
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1.5 font-mono">
              {primaryModel} primary · qwen3.8-27b fallback
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Workflow &amp; Vector Store
              </span>
              <Layers size={16} className="text-emerald-600" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  online && (health?.vector_chunks ?? 0) > 0
                    ? "bg-emerald-500"
                    : "bg-amber-500"
                }`}
              />
              <span className="text-sm sm:text-base font-bold text-[#111827]">
                LangGraph &amp; ChromaDB
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1.5">
              {online
                ? `${health?.vector_chunks ?? 0} indexed policy chunks`
                : "Vector count unavailable"}
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#64748B] tracking-wide">
              Total Processed
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#111827]">
              <BarChart3 size={18} />
            </div>
          </div>
          <div className="my-2">
            {loading ? (
              <div className="h-9 w-24 rounded-lg bg-slate-100 animate-pulse" />
            ) : (
              <p className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
                {totalClaims}
              </p>
            )}
            <p className="text-xs text-[#64748B] mt-1">Historical claim submissions</p>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            Recorded in database
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#64748B] tracking-wide">
              Straight-Through Rate
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="my-2">
            {loading ? (
              <div className="h-9 w-24 rounded-lg bg-slate-100 animate-pulse" />
            ) : (
              <p className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
                {straightThroughRate}%
              </p>
            )}
            <p className="text-xs text-[#64748B] mt-1">Automated Approve / Deny decisions</p>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] text-xs text-emerald-700 font-semibold flex items-center gap-1">
            <ArrowUpRight size={13} />
            <span>Resolved without escalation</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#64748B] tracking-wide">
              Grounding Verification
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <ShieldCheck size={18} />
            </div>
          </div>
          <div className="my-2">
            {loading ? (
              <div className="h-9 w-24 rounded-lg bg-slate-100 animate-pulse" />
            ) : (
              <p className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
                {historyData.length > 0 ? `${groundingRate}%` : "—"}
              </p>
            )}
            <p className="text-xs text-[#64748B] mt-1">
              {groundedClaimsCount} of {historyData.length} claims verified grounded
            </p>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            4-check auditor pass rate
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#64748B] tracking-wide">
              Manual Escalation Rate
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Clock size={18} />
            </div>
          </div>
          <div className="my-2">
            {loading ? (
              <div className="h-9 w-24 rounded-lg bg-slate-100 animate-pulse" />
            ) : (
              <p className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight">
                {escalationRate}%
              </p>
            )}
            <p className="text-xs text-[#64748B] mt-1">
              {escalatedCount} claim{escalatedCount !== 1 ? "s" : ""} flagged for review
            </p>
          </div>
          <div className="pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            Missing proof &amp; ambiguous cases
          </div>
        </div>
      </div>

      {/* Main Grid: Decision Allocation & Pipeline Architecture */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 items-stretch">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#111827]">
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                    Adjudication Outcome Distribution
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                    Verdict breakdown across all evaluated records
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-mono font-bold text-[#111827] border border-[#E2E8F0]">
                N = {totalClaims}
              </span>
            </div>

            {loading ? (
              <div className="space-y-4 pt-5 animate-pulse">
                <div className="h-9 w-full bg-slate-100 rounded-lg" />
                <div className="h-9 w-full bg-slate-100 rounded-lg" />
                <div className="h-9 w-full bg-slate-100 rounded-lg" />
              </div>
            ) : totalClaims === 0 ? (
              <div className="py-14 text-center">
                <p className="text-base font-semibold text-[#111827]">No claims evaluated yet</p>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                  Submit a claim to populate adjudication outcome metrics.
                </p>
              </div>
            ) : (
              <div className="space-y-5 pt-5">
                <div>
                  <div className="flex justify-between text-xs sm:text-sm font-semibold text-[#111827] mb-2">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-emerald-600" />
                      <span>Approved Claims</span>
                    </span>
                    <span className="font-mono text-[#64748B]">
                      {approvedCount} claims ({approvalRate}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                      style={{ width: `${approvalRate}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs sm:text-sm font-semibold text-[#111827] mb-2">
                    <span className="flex items-center gap-2">
                      <XCircle size={15} className="text-rose-600" />
                      <span>Denied Claims (Exclusion / Waiting Period)</span>
                    </span>
                    <span className="font-mono text-[#64748B]">
                      {deniedCount} claims ({denialRate}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-600 rounded-full transition-all duration-500"
                      style={{ width: `${denialRate}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs sm:text-sm font-semibold text-[#111827] mb-2">
                    <span className="flex items-center gap-2">
                      <AlertTriangle size={15} className="text-amber-600" />
                      <span>Manual Review Required (Escalated)</span>
                    </span>
                    <span className="font-mono text-[#64748B]">
                      {escalatedCount} claims ({escalationRate}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${escalationRate}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 text-xs sm:text-sm text-[#64748B]">
            <span className="font-semibold text-[#111827]">Compliance Guardrail: </span>
            Any decision failing the 4-check grounding verification is automatically escalated to manual review.
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#111827]">
                  <TrendingUp size={18} />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                    Pipeline Execution Architecture
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                    LangGraph corrective-RAG stages per claim
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-mono font-bold text-[#111827] border border-[#E2E8F0]">
                4 Stages
              </span>
            </div>

            <div className="space-y-4 pt-4">
              {pipelineStages.map((stage) => (
                <div key={stage.name}>
                  <div className="flex justify-between text-xs sm:text-sm font-semibold text-[#111827] mb-1.5">
                    <span>{stage.name}</span>
                    <span className="font-mono text-[#64748B]">{stage.stageLabel}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all duration-500"
                      style={{ width: `${stage.pct * 2.5}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 text-xs sm:text-sm text-[#64748B]">
            <span className="font-semibold text-[#111827]">Inference Engine: </span>
            Structured Pydantic outputs via Groq ChatGroq with automatic model fallback.
          </div>
        </div>
      </div>

      {/* Financial Exposure & Historical Volume Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 items-stretch">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-[#E2E8F0]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Banknote size={18} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                Settlement &amp; Exposure Telemetry
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                Financial aggregates calculated from approved claims
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 sm:p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                Total Approved Settlements
              </span>
              <p className="text-xl sm:text-2xl font-bold font-mono text-[#111827] mt-1.5">
                ₹{financials.totalApprovedAmount.toLocaleString("en-IN")}
              </p>
              <span className="text-xs text-[#64748B] block mt-1">
                Across {financials.countWithAmounts} funded approvals
              </span>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 sm:p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                Avg Claim Settlement
              </span>
              <p className="text-xl sm:text-2xl font-bold font-mono text-[#111827] mt-1.5">
                ₹{financials.avgApprovedAmount.toLocaleString("en-IN")}
              </p>
              <span className="text-xs text-[#64748B] block mt-1">Mean payable amount</span>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 sm:p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                Maximum Approved Claim
              </span>
              <p className="text-xl sm:text-2xl font-bold font-mono text-[#111827] mt-1.5">
                ₹{financials.maxApprovedAmount.toLocaleString("en-IN")}
              </p>
              <span className="text-xs text-[#64748B] block mt-1">Highest single payout</span>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 sm:p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                Denied Claims Blocked
              </span>
              <p className="text-xl sm:text-2xl font-bold font-mono text-emerald-700 mt-1.5">
                {deniedCount} Claims
              </p>
              <span className="text-xs text-[#64748B] block mt-1">
                Ineligible claims excluded
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#111827]">
                <Clock size={18} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#111827]">
                  Adjudication Volume by Date
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                  Chronological timeline of recent claim submissions
                </p>
              </div>
            </div>
            <span className="text-xs sm:text-sm text-[#64748B]">Last 7 active days</span>
          </div>

          {volumeByDate.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-base font-semibold text-[#111827]">No historical timeline entries</p>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                Records will appear here chronologically as claims are evaluated.
              </p>
            </div>
          ) : (
            <div className="space-y-4 pt-1">
              {volumeByDate.map((item) => (
                <div key={item.date} className="flex items-center gap-4">
                  <span className="w-20 text-xs sm:text-sm font-mono font-medium text-[#64748B] shrink-0">
                    {item.date}
                  </span>
                  <div className="flex-1 h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(item.pct, 8)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-xs sm:text-sm font-mono font-bold text-[#111827]">
                    {item.count} claim{item.count !== 1 ? "s" : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* System Architecture & RAG Parameters */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#111827]">
            <Cpu size={18} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#111827]">
              System Architecture &amp; RAG Parameters
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Configured parameters powering retrieval, adjudication, and verification
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "LLM Engine", value: `Groq ${primaryModel}`, sub: "Structured Output" },
            { label: "State Graph", value: "LangGraph", sub: "Corrective RAG" },
            { label: "Vector Database", value: "ChromaDB", sub: "Persistent Store" },
            { label: "Embedding Model", value: "all-MiniLM-L6-v2", sub: "384 Dimensions" },
            { label: "Chunking Window", value: "1,000 Chars", sub: "200 Overlap" },
            { label: "Verification Gate", value: "4-Check Auditor", sub: "Auto-Escalation" },
          ].map((param) => (
            <div key={param.label} className="rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] truncate">
                {param.label}
              </p>
              <p className="text-sm font-bold text-[#111827] mt-1.5 truncate" title={param.value}>
                {param.value}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5 font-medium truncate">
                {param.sub}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
