import { useEffect } from "react";
import { toast } from "@/hooks/use-toast";

/**
 * Global Form Interceptor Hook
 * 
 * Automatically intercepts all <form> submissions in the app and routes them
 * through the Edge Function which forwards to the PHP Mailer API.
 * 
 * Usage: Add data-form-id="YOUR_FORM_ID" to any <form> element
 * The form will automatically be submitted to the PHP Mailer API.
 */
export function useGlobalFormInterceptor() {
  useEffect(() => {
    const handleFormSubmit = async (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      
      // Check if form has a data-form-id attribute
      const formId = form.dataset.formId;
      
      // Skip forms without data-form-id (they handle their own submission)
      if (!formId) return;
      
      // Prevent default form submission
      event.preventDefault();
      
      // Get the submit button and show loading state
      const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement;
      const originalText = submitButton?.textContent || "Submit";
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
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
          toast({
            title: "Success!",
            description: "Your form has been submitted successfully.",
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
          submitButton.textContent = originalText;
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
