import { useState, useEffect, useCallback } from "react";

export interface LocalSubmission {
  id: string;
  formId: string;
  formName: string;
  recipient: string;
  status: "success" | "pending" | "failed";
  timestamp: string;
  data: Record<string, string>;
}

const STORAGE_KEY = "formvault_submissions";

// Create a simple event emitter for cross-component updates
const listeners = new Set<() => void>();

export function notifySubmissionChange() {
  listeners.forEach((listener) => listener());
}

export function useSubmissionsStore() {
  const [submissions, setSubmissions] = useState<LocalSubmission[]>([]);

  const loadSubmissions = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as LocalSubmission[];
        setSubmissions(parsed);
      }
    } catch (error) {
      console.error("Failed to load submissions from localStorage:", error);
    }
  }, []);

  // Load on mount
  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  // Listen for changes from other components
  useEffect(() => {
    const handleUpdate = () => loadSubmissions();
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, [loadSubmissions]);

  const addSubmission = useCallback((submission: Omit<LocalSubmission, "id" | "timestamp">) => {
    const newSubmission: LocalSubmission = {
      ...submission,
      id: `sub_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date().toISOString(),
    };

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const existing: LocalSubmission[] = stored ? JSON.parse(stored) : [];
      const updated = [newSubmission, ...existing];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSubmissions(updated);
      notifySubmissionChange();
    } catch (error) {
      console.error("Failed to save submission to localStorage:", error);
    }

    return newSubmission;
  }, []);

  const clearSubmissions = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSubmissions([]);
    notifySubmissionChange();
  }, []);

  return {
    submissions,
    totalSubmissions: submissions.length,
    addSubmission,
    clearSubmissions,
    refreshSubmissions: loadSubmissions,
  };
}
