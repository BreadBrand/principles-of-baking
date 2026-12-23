import { useCallback, useRef, useState } from "react";

interface ToastItem {
  // Stable React key. Keyed by position, a later toast re-renders into an
  // earlier toast's node, and the aria-live container announces it again.
  id: number;
  message: string;
  type?: "success" | "error" | "info" | "warning";
}

const MAX_TOASTS = 3;

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const addToast = useCallback((message: string, type: ToastItem["type"] = "info") => {
    const id = nextId.current++;
    setToasts((prev) => {
      const newToasts = [...prev, { id, message, type }];
      if (newToasts.length > MAX_TOASTS) {
        newToasts.shift();
      }
      return newToasts;
    });
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return {
    toasts,
    addToast,
    removeToast
  };
};
