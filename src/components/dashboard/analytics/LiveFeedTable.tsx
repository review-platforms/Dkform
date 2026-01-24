import { format } from "date-fns";
import { useSubmissionsStore, LocalSubmission } from "@/hooks/useSubmissionsStore";
import { Inbox } from "lucide-react";

function StatusBadge({ status }: { status: LocalSubmission["status"] }) {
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
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 rounded-full bg-slate-100 p-4 dark:bg-slate-800">
        <Inbox className="h-8 w-8 text-slate-400 dark:text-slate-500" />
      </div>
      <h4 className="text-lg font-semibold text-slate-700 dark:text-slate-300">
        No submissions yet
      </h4>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        When forms are submitted through the Global Interceptor, they will appear here in real-time.
      </p>
    </div>
  );
}

export function LiveFeedTable() {
  const { submissions } = useSubmissionsStore();

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/50 bg-white/50 backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 px-6 py-4 dark:border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Live Submission Feed
          </h3>
        </div>
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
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
              <tr className="border-b border-slate-100/50 dark:border-slate-800/50">
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Form ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Form Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recipient
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
              {submissions.slice(0, 10).map((submission) => (
                <tr
                  key={submission.id}
                  className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <code className="rounded bg-slate-100 px-2 py-1 font-mono text-xs text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
                      {submission.formId}
                    </code>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-medium text-sm text-slate-700 dark:text-slate-300">
                      {submission.formName}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      {submission.recipient}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <StatusBadge status={submission.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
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
