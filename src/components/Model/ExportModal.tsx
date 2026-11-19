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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[420px] p-6">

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

        <div className="flex justify-end gap-3 mt-8">

          <button
            onClick={onClose}
            className="px-5 py-2 rounded border"
          >
            Cancel
          </button>

          <button
            onClick={handleExport}
            disabled={loading}
            className="px-5 py-2 rounded bg-blue-600 text-white"
          >
            {loading ? "Exporting..." : "Export"}
          </button>

        </div>
      </div>
    </div>
  );
};

export default ExportModal;