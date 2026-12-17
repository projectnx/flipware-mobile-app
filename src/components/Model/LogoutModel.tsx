import React, { useEffect } from "react";
import { LogOut } from "lucide-react";

interface LogoutModalProps {
  isOpen: boolean;
  onAutoLogout: () => void;
  delay?: number; // in ms, default 2000 (2 seconds)
}

const LogoutModal: React.FC<LogoutModalProps> = ({ isOpen, onAutoLogout, delay = 2000 }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onAutoLogout();
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onAutoLogout, delay]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm p-3 sm:items-center sm:p-4">
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[28px] bg-white p-6 text-center shadow-2xl animate-fadeIn dark:bg-gray-950 dark:text-white sm:rounded-3xl">
        <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
        <div className="flex justify-center mb-4">
          <LogOut className="h-12 w-12 text-red-500" />
        </div>
        <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
          Password Changed Successfully
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          For your security, you will be logged out automatically...
        </p>
      </div>
    </div>
  );
};

export default LogoutModal;
