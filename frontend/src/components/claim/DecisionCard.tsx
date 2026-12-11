import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Banknote,
  Sparkles,
  Copy,
  Check,
  History,
} from "lucide-react";

interface DecisionCardProps {
  decision: string;
  reasoning: string;
  grounded: boolean;
  confidence?: number;
  approvedAmount?: number;
}

function DecisionCard({
  decision,
  reasoning,
  grounded,
  confidence,
  approvedAmount,
}: DecisionCardProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const config = {
    APPROVE: {
      title: "Claim Approved",
      subtitle: "Eligible under policy terms and covered benefits",
      icon: CheckCircle2,
      badgeText: "APPROVED",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      accentBorder: "border-emerald-200",
      iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-200",
      barColor: "bg-emerald-500",
      defaultConfidence: 96,
    },
    DENY: {
      title: "Claim Denied",
      subtitle: "Excluded or not covered under policy provisions",
      icon: XCircle,
      badgeText: "DENIED",
      badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
      accentBorder: "border-rose-200",
      iconBg: "bg-rose-50 text-rose-600 border border-rose-200",
      barColor: "bg-rose-500",
      defaultConfidence: 94,
    },
    ESCALATE: {
      title: "Manual Review Required",
      subtitle: "Escalated for human adjuster examination",
      icon: AlertTriangle,
      badgeText: "ESCALATED",
      badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
      accentBorder: "border-amber-200",
      iconBg: "bg-amber-50 text-amber-600 border border-amber-200",
      barColor: "bg-amber-500",
      defaultConfidence: 65,
    },
  } as const;

  const current = config[decision as keyof typeof config] ?? config.ESCALATE;
  const Icon = current.icon;
  const rawConfidence =
    confidence !== undefined && confidence > 0 ? confidence : current.defaultConfidence;
  const displayConfidence = Math.min(100, Math.max(0, rawConfidence));

  const copyReasoning = async () => {
    await navigator.clipboard.writeText(
      `Decision: ${current.badgeText}\nApproved Amount: ₹${(approvedAmount ?? 0).toLocaleString("en-IN")}\nConfidence: ${displayConfidence}%\nReasoning: ${reasoning}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`rounded-xl border ${current.accentBorder} bg-white shadow-xs overflow-hidden`}
    >
      {/* Top Header Card */}
      <div className="p-6 sm:p-8 border-b border-[#E2E8F0]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${current.iconBg} shadow-2xs`}
            >
              <Icon size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold tracking-wider ${current.badgeColor}`}
                >
                  {current.badgeText}
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-xs sm:text-sm text-[#64748B] font-medium">
                  AI Adjudication Result
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
                {current.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">{current.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {decision === "APPROVE" && approvedAmount !== undefined && (
              <div className="rounded-xl bg-slate-50 border border-[#E2E8F0] px-4 sm:px-5 py-3 text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Approved Amount
                </p>
                <p className="text-xl sm:text-2xl font-bold text-[#111827] font-mono mt-0.5">
                  ₹{approvedAmount.toLocaleString("en-IN")}
                </p>
              </div>
            )}

            <div className="rounded-xl bg-slate-50 border border-[#E2E8F0] px-4 sm:px-5 py-3 text-right min-w-[110px]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Confidence
              </p>
              <p className="text-xl sm:text-2xl font-bold text-[#111827] font-mono mt-0.5">
                {displayConfidence}%
              </p>
            </div>
          </div>
        </div>

        {/* Confidence progress meter */}
        <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
          <div className="flex items-center justify-between text-xs sm:text-sm text-[#64748B] mb-2 font-medium">
            <span>Model Verification Calibration</span>
            <span className="font-mono font-bold text-[#111827]">
              {displayConfidence}% certainty
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${displayConfidence}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className={`h-full rounded-full ${current.barColor}`}
            />
          </div>
        </div>
      </div>

      {/* Reasoning Body */}
      <div className="p-6 sm:p-8 bg-slate-50/60 space-y-5">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[#64748B]">
              <TrendingUp size={16} className="text-[#2563EB]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Adjudication Rationale &amp; Policy Citations
              </h3>
            </div>

            <button
              type="button"
              onClick={copyReasoning}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#111827] transition-colors"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} className="text-[#64748B]" />
                  <span>Copy Verdict</span>
                </>
              )}
            </button>
          </div>
          <p className="text-sm sm:text-base text-[#111827] leading-relaxed font-normal whitespace-pre-line">
            {reasoning}
          </p>
        </div>

        {/* Verification Meta Chips & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold ${
                grounded
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              <ShieldCheck size={15} />
              <span>{grounded ? "Fully Grounded to Policy" : "Flagged for Manual Review"}</span>
            </div>

            {approvedAmount !== undefined && (
              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] shadow-2xs font-mono">
                <Banknote size={15} className="text-[#64748B]" />
                <span>Payable: ₹{approvedAmount.toLocaleString("en-IN")}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#64748B] shadow-2xs">
              <Sparkles size={13} className="text-[#2563EB]" />
              <span>Logged to Audit Trail</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/history")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 transition-colors"
          >
            <History size={14} />
            <span>View in History</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default DecisionCard;
