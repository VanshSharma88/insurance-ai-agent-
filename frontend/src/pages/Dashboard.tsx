import { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  ShieldAlert,
  RotateCw,
  Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

import StatsCard from "../components/dashboard/StatsCard";
import PolicyCard from "../components/dashboard/PolicyCard";
import EngineTelemetry from "../components/dashboard/EngineTelemetry";
import RecentClaims from "../components/dashboard/RecentClaims";
import { fetchDashboard, API_BASE_URL } from "../services/api";
import type { DashboardData } from "../types/dashboard";

function Dashboard() {
  const { user } = useUser();
  const userId = user?.id;
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadData = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    setError(false);

    fetchDashboard(userId)
      .then((d) => setData(d))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchDashboard(userId)
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(false);
        }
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

  const stats = data?.stats;
  const total = stats?.total_claims ?? 0;
  const approvedRate =
    total > 0 ? `${Math.round(((stats?.approved ?? 0) / total) * 100)}%` : undefined;
  const deniedRate =
    total > 0 ? `${Math.round(((stats?.denied ?? 0) / total) * 100)}%` : undefined;
  const reviewRate =
    total > 0 ? `${Math.round(((stats?.escalated ?? 0) / total) * 100)}%` : undefined;

  return (
    <div className="w-full space-y-8 pb-16 text-left">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Claims Overview
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-1">
            Monitor claims, policy compliance, and AI adjudication performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
            title="Refresh dashboard metrics"
          >
            <RotateCw
              size={14}
              className={loading ? "animate-spin text-[#2563EB]" : "text-[#64748B]"}
            />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => navigate("/claim")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer shadow-xs"
          >
            <Plus size={14} />
            <span>Submit Claim</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-5 flex items-start justify-between gap-4 text-xs sm:text-sm text-rose-800">
          <div className="flex items-start gap-3">
            <ShieldAlert size={18} className="shrink-0 text-rose-600 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Adjudication API Connection Issue</p>
              <p className="text-rose-700 mt-0.5">
                Unable to reach backend at <span className="font-mono">{API_BASE_URL}</span>. Verify the FastAPI service is running and CORS allows this origin.
              </p>
            </div>
          </div>
          <button
            onClick={loadData}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4 KPI Metric Cards */}
      <section aria-label="Key Performance Indicators">
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Claims"
            value={stats?.total_claims ?? 0}
            icon={FileText}
            theme="slate"
            percentageLabel="Recorded in database"
            loading={loading}
          />
          <StatsCard
            title="Approved Claims"
            value={stats?.approved ?? 0}
            icon={CheckCircle2}
            theme="emerald"
            percentage={approvedRate}
            percentageLabel={approvedRate ? "of total claims" : "No claims recorded"}
            trend="up"
            loading={loading}
          />
          <StatsCard
            title="Denied Claims"
            value={stats?.denied ?? 0}
            icon={XCircle}
            theme="rose"
            percentage={deniedRate}
            percentageLabel={deniedRate ? "of total claims" : "No claims recorded"}
            trend="down"
            loading={loading}
          />
          <StatsCard
            title="In Review"
            value={stats?.escalated ?? 0}
            icon={Clock}
            theme="amber"
            percentage={reviewRate}
            percentageLabel={reviewRate ? "of total claims" : "No claims recorded"}
            trend="neutral"
            loading={loading}
          />
        </div>
      </section>

      {/* Middle Row: Policy Context & AI Engine */}
      <section aria-label="Policy Context and AI Engine">
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 items-stretch">
          <PolicyCard policy={data?.policy ?? null} loading={loading} />
          <EngineTelemetry />
        </div>
      </section>

      {/* Bottom Row: Recent Claims */}
      <section aria-label="Recent Claims">
        <RecentClaims
          claims={data?.recent_claims ?? []}
          loading={loading}
          onRefresh={loadData}
        />
      </section>
    </div>
  );
}

export default Dashboard;
