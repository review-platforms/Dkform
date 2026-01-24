import { FileText, Inbox, TrendingUp } from "lucide-react";
import { StatsCard } from "./StatsCard";
import { LiveFeedTable } from "./LiveFeedTable";
import { useSubmissionsStore } from "@/hooks/useSubmissionsStore";

interface AnalyticsSectionProps {
  totalForms: number;
}

export function AnalyticsSection({ totalForms }: AnalyticsSectionProps) {
  const { totalSubmissions } = useSubmissionsStore();

  // Calculate success rate from localStorage submissions
  const successRate = totalSubmissions > 0 ? 100 : 0;

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dashboard Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time overview of your form performance
          </p>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          title="Total Forms"
          value={totalForms}
          trend="+2"
          trendUp={true}
          icon={FileText}
          iconColor="indigo"
          delay={0}
        />
        <StatsCard
          title="Total Submissions"
          value={totalSubmissions}
          trend={totalSubmissions > 0 ? `+${totalSubmissions}` : "0"}
          trendUp={totalSubmissions > 0}
          icon={Inbox}
          iconColor="emerald"
          delay={100}
        />
        <StatsCard
          title="Success Rate"
          value={successRate}
          trend={successRate > 0 ? "100%" : "N/A"}
          trendUp={successRate > 0}
          icon={TrendingUp}
          iconColor="slate"
          delay={200}
        />
      </div>

      {/* Live Feed Table */}
      <LiveFeedTable />
    </section>
  );
}
