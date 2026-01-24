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
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card/80 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/5 dark:bg-card/40 dark:hover:bg-card/60 dark:border-border/50">
      {/* Gradient overlay for dark mode glassmorphism */}
      <div className="absolute inset-0 bg-gradient-to-br from-background/50 to-transparent opacity-0 dark:opacity-100 pointer-events-none" />
      
      {/* Glow effect background */}
      <div
        className={cn(
          "absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-10 blur-3xl transition-opacity duration-300 group-hover:opacity-30",
          iconColor === "indigo" && "bg-primary",
          iconColor === "emerald" && "bg-emerald-500",
          iconColor === "slate" && "bg-muted-foreground"
        )}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            {title}
          </p>
          <p className="font-mono text-4xl font-bold tracking-tight text-foreground">
            {animatedValue.toLocaleString()}
          </p>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "text-xs font-medium",
                trendUp ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
              )}
            >
              {trend}
            </span>
            <span className="text-xs text-muted-foreground">
              from yesterday
            </span>
          </div>
        </div>

        {/* Glowing Icon Container */}
        <div
          className={cn(
            "relative flex h-14 w-14 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110",
            iconColor === "indigo" && "bg-primary/10 dark:bg-primary/20",
            iconColor === "emerald" && "bg-emerald-500/10 dark:bg-emerald-500/20",
            iconColor === "slate" && "bg-muted"
          )}
        >
          {/* Icon glow */}
          <div
            className={cn(
              "absolute inset-0 rounded-xl blur-lg opacity-30 transition-opacity duration-300 group-hover:opacity-60",
              iconColor === "indigo" && "bg-primary/40",
              iconColor === "emerald" && "bg-emerald-500/40",
              iconColor === "slate" && "bg-muted-foreground/20"
            )}
          />
          <Icon
            className={cn(
              "relative h-7 w-7 transition-all duration-300",
              iconColor === "indigo" && "text-primary",
              iconColor === "emerald" && "text-emerald-600 dark:text-emerald-400",
              iconColor === "slate" && "text-muted-foreground"
            )}
          />
        </div>
      </div>
    </div>
  );
}
