import React from "react";
import { AiBillingManager } from "./AiBillingManager";

interface AiBillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "plans" | "wallet" | "usage" | "admin";
}

export const AiBillingModal: React.FC<AiBillingModalProps> = ({
  isOpen,
  onClose,
  initialTab = "plans",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-5xl h-[88vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col">
        <AiBillingManager isModal={true} onClose={onClose} initialTab={initialTab} />
      </div>
    </div>
  );
};

export default AiBillingModal;

