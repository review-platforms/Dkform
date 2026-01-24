import { useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { notifySubmissionChange, LocalSubmission } from "./useSubmissionsStore";
import { CheckCircle } from "lucide-react";
import React from "react";

const STORAGE_KEY = "formvault_submissions";

/**
 * Global Form Interceptor Hook
 * 
 * Automatically intercepts ALL <form> submissions in the app and routes them
 * through the Edge Function which forwards to the PHP Mailer API.
 * 
 * Form ID extraction priority:
 * 1. data-form-id attribute
 * 2. action URL containing /s/[FORM_ID]
 * 3. action URL containing formId= or id= query param
 * 4. name attribute matching a form name in the system
 */
export function useGlobalFormInterceptor() {
  useEffect(() => {
    const extractFormId = (form: HTMLFormElement): string | null => {
      // Priority 1: Explicit data-form-id attribute
      if (form.dataset.formId) {
        return form.dataset.formId;
      }
      
      // Priority 2: Extract from action URL path (/s/FORM_ID)
      const action = form.getAttribute("action") || "";
      const pathMatch = action.match(/\/s\/([a-f0-9-]{36})/i);
      if (pathMatch) {
        return pathMatch[1];
      }
      
      // Priority 3: Extract from action URL query params
      try {
        const url = new URL(action, window.location.origin);
        const formId = url.searchParams.get("formId") || url.searchParams.get("id");
        if (formId) {
          return formId;
        }
      } catch {
        // Invalid URL, continue to next method
      }
      
      return null;
    };

    const saveSubmissionToLocalStorage = (
      formId: string,
      formData: Record<string, string>,
      recipient: string
    ) => {
      const newSubmission: LocalSubmission = {
        id: `sub_${Math.random().toString(36).substring(2, 9)}`,
        formId: formId.substring(0, 8),
        formName: formData.formName || formData.name || "Unknown Form",
        recipient: recipient || formData.email || "N/A",
        status: "success",
        timestamp: new Date().toISOString(),
        data: formData,
      };

      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const existing: LocalSubmission[] = stored ? JSON.parse(stored) : [];
        const updated = [newSubmission, ...existing];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        notifySubmissionChange();
      } catch (error) {
        console.error("Failed to save submission to localStorage:", error);
      }
    };

    const handleFormSubmit = async (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      
      // Extract form ID using multiple methods
      const formId = extractFormId(form);
      
      // Skip forms without identifiable form ID
      if (!formId) return;
      
      // Prevent default form submission
      event.preventDefault();
      
      // Get the submit button and show loading state
      const submitButton = form.querySelector('button[type="submit"], input[type="submit"]') as HTMLButtonElement;
      const originalText = submitButton?.textContent || submitButton?.value || "Submit";
      if (submitButton) {
        submitButton.disabled = true;
        if (submitButton.tagName === "BUTTON") {
          submitButton.textContent = "Sending...";
        } else {
          (submitButton as HTMLInputElement).value = "Sending...";
        }
      }
      
      try {
        // Extract form data
        const formData = new FormData(form);
        const data: Record<string, string> = {};
        
        formData.forEach((value, key) => {
          data[key] = value.toString();
        });
        
        // Build the endpoint URL
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const endpoint = `${supabaseUrl}/functions/v1/s/${formId}`;
        
        // Send to Edge Function
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
          // Save to localStorage and notify listeners
          const recipient = data.recipient || data.email || data.to || "N/A";
          saveSubmissionToLocalStorage(formId, data, recipient);
          
          // Show success toast with premium styling
          toast({
            title: "✨ Submission Received!",
            description: "Your form has been delivered successfully and added to the live feed.",
          });
          form.reset();
        } else {
          throw new Error(result.error || "Submission failed");
        }
      } catch (error) {
        console.error("Form submission error:", error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to submit form",
          variant: "destructive",
        });
      } finally {
        // Restore button state
        if (submitButton) {
          submitButton.disabled = false;
          if (submitButton.tagName === "BUTTON") {
            submitButton.textContent = originalText;
          } else {
            (submitButton as HTMLInputElement).value = originalText;
          }
        }
      }
    };
    
    // Add global listener for form submissions
    document.addEventListener("submit", handleFormSubmit as EventListener);
    
    return () => {
      document.removeEventListener("submit", handleFormSubmit as EventListener);
    };
  }, []);
}
