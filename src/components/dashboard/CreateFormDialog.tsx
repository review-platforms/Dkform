import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X, Plus } from "lucide-react";

interface CreateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateForm: (data: { name: string; description: string; recipientEmails: string[] }) => void;
  initialData?: {
    name: string;
    description: string;
    recipientEmails: string[];
  };
  isEditing?: boolean;
}

export function CreateFormDialog({ open, onOpenChange, onCreateForm, initialData, isEditing }: CreateFormDialogProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [emails, setEmails] = useState<string[]>(initialData?.recipientEmails || [""]);

  // Sync state when initialData changes (fixes bug where editing different forms showed stale data)
  useEffect(() => {
    if (open) {
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
      setEmails(initialData?.recipientEmails?.length ? initialData.recipientEmails : [""]);
    }
  }, [open, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validEmails = emails.filter((email) => email.trim() !== "");
    onCreateForm({
      name,
      description,
      recipientEmails: validEmails,
    });
    if (!isEditing) {
      setName("");
      setDescription("");
      setEmails([""]);
    }
    onOpenChange(false);
  };

  const addEmail = () => {
    if (emails.length < 3) {
      setEmails([...emails, ""]);
    }
  };

  const removeEmail = (index: number) => {
    setEmails(emails.filter((_, i) => i !== index));
  };

  const updateEmail = (index: number, value: string) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Form" : "Create New Form"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update your form settings." : "Set up a new form endpoint to collect submissions."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Form Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contact Form"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Main website contact form"
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label>Recipient Emails (up to 3)</Label>
            <div className="space-y-2">
              {emails.map((email, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => updateEmail(index, e.target.value)}
                    placeholder="recipient@example.com"
                  />
                  {emails.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeEmail(index)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              {emails.length < 3 && (
                <Button type="button" variant="outline" size="sm" onClick={addEmail} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Recipient
                </Button>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEditing ? "Save Changes" : "Create Form"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
