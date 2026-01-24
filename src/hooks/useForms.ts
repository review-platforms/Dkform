import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

interface Form {
  id: string;
  name: string;
  description: string | null;
  recipient_emails: string[];
  created_at: string;
  updated_at: string;
}

interface Submission {
  id: string;
  form_id: string;
  data: Json;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export function useForms() {
  const [forms, setForms] = useState<Form[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  // Default to null - no auto-select, shows Global Overview
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchForms = async () => {
    const { data, error } = await supabase
      .from("forms")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load forms");
      console.error(error);
      return;
    }

    setForms(data || []);
    // Removed auto-select - keep selectedFormId as null for Global Overview
  };

  const fetchSubmissions = async (formId: string) => {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("form_id", formId)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load submissions");
      console.error(error);
      return;
    }

    setSubmissions(data || []);
  };

  useEffect(() => {
    fetchForms().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedFormId) {
      fetchSubmissions(selectedFormId);
    }
  }, [selectedFormId]);

  const createForm = async (data: { name: string; description: string; recipientEmails: string[] }) => {
    const { data: newForm, error } = await supabase
      .from("forms")
      .insert({
        name: data.name,
        description: data.description || null,
        recipient_emails: data.recipientEmails,
      })
      .select()
      .single();

    if (error) {
      toast.error("Failed to create form");
      console.error(error);
      return;
    }

    toast.success("Form created successfully");
    setForms([newForm, ...forms]);
    setSelectedFormId(newForm.id);
  };

  const updateForm = async (id: string, data: { name: string; description: string; recipientEmails: string[] }) => {
    const { error } = await supabase
      .from("forms")
      .update({
        name: data.name,
        description: data.description || null,
        recipient_emails: data.recipientEmails,
      })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update form");
      console.error(error);
      return;
    }

    toast.success("Form updated successfully");
    fetchForms();
  };

  const deleteForm = async (id: string) => {
    const { error } = await supabase.from("forms").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete form");
      console.error(error);
      return;
    }

    toast.success("Form deleted");
    const remainingForms = forms.filter((f) => f.id !== id);
    setForms(remainingForms);
    setSelectedFormId(remainingForms[0]?.id || null);
  };

  const deleteSubmission = async (id: string) => {
    const { error } = await supabase.from("submissions").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete submission");
      console.error(error);
      return;
    }

    toast.success("Submission deleted");
    setSubmissions(submissions.filter((s) => s.id !== id));
  };

  const testSubmission = async (formId: string) => {
    const testData = {
      name: "John Doe",
      email: "john@example.com",
      message: "This is a test submission from FormVault",
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-form?formId=${formId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(testData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to send test submission");
      }

      toast.success("Test submission sent! Check your email.");
      fetchSubmissions(formId);
    } catch (error) {
      toast.error("Failed to send test submission");
      console.error(error);
    }
  };

  const selectedForm = forms.find((f) => f.id === selectedFormId);

  return {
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
    refreshSubmissions: () => selectedFormId && fetchSubmissions(selectedFormId),
  };
}
