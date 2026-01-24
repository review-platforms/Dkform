import { useState } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { FormHeader } from "@/components/dashboard/FormHeader";
import { SubmissionsTable } from "@/components/dashboard/SubmissionsTable";
import { CreateFormDialog } from "@/components/dashboard/CreateFormDialog";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { GlobalOverview } from "@/components/dashboard/GlobalOverview";
import { AnalyticsSection } from "@/components/dashboard/analytics/AnalyticsSection";
import { useForms } from "@/hooks/useForms";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";

const Index = () => {
  const {
    forms,
    submissions,
    selectedFormId,
    selectedForm,
    loading,
    setSelectedFormId,
    createForm,
    updateForm,
    deleteForm,
    deleteSubmission,
    testSubmission,
  } = useForms();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        forms={forms}
        selectedFormId={selectedFormId}
        onSelectForm={setSelectedFormId}
        onCreateForm={() => setCreateDialogOpen(true)}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Global Overview - shown when no form is selected */}
        {selectedFormId === null ? (
          <GlobalOverview totalForms={forms.length} />
        ) : selectedForm ? (
          <>
            <FormHeader
              form={selectedForm}
              submissionCount={submissions.length}
              onTestSubmission={() => testSubmission(selectedForm.id)}
              onEditForm={() => setEditDialogOpen(true)}
              onDeleteForm={() => setDeleteDialogOpen(true)}
            />
            <div className="flex-1 overflow-auto p-6 space-y-10">
              {/* Premium Analytics Section */}
              <AnalyticsSection 
                totalForms={forms.length} 
              />
              
              {/* Existing Submissions Table */}
              <SubmissionsTable
                submissions={submissions}
                onDeleteSubmission={deleteSubmission}
              />
            </div>
          </>
        ) : (
          <EmptyState onCreateForm={() => setCreateDialogOpen(true)} />
        )}
      </main>

      {/* Create Form Dialog */}
      <CreateFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateForm={createForm}
      />

      {/* Edit Form Dialog */}
      {selectedForm && (
        <CreateFormDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onCreateForm={(data) => updateForm(selectedForm.id, data)}
          initialData={{
            name: selectedForm.name,
            description: selectedForm.description || "",
            recipientEmails: selectedForm.recipient_emails,
          }}
          isEditing
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Form</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedForm?.name}"? This will also delete all submissions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedForm && deleteForm(selectedForm.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
