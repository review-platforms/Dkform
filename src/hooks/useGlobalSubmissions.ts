import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

interface DbSubmission {
  id: string;
  form_id: string;
  data: Json;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

interface Form {
  id: string;
  name: string;
  recipient_emails: string[];
}

export interface GlobalSubmission {
  id: string;
  formId: string;
  formName: string;
  recipient: string;
  status: "success" | "pending" | "failed";
  timestamp: string;
  data: Record<string, unknown>;
}

export function useGlobalSubmissions() {
  const [submissions, setSubmissions] = useState<GlobalSubmission[]>([]);
  const [forms, setForms] = useState<Map<string, Form>>(new Map());
  const [loading, setLoading] = useState(true);

  // Fetch all forms to map IDs to names
  const fetchForms = useCallback(async () => {
    const { data, error } = await supabase
      .from("forms")
      .select("id, name, recipient_emails");

    if (error) {
      console.error("Failed to fetch forms for mapping:", error);
      return;
    }

    const formMap = new Map<string, Form>();
    (data || []).forEach((form) => {
      formMap.set(form.id, form);
    });
    setForms(formMap);
    return formMap;
  }, []);

  // Transform DB submission to GlobalSubmission
  const transformSubmission = useCallback(
    (sub: DbSubmission, formMap: Map<string, Form>): GlobalSubmission => {
      const form = formMap.get(sub.form_id);
      const data = (sub.data || {}) as Record<string, unknown>;
      const recipient =
        (data.recipient as string) ||
        (data.email as string) ||
        (data.to as string) ||
        form?.recipient_emails?.[0] ||
        "N/A";

      return {
        id: sub.id,
        formId: sub.form_id,
        formName: form?.name || "Unknown Form",
        recipient,
        status: "success",
        timestamp: sub.created_at,
        data,
      };
    },
    []
  );

  // Fetch all submissions from database
  const fetchAllSubmissions = useCallback(async () => {
    const formMap = await fetchForms();
    if (!formMap) return;

    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Failed to fetch global submissions:", error);
      setLoading(false);
      return;
    }

    const transformed = (data || []).map((sub) =>
      transformSubmission(sub, formMap)
    );
    setSubmissions(transformed);
    setLoading(false);
  }, [fetchForms, transformSubmission]);

  // Set up realtime subscription
  useEffect(() => {
    fetchAllSubmissions();

    const channel = supabase
      .channel("global-submissions")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "submissions",
        },
        async (payload) => {
          const newSub = payload.new as DbSubmission;
          
          // Fetch form info if we don't have it
          let currentForms = forms;
          if (!currentForms.has(newSub.form_id)) {
            const { data } = await supabase
              .from("forms")
              .select("id, name, recipient_emails")
              .eq("id", newSub.form_id)
              .maybeSingle();

            if (data) {
              currentForms = new Map(forms);
              currentForms.set(data.id, data);
              setForms(currentForms);
            }
          }

          const transformed = transformSubmission(newSub, currentForms);
          setSubmissions((prev) => [transformed, ...prev].slice(0, 100));
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "submissions",
        },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id;
          setSubmissions((prev) => prev.filter((s) => s.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAllSubmissions, forms, transformSubmission]);

  return {
    submissions,
    totalSubmissions: submissions.length,
    loading,
    refreshSubmissions: fetchAllSubmissions,
  };
}
