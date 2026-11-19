// src/services/toast.ts
import { toast, ToastOptions } from "react-toastify";

// Track recent toast timestamps and messages to prevent duplicate/multi error toasts
const recentToasts = new Map<string, number>();
const DEDUPE_COOLDOWN_MS = 2500; // 2.5 seconds cooldown for identical messages

const isDuplicate = (message: string, toastId?: string): boolean => {
  if (!message) return true;
  const key = toastId || message;

  // If the toast is currently active in react-toastify, it's a duplicate
  if (toast.isActive(key)) {
    return true;
  }

  // If identical message was triggered within cooldown period, it's a duplicate
  const now = Date.now();
  const lastTime = recentToasts.get(key);
  if (lastTime && now - lastTime < DEDUPE_COOLDOWN_MS) {
    return true;
  }

  recentToasts.set(key, now);
  // Clean up old entries
  if (recentToasts.size > 50) {
    recentToasts.forEach((time, k) => {
      if (now - time > DEDUPE_COOLDOWN_MS * 2) {
        recentToasts.delete(k);
      }
    });
  }

  return false;
};

export const showSuccess = (message: string, options?: ToastOptions) => {
  const toastId = (options?.toastId as string) || message;
  if (isDuplicate(message, toastId)) return;

  toast.success(message, {
    toastId,
    position: "top-right",
    autoClose: 3000,
    ...options,
  });
};

export const showError = (message: string, options?: ToastOptions) => {
  if (!message) return;
  const toastId = (options?.toastId as string) || message;
  if (isDuplicate(message, toastId)) return;

  toast.error(message, {
    toastId,
    position: "top-right",
    autoClose: 3000,
    ...options,
  });
};

export const showWarning = (message: string, options?: ToastOptions) => {
  if (!message) return;
  const toastId = (options?.toastId as string) || message;
  if (isDuplicate(message, toastId)) return;

  toast.warn(message, {
    toastId,
    position: "top-right",
    autoClose: 3000,
    ...options,
  });
};

export const showInfo = (message: string, options?: ToastOptions) => {
  if (!message) return;
  const toastId = (options?.toastId as string) || message;
  if (isDuplicate(message, toastId)) return;

  toast.info(message, {
    toastId,
    position: "top-right",
    autoClose: 3000,
    ...options,
  });
};
