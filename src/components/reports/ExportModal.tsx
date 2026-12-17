import { useState } from "react";
import { Download, FileText, FileSpreadsheet, Table2, Loader2, X } from "lucide-react";
import { exportToCsv, exportToExcel, exportToPdf } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";

type ReportType = { id: number; name: string };

type Props = {
  open: boolean;
  onClose: () => void;
  reportTypes: ReportType[];
  rows: Record<string, unknown>[];
  defaultTitle: string;
};

const ExportModal = ({ open, onClose, reportTypes, rows, defaultTitle }: Props) => {
  const [reportType, setReportType] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [exportType, setExportType] = useState<"pdf" | "excel" | "csv">("pdf");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleExport = async (format: "pdf" | "excel" | "csv") => {
    if (!reportType) {
      showError("Please select a Report Type.");
      return;
    }
    if (!rows.length) {
      showError("No data available to export.");
      return;
    }
    setLoading(true);
    const fileName = title || defaultTitle || "Project Report";
    try {
      if (format === "excel") await exportToExcel(rows, fileName);
      else if (format === "pdf") await exportToPdf(rows, fileName, title || defaultTitle);
      else await exportToCsv(rows, fileName);
      showSuccess(`${format.toUpperCase()} export downloaded.`);
      setReportType("");
      setTitle("");
      setFromDate("");
      setToDate("");
      onClose();
    } catch (e) {
      console.error("Export Error:", e);
      showError("Failed to export report.");
    } finally {
      setLoading(false);
    }
  };

  return (
   <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
  <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-gray-200 bg-white dark:bg-slate-900 dark:border-slate-700 shadow-2xl p-5 sm:p-6 space-y-6">

    {/* Header */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Download className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">
          Export Report
        </h2>
      </div>

      <button
        onClick={onClose}
        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition"
      >
        <X className="w-5 h-5" />
      </button>
    </div>

    {/* Report Type & Title */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">
          Report Type
        </label>

        <select
          className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          value={reportType}
          onChange={(e) =>
            setReportType(e.target.value ? Number(e.target.value) : "")
          }
        >
          <option value="">Select Report Type</option>
          {reportTypes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">
          Title
        </label>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={defaultTitle}
          className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>
    </div>

    {/* Dates */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">
          From Date
        </label>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-1">
          To Date
        </label>

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>
    </div>

    {/* Export Type */}
    <div>
      <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-3">
        Export As
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">

        {/* PDF */}
        <button
          onClick={() => setExportType("pdf")}
          className={`rounded-xl border p-4 transition ${
            exportType === "pdf"
              ? "border-red-500 bg-red-50 dark:bg-red-500/10 dark:border-red-400"
              : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 hover:border-red-400"
          }`}
        >
          <FileText className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-2 text-sm font-medium text-gray-700 dark:text-slate-200">
            PDF
          </p>
        </button>

        {/* Excel */}
        <button
          onClick={() => setExportType("excel")}
          className={`rounded-xl border p-4 transition ${
            exportType === "excel"
              ? "border-green-500 bg-green-50 dark:bg-green-500/10 dark:border-green-400"
              : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 hover:border-green-400"
          }`}
        >
          <FileSpreadsheet className="mx-auto h-8 w-8 text-green-500" />
          <p className="mt-2 text-sm font-medium text-gray-700 dark:text-slate-200">
            Excel
          </p>
        </button>

        {/* CSV */}
        <button
          onClick={() => setExportType("csv")}
          className={`rounded-xl border p-4 transition ${
            exportType === "csv"
              ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10 dark:border-blue-400"
              : "border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 hover:border-blue-400"
          }`}
        >
          <Table2 className="mx-auto h-8 w-8 text-blue-500" />
          <p className="mt-2 text-sm font-medium text-gray-700 dark:text-slate-200">
            CSV
          </p>
        </button>

      </div>
    </div>

    {/* Footer */}
    <div className="flex justify-end gap-3 pt-2">

      <button
        onClick={onClose}
        className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 text-sm font-medium transition"
      >
        Cancel
      </button>

      <button
        onClick={() => handleExport(exportType)}
        disabled={loading}
        className={`flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium text-white transition ${
          loading
            ? "bg-blue-400 dark:bg-blue-500/50 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}

        {loading ? "Exporting..." : "Export"}
      </button>

    </div>
  </div>
</div>
  );
};

export default ExportModal;
