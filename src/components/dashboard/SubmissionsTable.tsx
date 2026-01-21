import { format } from "date-fns";
import { Trash2, ChevronDown, ChevronUp, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { Json } from "@/integrations/supabase/types";

interface Submission {
  id: string;
  data: Json;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

interface SubmissionsTableProps {
  submissions: Submission[];
  onDeleteSubmission: (id: string) => void;
}

export function SubmissionsTable({ submissions, onDeleteSubmission }: SubmissionsTableProps) {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-6 shadow-sm">
          <span className="text-3xl">📭</span>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-2">No submissions yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          When someone submits your form, their responses will appear here.
        </p>
      </div>
    );
  }

  const getDataAsObject = (data: Json): Record<string, unknown> => {
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    return {};
  };

  return (
    <div className="grid gap-4">
      {submissions.map((submission) => {
        const dataObj = getDataAsObject(submission.data);
        const entries = Object.entries(dataObj);
        const isExpanded = expandedCard === submission.id;
        const displayEntries = isExpanded ? entries : entries.slice(0, 3);

        return (
          <div
            key={submission.id}
            className="bg-card rounded-xl border border-border/50 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
          >
            {/* Card Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-muted/30 border-b border-border/50">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(submission.created_at), "MMM d, yyyy")}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{format(new Date(submission.created_at), "HH:mm")}</span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => onDeleteSubmission(submission.id)} 
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Card Body */}
            <div className="p-5">
              <div className="space-y-3">
                {displayEntries.map(([key, value]) => (
                  <div key={key} className="flex gap-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground min-w-[120px] pt-0.5">
                      {key}
                    </span>
                    <span className="text-sm text-foreground flex-1">
                      {String(value ?? "—")}
                    </span>
                  </div>
                ))}
              </div>

              {entries.length > 3 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedCard(isExpanded ? null : submission.id)}
                  className="mt-4 w-full text-muted-foreground hover:text-foreground"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4 mr-2" />
                      Show less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4 mr-2" />
                      Show {entries.length - 3} more fields
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Card Footer - Branding */}
            <div className="px-5 py-4 bg-muted/20 border-t border-border/50 text-center">
              <p className="text-lg font-bold text-foreground tracking-tight">
                Name: Daniyal Form
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
