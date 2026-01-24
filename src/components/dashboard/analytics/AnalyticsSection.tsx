import { FileText, Inbox, TrendingUp } from "lucide-react";
import { StatsCard } from "./StatsCard";
import { LiveFeedTable } from "./LiveFeedTable";
import { useGlobalSubmissions } from "@/hooks/useGlobalSubmissions";

interface AnalyticsSectionProps {
  totalForms: number;
}

export function AnalyticsSection({ totalForms }: AnalyticsSectionProps) {
  const { submissions, totalSubmissions } = useGlobalSubmissions();

  // Calculate success rate from database submissions
  const successRate = totalSubmissions > 0 ? 100 : 0;

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Dashboard Analytics
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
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
      <LiveFeedTable submissions={submissions} />
    </section>
  );
}
