import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Search,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  X,
  RefreshCw,
  Copy,
  Check,
  Briefcase,
  AlertCircle,
  Filter,
  Plus
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError, showSuccess, showWarning, showInfo } from "../../services/toast";
import { exportToExcel, triggerDownload } from "../../services/exportUtils";
import TableSkeleton from "../../services/TableSkeleton";
import type { JobBulkImportBatch, JobBulkImportRowItem } from "../../types/jobBulkImport";

const STORAGE_BATCH_KEY = "job_bulk_import_batches";

const getSavedBatches = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_BATCH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((id) => typeof id === "string" && id.trim().length > 0);
    }
  } catch { }
  return [];
};

const saveBatchIdToStorage = (id: string) => {
  if (!id || typeof id !== "string") return;
  const cleanId = id.trim();
  if (!cleanId) return;
  try {
    const list = getSavedBatches();
    const updated = [cleanId, ...list.filter((x) => x !== cleanId)].slice(0, 50);
    localStorage.setItem(STORAGE_BATCH_KEY, JSON.stringify(updated));
  } catch { }
};

interface ActionTarget {
  batchId: string;
  rowNumber?: number;
  jobTitle?: string;
}

export const BulkJobImport: React.FC = () => {
  const { batchId: pathBatchId } = useParams<{ batchId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Batch Filter (empty string = "All Batches")
  const initialBatchId = (pathBatchId || searchParams.get("batchId") || "").trim();
  const [selectedBatchId, setSelectedBatchId] = useState<string>(initialBatchId);
  const [batchData, setBatchData] = useState<JobBulkImportBatch | null>(null);
  const [_batchLoading, setBatchLoading] = useState<boolean>(false);

  // Stored batch IDs for dropdown
  const [knownBatchIds, setKnownBatchIds] = useState<string[]>(() => {
    const saved = getSavedBatches();
    if (initialBatchId && !saved.includes(initialBatchId)) {
      return [initialBatchId, ...saved];
    }
    return saved;
  });

  // Dedicated Rows List State (populated via GET /api/jobs/bulk-import/rows)
  const [serverRows, setServerRows] = useState<JobBulkImportRowItem[]>([]);
  const [serverTotalCount, setServerTotalCount] = useState<number>(0);
  const [rowsLoading, setRowsLoading] = useState<boolean>(false);

  // Upload modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loadingUpload, setLoadingUpload] = useState<boolean>(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState<boolean>(false);

  // Manual Batch ID prompt modal
  const [manualBatchIdInput, setManualBatchIdInput] = useState<string>("");

  // Confirmation Modals for Row or Batch actions
  const [showApproveModal, setShowApproveModal] = useState<boolean>(false);
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false);
  const [actionTarget, setActionTarget] = useState<ActionTarget | null>(null);
  const [actionComment, setActionComment] = useState<string>("");
  const [submittingAction, setSubmittingAction] = useState<boolean>(false);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Copy batch ID state
  const [copiedBatchId, setCopiedBatchId] = useState<string | null>(null);

  // Helper to format priority
  const getPriorityLabel = (priority: any): string => {
    if (priority === null || priority === undefined) return "-";
    if (typeof priority === "string" && isNaN(Number(priority))) return priority;
    const num = Number(priority);
    switch (num) {
      case 1:
        return "Low";
      case 2:
        return "Medium";
      case 3:
        return "High";
      case 4:
        return "Critical";
      default:
        return String(priority);
    }
  };

  // Helper to format validation errors
  const formatValidationErrors = (errors: any): string => {
    if (!errors) return "";
    if (typeof errors === "string") return errors;
    if (Array.isArray(errors)) {
      return errors
        .map((e) => (typeof e === "string" ? e : e?.errorMessage || e?.message || JSON.stringify(e)))
        .join("; ");
    }
    if (typeof errors === "object") {
      return errors.errorMessage || errors.message || JSON.stringify(errors);
    }
    return String(errors);
  };

  // ================= 1. FETCH ROWS FROM GET /api/jobs/bulk-import/rows =================
  const fetchBatchRows = async (
    bId: string = selectedBatchId,
    page: number = pageNumber,
    size: number = pageSize
  ) => {
    setRowsLoading(true);
    try {
      const res = await apiService.getJobBulkImportRows({
        batchId: bId.trim() || undefined,
        pageNumber: page,
        pageSize: size
      });

      const resData = res?.data || res?.result || res || {};

      let rowsList: JobBulkImportRowItem[] = [];
      let total = 0;

      if (Array.isArray(resData)) {
        rowsList = resData;
        total = res?.totalCount ?? res?.count ?? rowsList.length;
      } else if (Array.isArray(resData.rows)) {
        rowsList = resData.rows;
        total = resData.totalCount ?? resData.totalRecords ?? resData.total ?? rowsList.length;
      } else if (Array.isArray(resData.items)) {
        rowsList = resData.items;
        total = resData.totalCount ?? resData.totalRecords ?? resData.total ?? rowsList.length;
      } else if (Array.isArray(res)) {
        rowsList = res;
        total = rowsList.length;
      }

      setServerRows(rowsList);
      setServerTotalCount(total || rowsList.length);

      // Collect any batch IDs discovered in rows to enrich the dropdown
      const newBatches: string[] = [];
      rowsList.forEach((r) => {
        const rowBatchId = r.batchId || (r as any).importBatchId;
        if (rowBatchId && typeof rowBatchId === "string" && !newBatches.includes(rowBatchId)) {
          newBatches.push(rowBatchId);
          saveBatchIdToStorage(rowBatchId);
        }
      });

      if (newBatches.length > 0) {
        setKnownBatchIds((prev) => {
          const merged = [...new Set([...prev, ...newBatches])];
          return merged;
        });
      }
    } catch (err: any) {
      console.warn("Error fetching /api/jobs/bulk-import/rows:", err);
      // Fallback: If rows API fails but batchData.rows is present, fallback
      if (batchData?.rows?.length) {
        setServerRows(batchData.rows);
        setServerTotalCount(batchData.submitted || batchData.rows.length);
      }
    } finally {
      setRowsLoading(false);
    }
  };

  // ================= 2. FETCH BATCH DETAILS (WHEN A BATCH IS SELECTED) =================
  const fetchBatchDetails = async (id: string, showToastOnSuccess: boolean = false) => {
    if (!id || id.trim().length === 0) {
      setBatchData(null);
      return;
    }
    const cleanId = id.trim();
    setBatchLoading(true);
    try {
      const res = await apiService.getJobBulkImportBatch(cleanId);
      const rawData = res?.data || res?.result || res || {};

      const rows: JobBulkImportRowItem[] = Array.isArray(rawData.rows)
        ? rawData.rows
        : Array.isArray(rawData.items)
          ? rawData.items
          : [];

      const submitted =
        rawData.submitted ??
        rawData.totalRows ??
        rawData.totalRecords ??
        rawData.totalCount ??
        rows.length;

      const valid =
        rawData.valid ??
        rawData.validRows ??
        rawData.validRecords ??
        rows.filter((r: any) => (r.status || "").toLowerCase() === "valid").length;

      const invalid =
        rawData.invalid ??
        rawData.invalidRows ??
        rawData.invalidRecords ??
        rows.filter((r: any) => (r.status || "").toLowerCase() === "invalid").length;

      const imported = rawData.imported ?? 0;
      const failed = rawData.failed ?? 0;
      const rejected = rawData.rejected ?? 0;

      // Determine batch status based on server fields
      let calculatedStatus = rawData.status || rawData.state;
      if (!calculatedStatus) {
        if (imported > 0 && (imported >= submitted || invalid === 0)) {
          calculatedStatus = "Imported";
        } else if (rejected > 0) {
          calculatedStatus = "Rejected";
        } else if (valid > 0 && invalid === 0) {
          calculatedStatus = "Ready to Import";
        } else if (valid === 0 && invalid > 0) {
          calculatedStatus = "Invalid";
        } else if (valid > 0 && invalid > 0) {
          calculatedStatus = "Partially Valid";
        } else {
          calculatedStatus = "Pending Approval";
        }
      }

      const batch: JobBulkImportBatch = {
        batchId: rawData.batchId || cleanId,
        submitted,
        valid,
        invalid,
        imported,
        failed,
        rejected,
        rows,
        createdAt: rawData.createdAt,
        fileName: rawData.fileName || "Workbook.xlsx",
        status: calculatedStatus,
        comment: rawData.comment || rawData.approvalComment || rawData.rejectionReason
      };

      setBatchData(batch);
      saveBatchIdToStorage(cleanId);

      setKnownBatchIds((prev) => {
        if (!prev.includes(cleanId)) return [cleanId, ...prev];
        return prev;
      });

      if (showToastOnSuccess) {
        showSuccess("Batch metadata loaded successfully");
      }
    } catch (err: any) {
      console.warn("Could not load batch metadata for ID:", cleanId, err);
      // Batch may have been deleted or details not available, but rows can still exist
      setBatchData(null);
    } finally {
      setBatchLoading(false);
    }
  };

  // Initial load and URL param listener
  useEffect(() => {
    const id = (pathBatchId || searchParams.get("batchId") || "").trim();
    setSelectedBatchId(id);
    if (id) {
      fetchBatchDetails(id);
      fetchBatchRows(id, 1, pageSize);
    } else {
      setBatchData(null);
      fetchBatchRows("", 1, pageSize);
    }
  }, [pathBatchId, searchParams]);

  // Handle batch dropdown selection change
  const handleBatchSelectChange = (newBatchId: string) => {
    setSelectedBatchId(newBatchId);
    setPageNumber(1);
    if (newBatchId) {
      // setSearchParams({ batchId: newBatchId });
      fetchBatchDetails(newBatchId);
      fetchBatchRows(newBatchId, 1, pageSize);
    } else {
      // setSearchParams({});
      setBatchData(null);
      fetchBatchRows("", 1, pageSize);
    }
  };

  // Download template
  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      const blob = await apiService.downloadJobBulkImportTemplate();
      await triggerDownload(blob, "Job_Bulk_Import_Template.xlsx");
      showSuccess("Template downloaded successfully!");
    } catch (err: any) {
      console.error("Download failed:", err);
      showError(err?.message || "Failed to download template");
    } finally {
      setDownloadingTemplate(false);
    }
  };

  // Upload file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const isXlsx = file.name.toLowerCase().endsWith(".xlsx") || file.name.toLowerCase().endsWith(".xls");
      if (!isXlsx) {
        showError("Please select a valid Excel (.xlsx) file.");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      showWarning("Please select an Excel file to upload.");
      return;
    }

    setLoadingUpload(true);
    try {
      const formData = new FormData();
      // Standard ASP.NET Core IFormFile parameter
      formData.append("file", selectedFile);

      const res = await apiService.uploadJobBulkImport(formData);

      if (res?.isSuccess === false || (res?.statusCode && res.statusCode >= 400)) {
        showError(res?.message || "Upload failed. Please check the Excel file format.");
        return;
      }

      showSuccess(res?.message || "File uploaded successfully!");
      setIsUploadModalOpen(false);
      setSelectedFile(null);

      const rawData = res?.data || res?.result || res || {};
      const newBatchId =
        rawData.batchId ||
        rawData.id ||
        rawData.importBatchId ||
        res?.data?.batchId ||
        (typeof rawData === "string" ? rawData : "");

      // if (newBatchId) {
      //   saveBatchIdToStorage(newBatchId);
      //   // setKnownBatchIds((prev) => [newBatchId, ...prev.filter((x) => x !== newBatchId)]);
      //   setSelectedBatchId(newBatchId);
      //   setPageNumber(1);
      //   // setSearchParams({ batchId: newBatchId });
      //   await fetchBatchDetails(newBatchId);
      //   await fetchBatchRows(newBatchId, 1, pageSize);
      // } else {
      await fetchBatchRows(selectedBatchId, 1, pageSize);
      // }
    } catch (error: any) {
      console.error("Upload error:", error);
      showError(error?.message || "Upload failed. Please try again.");
    } finally {
      setLoadingUpload(false);
    }
  };

  // Handle manual batch ID entry
  const handleAddManualBatch = () => {
    const trimmed = manualBatchIdInput.trim();
    if (!trimmed) return;
    saveBatchIdToStorage(trimmed);
    setKnownBatchIds((prev) => [trimmed, ...prev.filter((x) => x !== trimmed)]);
    setSelectedBatchId(trimmed);
    // setSearchParams({ batchId: trimmed });
    // setShowAddBatchModal(false);
    setManualBatchIdInput("");
    setPageNumber(1);
    fetchBatchDetails(trimmed, true);
    fetchBatchRows(trimmed, 1, pageSize);
  };

  // Copy batch ID
  const handleCopyBatchId = (idToCopy: string) => {
    if (!idToCopy) return;
    navigator.clipboard.writeText(idToCopy);
    setCopiedBatchId(idToCopy);
    setTimeout(() => setCopiedBatchId(null), 2000);
    showSuccess("Batch ID copied to clipboard!");
  };

  // Open Approve Confirmation
  const openApproveModal = (batchId: string, rowNumber?: number, jobTitle?: string) => {
    setActionTarget({ batchId, rowNumber, jobTitle });
    setActionComment("");
    setShowApproveModal(true);
  };

  // Open Reject Confirmation
  const openRejectModal = (batchId: string, rowNumber?: number, jobTitle?: string) => {
    setActionTarget({ batchId, rowNumber, jobTitle });
    setActionComment("");
    setShowRejectModal(true);
  };

  // Execute Approve
  const handleConfirmApprove = async () => {
    if (!actionTarget?.batchId) return;
    setSubmittingAction(true);
    try {
      const res = await apiService.approveJobBulkImport(actionTarget.batchId, actionComment.trim());
      showSuccess(res?.message || "Batch approved! Valid jobs have been imported.");
      setShowApproveModal(false);
      setActionComment("");
      if (selectedBatchId === actionTarget.batchId) {
        await fetchBatchDetails(actionTarget.batchId);
      }
      await fetchBatchRows(selectedBatchId, pageNumber, pageSize);
    } catch (err: any) {
      console.error("Approve error:", err);
      showError(err?.message || "Failed to approve import batch.");
    } finally {
      setSubmittingAction(false);
    }
  };

  // Execute Reject
  const handleConfirmReject = async () => {
    if (!actionTarget?.batchId) return;
    setSubmittingAction(true);
    try {
      const res = await apiService.rejectJobBulkImport(actionTarget.batchId, actionComment.trim());
      showWarning(res?.message || "Batch rejected. No jobs were created.");
      setShowRejectModal(false);
      setActionComment("");
      if (selectedBatchId === actionTarget.batchId) {
        await fetchBatchDetails(actionTarget.batchId);
      }
      await fetchBatchRows(selectedBatchId, pageNumber, pageSize);
    } catch (err: any) {
      console.error("Reject error:", err);
      showError(err?.message || "Failed to reject import batch.");
    } finally {
      setSubmittingAction(false);
    }
  };

  // Export errors to Excel
  const handleExportErrors = () => {
    const invalidRows = serverRows.filter(
      (r) => (r.status || "").toLowerCase() === "invalid"
    );
    if (invalidRows.length === 0) {
      showInfo("No error rows found to export.");
      return;
    }
    const reportData = invalidRows.map((r) => ({
      "Batch ID": r.batchId || selectedBatchId || "",
      "Excel Row Number": r.excelRowNumber,
      "Job Title": r.job?.title || "",
      "Job Number": r.job?.jobNumber || "",
      "Location": r.job?.location || "",
      "Validation Error": formatValidationErrors(r.validationErrors),
      "Priority": getPriorityLabel(r.job?.priority),
      "Description": r.job?.description || ""
    }));
    exportToExcel(
      reportData,
      `Job_Import_Errors_${selectedBatchId ? selectedBatchId.slice(0, 8) : "all"}`
    );
    showSuccess("Error report downloaded!");
  };

  // Filtered rows for client search & status
  const filteredRows = useMemo(() => {
    if (!serverRows) return [];
    let list = serverRows;

    if (statusFilter === "valid") {
      list = list.filter((r) => (r.status || "").toLowerCase() === "valid");
    } else if (statusFilter === "invalid") {
      list = list.filter((r) => (r.status || "").toLowerCase() === "invalid");
    } else if (statusFilter === "imported") {
      list = list.filter((r) => {
        const s = (r.status || "").toLowerCase();
        return s === "imported" || s === "approved";
      });
    } else if (statusFilter === "rejected") {
      list = list.filter((r) => (r.status || "").toLowerCase() === "rejected");
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter((r) => {
        const rowNum = String(r.excelRowNumber || "");
        const bId = (r.batchId || "").toLowerCase();
        const title = (r.job?.title || "").toLowerCase();
        const jobNum = (r.job?.jobNumber || "").toLowerCase();
        const location = (r.job?.location || "").toLowerCase();
        const desc = (r.job?.description || "").toLowerCase();
        const err = formatValidationErrors(r.validationErrors).toLowerCase();

        return (
          rowNum.includes(q) ||
          bId.includes(q) ||
          title.includes(q) ||
          jobNum.includes(q) ||
          location.includes(q) ||
          desc.includes(q) ||
          err.includes(q)
        );
      });
    }

    return list;
  }, [serverRows, statusFilter, searchTerm]);

  // Paginated rows: if server already returned paginated results, use directly; otherwise slice client-side
  const paginatedRows = useMemo(() => {
    if (serverTotalCount > 0 && serverRows.length <= pageSize) {
      return filteredRows;
    }
    const startIndex = (pageNumber - 1) * pageSize;
    return filteredRows.slice(startIndex, startIndex + pageSize);
  }, [filteredRows, pageNumber, pageSize, serverTotalCount, serverRows.length]);

  const totalDisplayCount = serverTotalCount || filteredRows.length;
  const totalPages = Math.ceil(totalDisplayCount / pageSize) || 1;

  // Batch status logic for the top banner (when a batch is selected)
  const batchStatusStr = (batchData?.status || "").toLowerCase();
  const isBatchApproved =
    (batchData?.imported || 0) > 0 ||
    batchStatusStr.includes("approv") ||
    batchStatusStr.includes("complet") ||
    batchStatusStr.includes("imported");

  const isBatchRejected =
    (batchData?.rejected || 0) > 0 ||
    batchStatusStr.includes("reject");

  const isBatchInvalidOnly =
    !isBatchApproved &&
    !isBatchRejected &&
    (batchData?.valid === 0) &&
    ((batchData?.invalid || 0) > 0);

  const canApproveBatch =
    !isBatchApproved &&
    !isBatchRejected &&
    ((batchData?.valid || 0) > 0);

  const canRejectBatch =
    !isBatchApproved &&
    !isBatchRejected;

  // Status badge component
  const renderStatusBadge = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s.includes("approv") || s.includes("complet") || s.includes("imported")) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
          <CheckCircle className="w-3 h-3 mr-1" />
          {status || "Imported"}
        </span>
      );
    }
    if (s.includes("reject")) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
          <XCircle className="w-3 h-3 mr-1" />
          Rejected
        </span>
      );
    }
    if (s.includes("invalid") || s.includes("fail") || s.includes("error")) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
          <XCircle className="w-3 h-3 mr-1" />
          Invalid
        </span>
      );
    }
    if (s.includes("valid")) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
          <CheckCircle className="w-3 h-3 mr-1" />
          Valid
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold">
        {status || "Pending"}
      </span>
    );
  };

  return (
    <div className="pb-24 lg:pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Bulk Import</h1>
          <p className="text-sm text-gray-600">
            Upload Excel template and manage bulk job imports
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadTemplate}
            disabled={downloadingTemplate}
            className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg flex items-center text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Template
          </button>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium transition-colors shadow-sm"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Jobs
          </button>
        </div>
      </div>



      {/* Main Table Card (Always rendered since GET /api/jobs/bulk-import/rows is the List API) */}
      <div className="card mt-4">
        {/* Filters Bar with Batch ID Dropdown */}
        <div className="p-4 sm:p-5 border-b border-gray-200 bg-white">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by title, job #, location, error, or batch..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPageNumber(1);
                }}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Batch ID Dropdown Filter */}
              <div className="flex items-center gap-1.5">
                {/* <Filter className="w-4 h-4 text-gray-400 hidden sm:block" /> */}
                <select
                  value={selectedBatchId}
                  onChange={(e) => handleBatchSelectChange(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white max-w-[220px] truncate"
                  title="Filter by Batch ID"
                >
                  <option value="">All Batches</option>
                  {knownBatchIds.map((bId) => {
                    const shortId = bId.length > 14 ? `${bId.slice(0, 8)}...${bId.slice(-4)}` : bId;
                    return (
                      <option key={bId} value={bId}>
                        {bId}
                      </option>
                    );
                  })}
                </select>

                {/* <button
                  onClick={() => setShowAddBatchModal(true)}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 transition"
                  title="Add / Enter custom Batch ID"
                >
                  <Plus className="w-4 h-4" />
                </button> */}
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPageNumber(1);
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white min-w-[130px]"
              >
                <option value="all">All Status</option>
                <option value="valid">Valid Only</option>
                <option value="invalid">Invalid / Errors</option>
                <option value="imported">Imported / Approved</option>
                <option value="rejected">Rejected</option>
              </select>

              {/* Refresh button */}
              <button
                onClick={() => {
                  fetchBatchRows(selectedBatchId, pageNumber, pageSize);
                  if (selectedBatchId) fetchBatchDetails(selectedBatchId);
                }}
                disabled={rowsLoading}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 transition"
                title="Refresh rows"
              >
                <RefreshCw className={`w-4 h-4 ${rowsLoading ? "animate-spin text-blue-600" : ""}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="table-container">
          {rowsLoading ? (
            <div className="p-6">
              <TableSkeleton rows={pageSize > 10 ? 8 : pageSize} columns={9} />
            </div>
          ) : paginatedRows.length > 0 ? (
            <>
              <div className="block md:hidden divide-y divide-gray-200">
                {paginatedRows.map((row, idx) => {
                  const s = (row.status || "").toLowerCase();
                  const isRowValid = s === "valid";
                  const isRowInvalid = s === "invalid" || s === "failed" || s === "error" || Boolean(row.validationErrors);
                  const isRowImported = s === "imported" || s === "approved";
                  const isRowRejected = s === "rejected";
                  const errorMessage = formatValidationErrors(row.validationErrors);
                  const effectiveBatchId = row.batchId || selectedBatchId || "";
                  const shortBatchId = effectiveBatchId ? `${effectiveBatchId.slice(0, 8)}...` : "-";

                  return (
                    <div key={row.id || `${row.batchId}-${row.excelRowNumber}-${idx}`} className="p-4 space-y-2.5 bg-white">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 truncate">
                            {row.job?.title || "-"}
                          </div>
                          <div className="text-xs font-mono text-gray-500">
                            {row.job?.jobNumber || "-"} • Batch {shortBatchId}
                          </div>
                        </div>
                        <div className="shrink-0">{renderStatusBadge(row.status)}</div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                        <span className="truncate max-w-[65%]">{row.job?.location || "-"}</span>
                        <span className="font-medium">{getPriorityLabel(row.job?.priority)}</span>
                      </div>
                      {errorMessage ? (
                        <div className="flex items-start gap-1.5 text-red-700 bg-red-50 p-2 rounded border border-red-200 text-xs">
                          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                          <span>{errorMessage}</span>
                        </div>
                      ) : isRowValid ? (
                        <span className="text-green-600 text-xs flex items-center font-medium">
                          <Check className="w-3.5 h-3.5 mr-1" /> Valid for import
                        </span>
                      ) : null}
                      {!isRowImported && !isRowRejected && (
                        <div className="flex items-center gap-2 pt-1">
                          {!isRowInvalid && (
                            <button
                              onClick={() => openApproveModal(effectiveBatchId, row.excelRowNumber, row.job?.title)}
                              disabled={!effectiveBatchId}
                              className="px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium inline-flex items-center gap-1"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => openRejectModal(effectiveBatchId, row.excelRowNumber, row.job?.title)}
                            disabled={!effectiveBatchId}
                            className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-medium inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>

                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Batch ID
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Job Title
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Job Number
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Validation Errors / Message
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedRows.map((row, idx) => {
                  const s = (row.status || "").toLowerCase();
                  const isRowValid = s === "valid";
                  const isRowInvalid = s === "invalid" || s === "failed" || s === "error" || Boolean(row.validationErrors);
                  const isRowImported = s === "imported" || s === "approved";
                  const isRowRejected = s === "rejected";

                  const errorMessage = formatValidationErrors(row.validationErrors);
                  const effectiveBatchId = row.batchId || selectedBatchId || "";
                  const shortBatchId = effectiveBatchId
                    ? `${effectiveBatchId.slice(0, 8)}...`
                    : "-";

                  return (
                    <tr key={row.id || `${row.batchId}-${row.excelRowNumber}-${idx}`} className="hover:bg-gray-50">
                      {/* Excel Row Number */}


                      {/* Batch ID */}
                      <td className="px-5 py-4 whitespace-nowrap text-xs font-mono text-gray-600">
                        {effectiveBatchId ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleBatchSelectChange(effectiveBatchId)}
                              className="hover:underline text-blue-600 font-medium"
                              title={`Filter by Batch: ${effectiveBatchId}`}
                            >
                              {shortBatchId}
                            </button>
                            <button
                              onClick={() => handleCopyBatchId(effectiveBatchId)}
                              className="text-gray-400 hover:text-gray-600 p-0.5"
                              title="Copy Batch ID"
                            >
                              {copiedBatchId === effectiveBatchId ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4 whitespace-nowrap text-sm">
                        {renderStatusBadge(row.status)}
                      </td>

                      {/* Job Title */}
                      <td className="px-5 py-4 text-sm font-medium text-gray-900 max-w-xs">
                        <div className="truncate" title={row.job?.title || ""}>
                          {row.job?.title || "-"}
                        </div>
                        {row.job?.description && (
                          <div
                            className="text-xs text-gray-400 truncate max-w-xs"
                            title={row.job?.description}
                          >
                            {row.job?.description}
                          </div>
                        )}
                      </td>

                      {/* Job Number */}
                      <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                        {row.job?.jobNumber || "-"}
                      </td>

                      {/* Validation Errors / Message */}
                      <td className="px-5 py-4 text-sm max-w-sm">
                        {errorMessage ? (
                          <div className="flex items-start gap-1.5 text-red-700 bg-red-50 p-2 rounded border border-red-200 text-xs">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                            <span>{errorMessage}</span>
                          </div>
                        ) : isRowValid ? (
                          <span className="text-green-600 text-xs flex items-center font-medium">
                            <Check className="w-3.5 h-3.5 mr-1" /> Valid for import
                          </span>
                        ) : isRowImported ? (
                          <span className="text-blue-600 text-xs font-medium">
                            Imported into Job list
                          </span>
                        ) : isRowRejected ? (
                          <span className="text-red-500 text-xs">Batch Rejected</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>

                      {/* Priority */}
                      <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">
                        {getPriorityLabel(row.job?.priority)}
                      </td>

                      {/* Location */}
                      <td
                        className="px-5 py-4 text-sm text-gray-500 max-w-xs truncate"
                        title={row.job?.location || ""}
                      >
                        {row.job?.location || "-"}
                      </td>

                      {/* Action Column: Status-wise icon management */}
                      <td className="px-5 py-4 whitespace-nowrap text-center text-sm">
                        {/* 1. Approved or Imported: Do NOT show any action icon */}
                        {isRowImported ? (
                          <span className="text-gray-400 text-xs font-medium">-</span>
                        ) : isRowRejected ? (
                          /* 2. Rejected: Do NOT show any action icon */
                          <span className="text-gray-400 text-xs font-medium">-</span>
                        ) : isRowInvalid ? (
                          /* 3. Error Case (Invalid): Show ONLY Reject icon (No approve icon) */
                          <div className="flex items-center justify-center">
                            <button
                              onClick={() =>
                                openRejectModal(effectiveBatchId, row.excelRowNumber, row.job?.title)
                              }
                              disabled={!effectiveBatchId}
                              className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                              title="Reject Batch"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          /* 4. Valid or Pending: Show BOTH Approve icon and Reject icon */
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() =>
                                openApproveModal(effectiveBatchId, row.excelRowNumber, row.job?.title)
                              }
                              disabled={!effectiveBatchId}
                              className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-md transition-colors"
                              title="Approve & Import Batch"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                openRejectModal(effectiveBatchId, row.excelRowNumber, row.job?.title)
                              }
                              disabled={!effectiveBatchId}
                              className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                              title="Reject Batch"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-gray-500">
              <FileSpreadsheet className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-base font-semibold text-gray-700">No Job Import Rows Found</p>
              <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
                {selectedBatchId
                  ? `No rows found for Batch ID: ${selectedBatchId}. You can clear the batch filter or upload a new Excel file.`
                  : "No job rows uploaded yet. Click 'Upload Jobs' to start importing jobs via Excel."}
              </p>
              <div className="mt-4 flex items-center justify-center gap-3">
                {selectedBatchId && (
                  <button
                    onClick={() => handleBatchSelectChange("")}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    View All Batches
                  </button>
                )}
                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
                >
                  Upload Jobs
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Standard Pagination */}
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <p className="text-sm text-gray-700">
              Showing{" "}
              <span className="font-medium">
                {totalDisplayCount > 0 ? (pageNumber - 1) * pageSize + 1 : 0}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(pageNumber * pageSize, totalDisplayCount)}
              </span>{" "}
              of <span className="font-medium">{totalDisplayCount}</span> results
            </p>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const prev = Math.max(1, pageNumber - 1);
                    setPageNumber(prev);
                    fetchBatchRows(selectedBatchId, prev, pageSize);
                  }}
                  disabled={pageNumber === 1 || rowsLoading}
                  className="inline-flex items-center px-3 py-1.5 rounded-md border text-sm font-medium border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Prev
                </button>

                <span className="text-sm text-gray-600 px-2 font-medium">
                  Page {pageNumber} of {totalPages}
                </span>

                <button
                  onClick={() => {
                    const next = Math.min(totalPages, pageNumber + 1);
                    setPageNumber(next);
                    fetchBatchRows(selectedBatchId, next, pageSize);
                  }}
                  disabled={pageNumber >= totalPages || rowsLoading}
                  className="inline-flex items-center px-3 py-1.5 rounded-md border text-sm font-medium border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>

              <select
                value={pageSize}
                onChange={(e) => {
                  const newSize = Number(e.target.value);
                  setPageSize(newSize);
                  setPageNumber(1);
                  fetchBatchRows(selectedBatchId, 1, newSize);
                }}
                className="px-2.5 py-1.5 border border-gray-300 rounded-md text-sm bg-white"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ================= UPLOAD MODAL ================= */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-5">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                Upload Job Excel File
              </h2>
              <button
                onClick={() => {
                  setIsUploadModalOpen(false);
                  setSelectedFile(null);
                }}
                className="text-gray-500 hover:text-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>




            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Upload Completed Excel File
              </label>

              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-500 transition cursor-pointer bg-gray-50">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                  id="job-file-upload"
                />
                <label htmlFor="job-file-upload" className="cursor-pointer flex flex-col items-center">
                  <Upload className="w-8 h-8 text-blue-600 mb-2" />
                  <span className="text-sm text-gray-700 font-medium">
                    Click to browse or drag and drop your file here
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    Supported format: .xlsx
                  </span>
                </label>
              </div>

              {selectedFile && (
                <div className="flex items-center justify-between mt-3 bg-gray-100 border border-gray-200 rounded-md px-3 py-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700 truncate">
                    <FileSpreadsheet className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span className="truncate">
                      Selected: <span className="font-medium">{selectedFile.name}</span>
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="text-gray-500 hover:text-red-600 transition p-1 rounded-md hover:bg-red-50"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6 border-t border-gray-200 pt-4">
              <button
                onClick={() => {
                  setIsUploadModalOpen(false);
                  setSelectedFile(null);
                }}
                className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={loadingUpload || !selectedFile}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-medium shadow-sm transition text-white ${loadingUpload || !selectedFile
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
                  }`}
              >
                {loadingUpload ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                    Uploading...
                  </>
                ) : (
                  "Upload & Validate"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MANUAL BATCH ID INPUT MODAL ================= */}
      {/* {showAddBatchModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Filter by Batch ID</h3>
              <button
                onClick={() => setShowAddBatchModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-3">
              Enter or paste a Batch UUID to load and inspect its rows:
            </p>

            <input
              type="text"
              placeholder="e.g. 7f84eaf7-10b7-44ae-b0e7-46ec8f70036b"
              value={manualBatchIdInput}
              onChange={(e) => setManualBatchIdInput(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4"
            />

            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setShowAddBatchModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddManualBatch}
                disabled={!manualBatchIdInput.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )} */}

      {/* ================= APPROVE CONFIRMATION MODAL ================= */}
      {showApproveModal && actionTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Confirm Job Import</h3>
            </div>

            <div className="text-sm text-gray-600 mb-4 space-y-2">
              <p>Are you sure you want to approve this import batch?</p>
              <div className="p-2.5 bg-gray-50 rounded-lg text-xs font-mono text-gray-700">
                <div>
                  <strong>Batch ID:</strong> {actionTarget.batchId}
                </div>
                {actionTarget.rowNumber && (
                  <div className="mt-1">
                    <strong>Triggered from:</strong> Row #{actionTarget.rowNumber}{" "}
                    {actionTarget.jobTitle ? `(${actionTarget.jobTitle})` : ""}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Approval Comment (Optional)
              </label>
              <textarea
                rows={3}
                value={actionComment}
                onChange={(e) => setActionComment(e.target.value)}
                placeholder="e.g. Approved following supervisor review"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
              <button
                onClick={() => setShowApproveModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmApprove}
                disabled={submittingAction}
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition flex items-center shadow-sm disabled:opacity-50"
              >
                {submittingAction ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                    Approving...
                  </>
                ) : (
                  "Confirm Approve"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= REJECT CONFIRMATION MODAL ================= */}
      {showRejectModal && actionTarget && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                <XCircle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Reject Import Batch</h3>
            </div>

            <div className="text-sm text-gray-600 mb-4 space-y-2">
              <p>Are you sure you want to reject this batch? No jobs will be created.</p>
              <div className="p-2.5 bg-gray-50 rounded-lg text-xs font-mono text-gray-700">
                <div>
                  <strong>Batch ID:</strong> {actionTarget.batchId}
                </div>
                {actionTarget.rowNumber && (
                  <div className="mt-1">
                    <strong>Triggered from:</strong> Row #{actionTarget.rowNumber}{" "}
                    {actionTarget.jobTitle ? `(${actionTarget.jobTitle})` : ""}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Rejection Reason / Comment (Optional)
              </label>
              <textarea
                rows={3}
                value={actionComment}
                onChange={(e) => setActionComment(e.target.value)}
                placeholder="e.g. Validation errors in vendor mapping, please re-upload."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={submittingAction}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition flex items-center shadow-sm disabled:opacity-50"
              >
                {submittingAction ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                    Rejecting...
                  </>
                ) : (
                  "Confirm Reject"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkJobImport;
