import { format } from "date-fns";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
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
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <span className="text-2xl">📭</span>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-1">No submissions yet</h3>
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

  const allKeys = Array.from(
    new Set(submissions.flatMap((s) => Object.keys(getDataAsObject(s.data))))
  );

  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr className="data-table-header">
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Date</th>
            {allKeys.slice(0, 3).map((key) => (
              <th key={key} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">{key}</th>
            ))}
            {allKeys.length > 3 && (
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">More</th>
            )}
            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider w-20">Actions</th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((submission) => {
            const dataObj = getDataAsObject(submission.data);
            return (
              <tr key={submission.id} className="data-table-row">
                <td className="px-4 py-3 text-sm whitespace-nowrap">
                  {format(new Date(submission.created_at), "MMM d, yyyy HH:mm")}
                </td>
                {allKeys.slice(0, 3).map((key) => (
                  <td key={key} className="px-4 py-3 text-sm max-w-[200px] truncate">
                    {String(dataObj[key] ?? "—")}
                  </td>
                ))}
                {allKeys.length > 3 && (
                  <td className="px-4 py-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedRow(expandedRow === submission.id ? null : submission.id)}
                    >
                      {expandedRow === submission.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                  </td>
                )}
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => onDeleteSubmission(submission.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
