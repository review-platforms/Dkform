import { Inbox, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onCreateForm: () => void;
}

export function EmptyState({ onCreateForm }: EmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
        <Inbox className="w-10 h-10 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold text-foreground mb-2">Welcome to FormVault</h2>
      <p className="text-muted-foreground text-center max-w-md mb-6">
        Create your first form endpoint to start collecting submissions. Each form gets a unique URL that accepts any JSON data.
      </p>
      <Button onClick={onCreateForm} className="gap-2">
        <Plus className="w-4 h-4" />
        Create Your First Form
      </Button>
    </div>
  );
}
