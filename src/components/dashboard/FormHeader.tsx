import { Copy, Send, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface FormHeaderProps {
  form: {
    id: string;
    name: string;
    description: string | null;
    recipient_emails: string[];
    created_at: string;
  };
  submissionCount: number;
  onTestSubmission: () => void;
  onEditForm: () => void;
  onDeleteForm: () => void;
}

export function FormHeader({ form, submissionCount, onTestSubmission, onEditForm, onDeleteForm }: FormHeaderProps) {
  // Use the short proxy URL for cleaner display
  const endpointUrl = `https://backenddaniyal.lovable.app/api/submit?id=${form.id}`;

  const copyEndpoint = () => {
    navigator.clipboard.writeText(endpointUrl);
    toast.success("Endpoint copied to clipboard");
  };

  return (
    <div className="border-b border-border bg-card px-6 py-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{form.name}</h1>
          {form.description && (
            <p className="mt-1 text-sm text-muted-foreground">{form.description}</p>
          )}
          <div className="flex items-center gap-3 mt-3">
            <Badge variant="secondary" className="status-badge-success">
              {submissionCount} submission{submissionCount !== 1 ? "s" : ""}
            </Badge>
            {form.recipient_emails.length > 0 && (
              <span className="text-xs text-muted-foreground">
                → {form.recipient_emails.join(", ")}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onTestSubmission} className="gap-2">
            <Send className="w-4 h-4" />
            Test
          </Button>
          <Button variant="outline" size="sm" onClick={onEditForm}>
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onDeleteForm} className="text-muted-foreground hover:text-destructive">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Endpoint */}
      <div className="mt-4 flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
        <code className="text-xs text-muted-foreground flex-1 truncate font-mono">
          POST {endpointUrl}
        </code>
        <Button variant="ghost" size="sm" onClick={copyEndpoint}>
          <Copy className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
