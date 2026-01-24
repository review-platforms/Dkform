import { useState } from "react";
import { format } from "date-fns";
import { GlobalSubmission } from "@/hooks/useGlobalSubmissions";
import { Inbox, Sparkles, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

interface SubmissionModalProps {
  submission: GlobalSubmission | null;
  open: boolean;
  onClose: () => void;
}

function SubmissionModal({ submission, open, onClose }: SubmissionModalProps) {
  if (!submission) return null;

  const dataEntries = Object.entries(submission.data || {}).filter(
    ([key]) => !key.startsWith("_") && key !== "formId"
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 overflow-hidden border-border bg-card">
        <DialogHeader className="px-8 pt-8 pb-6 bg-gradient-to-br from-primary/5 to-muted/50 border-b border-border">
          <DialogTitle className="text-2xl font-semibold tracking-tight text-foreground">
            {submission.formName}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Submitted {format(new Date(submission.timestamp), "MMMM d, yyyy 'at' HH:mm")}
          </p>
        </DialogHeader>

        <div className="px-8 py-6 space-y-5 max-h-[400px] overflow-y-auto">
          {dataEntries.length > 0 ? (
            dataEntries.map(([key, value]) => (
              <div key={key} className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {key.replace(/_/g, " ").replace(/([A-Z])/g, " $1").trim()}
                </label>
                <p className="text-base font-medium text-foreground leading-relaxed break-words">
                  {String(value) || "—"}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No submission data available.
            </p>
          )}
        </div>

        <div className="px-8 py-5 bg-muted/30 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Form ID: <code className="font-mono text-primary">{submission.formId.slice(0, 8)}...</code></span>
            <span>Recipient: {submission.recipient}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface LiveFeedTableProps {
  submissions: GlobalSubmission[];
}

export function LiveFeedTable({ submissions }: LiveFeedTableProps) {
  const [selectedSubmission, setSelectedSubmission] = useState<GlobalSubmission | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleRowClick = (submission: GlobalSubmission) => {
    setSelectedSubmission(submission);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedSubmission(null);
  };

  return (
    <>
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
          <div className="divide-y divide-border/50">
            {submissions.slice(0, 15).map((submission, index) => (
              <div
                key={submission.id}
                onClick={() => handleRowClick(submission)}
                className="flex items-center justify-between px-6 py-5 cursor-pointer transition-all duration-200 hover:bg-muted/40 animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Form Name - Large, Semi-Bold */}
                <span 
                  className="text-lg font-semibold text-foreground tracking-tight hover:text-primary transition-colors"
                  style={{ fontSize: "18px" }}
                >
                  {submission.formName}
                </span>

                {/* Timestamp - Smaller, Grey */}
                <span className="text-sm text-muted-foreground font-medium">
                  {format(new Date(submission.timestamp), "dd MMM")}
                  <span className="mx-2 text-border">|</span>
                  {format(new Date(submission.timestamp), "HH:mm")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Premium Modal */}
      <SubmissionModal 
        submission={selectedSubmission} 
        open={modalOpen} 
        onClose={handleCloseModal} 
      />
    </>
  );
}
