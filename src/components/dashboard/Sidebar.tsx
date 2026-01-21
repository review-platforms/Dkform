import { FileText, Plus, Settings, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Form {
  id: string;
  name: string;
  description: string | null;
}

interface SidebarProps {
  forms: Form[];
  selectedFormId: string | null;
  onSelectForm: (formId: string) => void;
  onCreateForm: () => void;
}

export function Sidebar({ forms, selectedFormId, onSelectForm, onCreateForm }: SidebarProps) {
  return (
    <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Inbox className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-lg text-foreground">FormVault</span>
        </div>
      </div>

      {/* Create Form Button */}
      <div className="p-3">
        <Button onClick={onCreateForm} className="w-full gap-2" size="sm">
          <Plus className="w-4 h-4" />
          New Form
        </Button>
      </div>

      {/* Forms List */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <div className="text-xs font-medium text-muted-foreground px-3 py-2 uppercase tracking-wider">
          Forms
        </div>
        {forms.length === 0 ? (
          <div className="px-3 py-4 text-sm text-muted-foreground text-center">
            No forms yet
          </div>
        ) : (
          <nav className="space-y-1">
            {forms.map((form) => (
              <button
                key={form.id}
                onClick={() => onSelectForm(form.id)}
                className={`sidebar-item w-full text-left ${
                  selectedFormId === form.id ? "sidebar-item-active" : ""
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span className="truncate">{form.name}</span>
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border">
        <button className="sidebar-item w-full text-left">
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
