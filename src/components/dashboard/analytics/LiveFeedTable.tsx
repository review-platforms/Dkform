import { useState } from "react";
import { format } from "date-fns";
import { GlobalSubmission } from "@/hooks/useGlobalSubmissions";
import { Inbox, Sparkles } from "lucide-react";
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
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 via-transparent to-primary/10 blur-2xl animate-pulse" />
        <div className="relative p-6 rounded-full bg-muted/80 border border-border">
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
        When forms are submitted, they will appear here instantly.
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
        <DialogHeader className="px-8 pt-8 pb-6 border-b border-border">
          <DialogTitle 
            className="font-bold tracking-tight text-foreground"
            style={{ fontSize: "22px", fontFamily: "'Inter', 'Public Sans', sans-serif" }}
          >
            {submission.formName}
          </DialogTitle>
          <p 
            className="text-muted-foreground mt-1"
            style={{ fontSize: "14px" }}
          >
            {format(new Date(submission.timestamp), "dd MMM")} | {format(new Date(submission.timestamp), "HH:mm")}
          </p>
        </DialogHeader>

        <div className="px-8 py-8 space-y-6 max-h-[400px] overflow-y-auto">
          {dataEntries.length > 0 ? (
            dataEntries.map(([key, value]) => (
              <div key={key} className="space-y-2">
                <label 
                  className="uppercase tracking-widest text-muted-foreground"
                  style={{ fontSize: "11px", fontWeight: 600 }}
                >
                  {key.replace(/_/g, " ").replace(/([A-Z])/g, " $1").trim()}
                </label>
                <p 
                  className="font-semibold text-foreground leading-relaxed break-words"
                  style={{ fontSize: "18px", fontFamily: "'Inter', 'Public Sans', sans-serif" }}
                >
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

        <div className="px-8 py-4 bg-muted/20 border-t border-border">
          <p className="text-xs text-muted-foreground">
            {submission.recipient}
          </p>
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
      <div className="overflow-hidden rounded-2xl border border-border bg-card/50 backdrop-blur-xl shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5 bg-card">
          <div className="flex items-center gap-3">
            <div className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </div>
            <h3 
              className="font-semibold text-foreground"
              style={{ fontSize: "16px", fontFamily: "'Inter', 'Public Sans', sans-serif" }}
            >
              Live Submission Feed
            </h3>
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {submissions.length > 0 ? `${submissions.length} submissions` : "No data yet"}
          </span>
        </div>

        {/* Rows or Empty State */}
        {submissions.length === 0 ? (
          <EmptyState />
        ) : (
          <div>
            {submissions.slice(0, 15).map((submission, index) => (
              <div
                key={submission.id}
                onClick={() => handleRowClick(submission)}
                className="flex items-center px-6 py-6 cursor-pointer transition-colors duration-150 hover:bg-muted/30 animate-fade-in border-b border-border/40 last:border-b-0"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                {/* Form Name + Timestamp grouped together */}
                <div className="flex items-baseline gap-3">
                  <span 
                    className="font-bold text-foreground tracking-tight"
                    style={{ 
                      fontSize: "22px", 
                      fontFamily: "'Inter', 'Public Sans', sans-serif",
                    }}
                  >
                    {submission.formName}
                  </span>
                  <span 
                    className="font-medium text-muted-foreground"
                    style={{ fontSize: "16px" }}
                  >
                    {format(new Date(submission.timestamp), "dd MMM")}
                    <span className="mx-1.5 opacity-50">|</span>
                    {format(new Date(submission.timestamp), "HH:mm")}
                  </span>
                </div>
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
