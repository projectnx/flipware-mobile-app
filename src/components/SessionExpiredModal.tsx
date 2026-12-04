// src/components/SessionExpiredModal.tsx
import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  onSessionExpired,
  SESSION_EXPIRED_REDIRECT_MS,
} from "../services/sessionExpiry";

const TOTAL_SECONDS = Math.round(SESSION_EXPIRED_REDIRECT_MS / 1000);

const SessionExpiredModal = () => {
  const [open, setOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);

  // Show the popup when the session expires
  useEffect(() => {
    return onSessionExpired(() => {
      if (typeof window !== "undefined" && window.location.pathname === "/login") {
        return;
      }
      setSecondsLeft(TOTAL_SECONDS);
      setOpen(true);
    });
  }, []);

  // 5 second countdown, then redirect to /login
  useEffect(() => {
    if (!open) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          window.location.href = "/login";
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="w-[380px] max-w-[90vw] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="bg-red-100 text-red-600 w-14 h-14 flex items-center justify-center rounded-full">
            <AlertTriangle className="w-7 h-7" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Session Expired
        </h2>

        <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
          Your session has expired. Please log in again to continue.
        </p>

        <p className="mt-5 text-sm font-medium text-red-600">
          Redirecting to login in {secondsLeft}s...
        </p>
      </div>
    </div>
  );
};

export default SessionExpiredModal;