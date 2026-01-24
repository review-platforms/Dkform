import { format } from "date-fns";
import { GlobalSubmission } from "@/hooks/useGlobalSubmissions";
import { Inbox, Sparkles } from "lucide-react";

function StatusBadge({ status }: { status: GlobalSubmission["status"] }) {
  const colors = {
    success: {
      ping: "bg-emerald-400",
      dot: "bg-emerald-500",
      text: "text-emerald-600 dark:text-emerald-400",
    },
    pending: {
      ping: "bg-amber-400",
      dot: "bg-amber-500",
      text: "text-amber-600 dark:text-amber-400",
    },
    failed: {
      ping: "bg-red-400",
      dot: "bg-red-500",
      text: "text-red-600 dark:text-red-400",
    },
  };

  const colorSet = colors[status];

  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${colorSet.ping} opacity-75`} />
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${colorSet.dot}`} />
      </span>
      <span className={`text-xs font-medium ${colorSet.text}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-emerald-500/20 blur-2xl animate-pulse" />
        <div className="relative p-6 rounded-full bg-gradient-to-br from-muted to-muted/50 border border-border">
          <Inbox className="h-12 w-12 text-muted-foreground" />
        </div>
      </div>
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-4 w-4 text-primary animate-pulse" />
        <h4 className="text-xl font-semibold text-foreground">
          Waiting for your first submission...
        </h4>
        <Sparkles className="h-4 w-4 text-primary animate-pulse" />
      </div>
      <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
        When forms are submitted through the Global Interceptor, they will appear here instantly with a smooth animation.
      </p>
    </div>
  );
}

interface LiveFeedTableProps {
  submissions: GlobalSubmission[];
}

export function LiveFeedTable({ submissions }: LiveFeedTableProps) {

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card/50 backdrop-blur-xl shadow-xl shadow-black/5 dark:shadow-black/20">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-5 bg-gradient-to-r from-card to-muted/20">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            Live Submission Feed
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full bg-muted text-xs font-medium text-muted-foreground">
          {submissions.length > 0 ? `${submissions.length} total` : "No data"}
        </span>
      </div>

      {/* Table or Empty State */}
      {submissions.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Form ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Form Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recipient
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {submissions.slice(0, 15).map((submission, index) => (
                <tr
                  key={submission.id}
                  className="transition-all duration-300 hover:bg-muted/50 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <code className="rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary border border-primary/20">
                      {submission.formId}
                    </code>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-medium text-sm text-foreground">
                      {submission.formName}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="text-sm text-muted-foreground">
                      {submission.recipient}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <StatusBadge status={submission.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-mono text-xs text-muted-foreground">
                      {format(new Date(submission.timestamp), "MMM dd, HH:mm:ss")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
