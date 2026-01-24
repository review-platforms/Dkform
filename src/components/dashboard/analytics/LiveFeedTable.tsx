import { format } from "date-fns";

interface Submission {
  id: string;
  formId: string;
  source: string;
  recipient: string;
  status: "success" | "pending" | "failed";
  timestamp: Date;
}

// Mock data for the live feed
const mockSubmissions: Submission[] = [
  {
    id: "sub_1a2b3c",
    formId: "form_8x9y0z",
    source: "contact-page.html",
    recipient: "hello@example.com",
    status: "success",
    timestamp: new Date(Date.now() - 1000 * 60 * 2),
  },
  {
    id: "sub_4d5e6f",
    formId: "form_2k3l4m",
    source: "landing-signup.tsx",
    recipient: "sales@company.io",
    status: "success",
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
  },
  {
    id: "sub_7g8h9i",
    formId: "form_5n6o7p",
    source: "feedback-widget.js",
    recipient: "support@brand.co",
    status: "success",
    timestamp: new Date(Date.now() - 1000 * 60 * 32),
  },
  {
    id: "sub_0j1k2l",
    formId: "form_8q9r0s",
    source: "newsletter-footer.html",
    recipient: "marketing@startup.dev",
    status: "success",
    timestamp: new Date(Date.now() - 1000 * 60 * 58),
  },
  {
    id: "sub_3m4n5o",
    formId: "form_1t2u3v",
    source: "demo-request.tsx",
    recipient: "demo@enterprise.com",
    status: "success",
    timestamp: new Date(Date.now() - 1000 * 60 * 120),
  },
];

function StatusBadge({ status }: { status: Submission["status"] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
      </span>
      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    </div>
  );
}

export function LiveFeedTable() {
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
          Last 24 hours
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100/50 dark:border-slate-800/50">
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Form ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Source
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
            {mockSubmissions.map((submission) => (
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
                  <span className="font-mono text-sm text-slate-600 dark:text-slate-300">
                    {submission.source}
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
                    {format(submission.timestamp, "MMM dd, HH:mm:ss")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
