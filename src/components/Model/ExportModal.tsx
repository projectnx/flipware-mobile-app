import React, { useState } from "react";

const ExportModal = ({
  open,
  loading = false,
  onClose,
  onExport,
}) => {
  const [format, setFormat] = useState("excel");

  if (!open) return null;

  const handleExport = () => {
    onExport?.(format);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white dark:bg-gray-900 rounded-t-[28px] sm:rounded-xl shadow-xl w-full sm:w-[420px] p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold">
            Export Report
          </h2>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-xl"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">

          <label className="block text-sm font-medium">
            Select Export Format
          </label>

          <div className="space-y-3">

            <label className="flex items-center gap-3 border rounded p-3 cursor-pointer">
              <input
                type="radio"
                value="excel"
                checked={format === "excel"}
                onChange={(e) => setFormat(e.target.value)}
              />
              <span>Excel (.xlsx)</span>
            </label>

            <label className="flex items-center gap-3 border rounded p-3 cursor-pointer">
              <input
                type="radio"
                value="csv"
                checked={format === "csv"}
                onChange={(e) => setFormat(e.target.value)}
              />
              <span>CSV</span>
            </label>

            <label className="flex items-center gap-3 border rounded p-3 cursor-pointer">
              <input
                type="radio"
                value="pdf"
                checked={format === "pdf"}
                onChange={(e) => setFormat(e.target.value)}
              />
              <span>PDF</span>
            </label>

          </div>

        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 mt-6 sm:mt-8">

          <button
            onClick={onClose}
            className="h-11 sm:h-auto w-full sm:w-auto px-5 py-2 rounded-xl sm:rounded border dark:border-gray-700 dark:text-gray-200 font-medium"
          >
            Cancel
          </button>

          <button
            onClick={handleExport}
            disabled={loading}
            className="h-11 sm:h-auto w-full sm:w-auto px-5 py-2 rounded-xl sm:rounded bg-blue-600 text-white font-medium"
          >
            {loading ? "Exporting..." : "Export"}
          </button>

        </div>
      </div>
    </div>
  );
};

export default ExportModal;