import { LucideIcon } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number;
  trend: string;
  trendUp: boolean;
  icon: LucideIcon;
  iconColor: string;
  delay?: number;
}

export function StatsCard({
  title,
  value,
  trend,
  trendUp,
  icon: Icon,
  iconColor,
  delay = 0,
}: StatsCardProps) {
  const animatedValue = useCountUp({ end: value, duration: 2000, delay });

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:shadow-2xl hover:shadow-primary/10 dark:bg-slate-900/40 dark:border-slate-700/50 dark:hover:border-slate-600/70">
      {/* Glow effect background */}
      <div
        className={cn(
          "absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20 blur-3xl transition-opacity duration-300 group-hover:opacity-40",
          iconColor === "indigo" && "bg-indigo-500",
          iconColor === "emerald" && "bg-emerald-500",
          iconColor === "slate" && "bg-slate-400"
        )}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="font-mono text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {animatedValue.toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "text-xs font-medium",
                trendUp ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
              )}
            >
              {trend}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              from yesterday
            </span>
          </div>
        </div>

        {/* Glowing Icon Container */}
        <div
          className={cn(
            "relative flex h-14 w-14 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110",
            iconColor === "indigo" && "bg-indigo-500/10 dark:bg-indigo-500/20",
            iconColor === "emerald" && "bg-emerald-500/10 dark:bg-emerald-500/20",
            iconColor === "slate" && "bg-slate-500/10 dark:bg-slate-500/20"
          )}
        >
          {/* Icon glow */}
          <div
            className={cn(
              "absolute inset-0 rounded-xl blur-lg opacity-50 transition-opacity duration-300 group-hover:opacity-80",
              iconColor === "indigo" && "bg-indigo-500/30",
              iconColor === "emerald" && "bg-emerald-500/30",
              iconColor === "slate" && "bg-slate-400/30"
            )}
          />
          <Icon
            className={cn(
              "relative h-7 w-7 transition-all duration-300",
              iconColor === "indigo" && "text-indigo-600 dark:text-indigo-400",
              iconColor === "emerald" && "text-emerald-600 dark:text-emerald-400",
              iconColor === "slate" && "text-slate-600 dark:text-slate-400"
            )}
          />
        </div>
      </div>
    </div>
  );
}
