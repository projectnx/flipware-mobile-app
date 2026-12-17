import React from "react";
import { AiBillingManager } from "../components/ai/AiBillingManager";

export const AiBillingPage: React.FC = () => {
  return (
    <div className="min-h-[calc(100dvh-10rem)] lg:h-[calc(100vh-8.5rem)] mb-16 lg:mb-0 flex flex-col rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-y-auto shadow-sm">
      <AiBillingManager isModal={false} />
    </div>
  );
};

export default AiBillingPage;

