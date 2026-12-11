import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export type StatsCardTheme = "slate" | "emerald" | "rose" | "amber";

interface StatsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  theme?: StatsCardTheme;
  percentage?: string;
  percentageLabel?: string;
  trend?: "up" | "down" | "neutral";
  loading?: boolean;
}

const themeStyles: Record<
  StatsCardTheme,
  {
    iconBg: string;
    iconColor: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
  }
> = {
  slate: {
    iconBg: "bg-slate-100",
    iconColor: "text-[#64748B]",
    badgeBg: "bg-slate-50",
    badgeText: "text-[#64748B]",
    badgeBorder: "border-[#E2E8F0]",
  },
  emerald: {
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-700",
    badgeBorder: "border-emerald-200",
  },
  rose: {
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    badgeBg: "bg-rose-50",
    badgeText: "text-rose-700",
    badgeBorder: "border-rose-200",
  },
  amber: {
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-200",
  },
};

function StatsCard({
  title,
  value,
  icon: Icon,
  theme = "slate",
  percentage,
  percentageLabel,
  trend = "neutral",
  loading = false,
}: StatsCardProps) {
  const t = themeStyles[theme];
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between min-h-[160px] transition-shadow hover:shadow-sm">
      {/* Top: Label + Icon */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#64748B] tracking-wide">
          {title}
        </span>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${t.iconBg} ${t.iconColor} shadow-2xs`}
        >
          <Icon size={18} />
        </div>
      </div>

      {/* Metric Value */}
      {loading ? (
        <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-100 my-2" />
      ) : (
        <div className="text-3xl sm:text-4xl font-bold text-[#111827] tracking-tight my-2">
          {value.toLocaleString()}
        </div>
      )}

      {/* Secondary Metric / Meaningful Denominator */}
      {loading ? (
        <div className="h-4 w-32 animate-pulse rounded bg-slate-100" />
      ) : percentage ? (
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold border ${t.badgeBg} ${t.badgeText} ${t.badgeBorder}`}
          >
            <TrendIcon size={12} />
            <span>{percentage}</span>
          </span>
          {percentageLabel && (
            <span className="text-xs text-[#64748B] truncate">
              {percentageLabel}
            </span>
          )}
        </div>
      ) : (
        <div className="text-xs text-[#64748B]">
          {percentageLabel || "Recorded in database"}
        </div>
      )}
    </div>
  );
}

export default StatsCard;