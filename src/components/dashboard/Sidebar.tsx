import { FileText, Plus, Settings, Inbox, LayoutDashboard, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubmissionsStore } from "@/hooks/useSubmissionsStore";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Form {
  id: string;
  name: string;
  description: string | null;
}

interface SidebarProps {
  forms: Form[];
  selectedFormId: string | null;
  onSelectForm: (formId: string | null) => void;
  onCreateForm: () => void;
}

export function Sidebar({ forms, selectedFormId, onSelectForm, onCreateForm }: SidebarProps) {
  const { clearSubmissions, totalSubmissions } = useSubmissionsStore();

  return (
    <aside className="w-72 border-r border-sidebar-border bg-sidebar flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
            <Inbox className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <span className="font-bold text-lg text-foreground">FormVault</span>
            <p className="text-xs text-muted-foreground">Form Analytics</p>
          </div>
        </div>
      </div>

      {/* Create Form Button */}
      <div className="p-4">
        <Button onClick={onCreateForm} className="w-full gap-2 h-10 shadow-md shadow-primary/10" size="sm">
          <Plus className="w-4 h-4" />
          New Form
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3">
        {/* Global Overview */}
        <div className="mb-4">
          <button
            onClick={() => onSelectForm(null)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
              selectedFormId === null
                ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                : "text-sidebar-foreground hover:bg-sidebar-accent"
            }`}
          >
            <div className={`p-2 rounded-lg ${selectedFormId === null ? "bg-primary/20" : "bg-muted"}`}>
              <LayoutDashboard className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-medium text-sm">Global Overview</span>
              <p className="text-xs text-muted-foreground truncate">
                {totalSubmissions} total submissions
              </p>
            </div>
          </button>
        </div>

        {/* Forms Section */}
        <div className="text-xs font-semibold text-muted-foreground px-2 py-2 uppercase tracking-widest">
          Your Forms
        </div>
        {forms.length === 0 ? (
          <div className="px-4 py-6 text-sm text-muted-foreground text-center rounded-lg bg-muted/30">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No forms yet
          </div>
        ) : (
          <nav className="space-y-1.5">
            {forms.map((form) => (
              <button
                key={form.id}
                onClick={() => onSelectForm(form.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                  selectedFormId === form.id
                    ? "bg-sidebar-accent text-sidebar-accent-foreground border border-sidebar-border shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <div className={`p-2 rounded-lg ${selectedFormId === form.id ? "bg-primary/20" : "bg-muted/50"}`}>
                  <FileText className="w-4 h-4" />
                </div>
                <span className="truncate text-sm font-medium">{form.name}</span>
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left text-sidebar-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
              <Trash2 className="w-4 h-4" />
              <span className="text-sm">Clear History</span>
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear Submission History</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete all submission records from your browser's local storage. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={clearSubmissions}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Clear All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <Settings className="w-4 h-4" />
          <span className="text-sm">Settings</span>
        </button>
      </div>
    </aside>
  );
}
