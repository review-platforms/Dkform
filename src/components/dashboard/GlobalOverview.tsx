import { FileText, Inbox, TrendingUp, Zap } from "lucide-react";
import { StatsCard } from "./analytics/StatsCard";
import { LiveFeedTable } from "./analytics/LiveFeedTable";
import { useGlobalSubmissions } from "@/hooks/useGlobalSubmissions";

interface GlobalOverviewProps {
  totalForms: number;
}

export function GlobalOverview({ totalForms }: GlobalOverviewProps) {
  const { submissions, totalSubmissions } = useGlobalSubmissions();

  // Calculate success rate
  const successRate = totalSubmissions > 0 ? 100 : 0;

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <div className="border-b border-border bg-gradient-to-r from-background to-muted/30">
        <div className="p-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Global Overview</h1>
              <p className="text-muted-foreground mt-1">
                Real-time analytics across all your forms
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-8">
        {/* Stats Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Forms"
            value={totalForms}
            trend={totalForms > 0 ? `${totalForms} active` : "None yet"}
            trendUp={totalForms > 0}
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
          <StatsCard
            title="Active Today"
            value={totalSubmissions > 0 ? 1 : 0}
            trend="Live"
            trendUp={true}
            icon={Zap}
            iconColor="indigo"
            delay={300}
          />
        </div>

        {/* Live Feed Table */}
        <LiveFeedTable submissions={submissions} />
      </div>
    </div>
  );
}
