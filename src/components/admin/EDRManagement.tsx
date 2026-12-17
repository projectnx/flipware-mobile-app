import React, { useState, useEffect } from "react";
import {
  Search,
  Eye,
  CalendarDays,
  Users,
  CheckCircle,
  User,
  Clock,
  Download,
  PlusCircle,
  Pencil,
  Trash2,
  UserCheck,
  Monitor,
  AlertTriangle,
} from "lucide-react";
import { apiService } from "../../services/api";
import TableSkeleton from "../../services/TableSkeleton";

const EDRManagement = () => {
  const [edrData, setEdrData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);

  const [formData, setFormData] = useState({
    employeeName: "",
    date: "",
    task: "",
    hoursWorked: "",
    status: "",
    remarks: "",
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Fetch Dummy Data
  useEffect(() => {
    setIsLoading(true);
    GetEDRList()
  }, []);

  const GetEDRList = async ({
    Status,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    Status?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setIsLoading(true);
    try {
      const filters: any = {};

      if (Status && Status !== "all") filters.Status = Status;
      if (Search) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getEDRs(filters);

      console.log("Team List:", response?.data);
      setEdrData(response?.data?.items);
      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching team list:", error.message || error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    GetEDRList({
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  }, [debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);

  // Modal Controls
  const handleOpenModal = (report = null) => {
    if (report) {
      setEditMode(true);
      setFormData(report);
    } else {
      setEditMode(false);
      setFormData({
        employeeName: "",
        date: "",
        task: "",
        hoursWorked: "",
        status: "",
        remarks: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleView = (report) => {
    setSelectedReport(report);
    setIsViewOpen(true);
  };

  const handleSave = () => {
    if (
      !formData.employeeName ||
      !formData.date ||
      !formData.task ||
      !formData.hoursWorked ||
      !formData.status
    ) {
      alert("Please fill all required fields!");
      return;
    }

    if (editMode) {
      setEdrData((prev) =>
        prev.map((item) =>
          item.id === formData.id ? { ...item, ...formData } : item
        )
      );
    } else {
      const newReport = {
        ...formData,
        id: edrData.length + 1,
      };
      setEdrData((prev) => [...prev, newReport]);
    }

    setIsModalOpen(false);
  };

  const handleSort = (columnKey) => {
    if (sortColumn === columnKey) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnKey);
      setSortOrder("asc");
    }
  };

  const columns = [
    { key: "incidentType", label: "Incident Type" },
    { key: "ipAddress", label: "IP Address" },
    { key: "deviceId", label: "Device" },
    { key: "endpointType", label: "Endpoint" },
    { key: "detectedAt", label: "Detected" },
  ];

 return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
    {/* ================= HEADER ================= */}
    <div className="flex flex-col gap-2 mb-4">
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <span className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex items-center justify-center">
          <Monitor className="w-5 h-5 text-blue-600 dark:text-blue-300" />
        </span>
        Endpoint Detection & Response (EDR)
      </h1>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        Monitor endpoint devices, detect threats, and manage security responses efficiently.
      </p>
    </div>

    {/* ================= STATS (APK STYLE) ================= */}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
      {/* Total */}
      <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex items-center justify-center">
            <Monitor className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Total Endpoints
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              128
            </p>
          </div>
        </div>
      </div>

      {/* Active */}
      <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-green-50 dark:bg-green-950/40 border border-green-100 dark:border-green-900 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-300" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Active Devices
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              112
            </p>
          </div>
        </div>
      </div>

      {/* Threat */}
      <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-300" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Threats Detected
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              23
            </p>
          </div>
        </div>
      </div>

      {/* Pending */}
      <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-100 dark:border-yellow-900 flex items-center justify-center">
            <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-300" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Pending Scans
            </p>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              14
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* ================= SEARCH ================= */}
    <div className="mt-4 rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search incident type, IP, device or status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl
          border border-gray-200 dark:border-gray-800
          bg-white dark:bg-gray-900 text-gray-900 dark:text-white
          focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>

    {/* ================= LIST (APK CARD UI) ================= */}
    {isLoading ? (
      <div className="mt-4">
        <TableSkeleton rows={7} columns={7} />
      </div>
    ) : (
      <div className="mt-4 space-y-3">
        {edrData?.length > 0 ? (
          edrData.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60
              bg-white dark:bg-gray-950 shadow-sm overflow-hidden"
            >
              {/* TOP */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {report.incidentType || "N/A"}
                    </p>

                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                      Device: {report.deviceId || "N/A"} • {report.endpointType || "N/A"}
                    </p>
                  </div>

                  {/* Severity Badge */}
                  <span
                    className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold border
                    ${
                      report.severity === "High"
                        ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900"
                        : report.severity === "Medium"
                        ? "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-300 dark:border-yellow-900"
                        : "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-300 dark:border-green-900"
                    }`}
                  >
                    {report.severity || "N/A"}
                  </span>
                </div>

                {/* DETAILS GRID */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3">
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      IP Address
                    </p>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {report.ipAddress || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3">
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Endpoint ID
                    </p>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {report.endpointDeviceId || report.deviceId || "N/A"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3 col-span-2">
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Detected At
                    </p>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white">
                      {report.detectedAt
                        ? new Date(report.detectedAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ACTION BAR */}
              <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 flex items-center justify-between">
                {/* Left status */}
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300 truncate">
                  Status:{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {report.status || "N/A"}
                  </span>
                </span>

                {/* Right actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleView(report)}
                    className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40
                    text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition"
                    title="View"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    className="p-2 rounded-xl bg-yellow-50 dark:bg-yellow-950/40
                    text-yellow-700 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-950/60 transition"
                    title="Assign"
                  >
                    <UserCheck className="w-4 h-4" />
                  </button>

                  <button
                    className="p-2 rounded-xl bg-green-50 dark:bg-green-950/40
                    text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-950/60 transition"
                    title="Approve"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-10 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold">No reports found</p>
            <p className="text-xs mt-1">Try adjusting search or filters.</p>
          </div>
        )}
      </div>
    )}

    {/* ================= PAGINATION (APK STYLE) ================= */}
    {!isLoading && edrData?.length > 0 && (
      <div className="mt-4 rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
            disabled={pageNumber === 1}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800
            bg-white dark:bg-gray-900 text-sm font-semibold text-gray-700 dark:text-gray-200
            hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
          >
            Prev
          </button>

          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            Page{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {pageNumber}
            </span>{" "}
            / {Math.ceil(totalCount / pageSize)}
          </div>

          <button
            onClick={() =>
              setPageNumber((prev) =>
                prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
              )
            }
            disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800
            bg-white dark:bg-gray-900 text-sm font-semibold text-gray-700 dark:text-gray-200
            hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
          >
            Next
          </button>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageNumber(1);
              setPageSize(Number(e.target.value));
            }}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800
            bg-white dark:bg-gray-900 text-sm text-gray-700 dark:text-gray-200"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
          </select>
        </div>
      </div>
    )}

    {/* ================= VIEW MODAL (APK UI) ================= */}
    {isViewOpen && selectedReport && (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-1/2 border border-gray-200/70 dark:border-gray-800/60 overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full" />
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                EDR Incident Report
              </h2>
            </div>

            <button
              onClick={() => setIsViewOpen(false)}
              className="w-9 h-9 rounded-xl border border-gray-200 dark:border-gray-800
              bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-200
              hover:bg-gray-100 dark:hover:bg-gray-800 transition flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="p-5 max-h-[75vh] overflow-y-auto space-y-4 text-sm">
            {(() => {
              const showValue = (val) =>
                val !== null && val !== undefined && val !== "" ? val : "N/A";

              return (
                <>
                  {/* Summary */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Incident Type
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {showValue(selectedReport.incidentType)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Severity
                      </p>
                      <p
                        className={`text-sm font-semibold ${
                          selectedReport.severity === "High"
                            ? "text-red-600 dark:text-red-300"
                            : selectedReport.severity === "Medium"
                            ? "text-yellow-600 dark:text-yellow-300"
                            : "text-green-600 dark:text-green-300"
                        }`}
                      >
                        {showValue(selectedReport.severity)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Status
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {showValue(selectedReport.status)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Security Status
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {showValue(selectedReport.securityStatus)}
                      </p>
                    </div>
                  </div>

                  {/* Device */}
                  <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                      Device Information
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700 dark:text-gray-300">
                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Device ID:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.deviceId)}
                        </span>
                      </p>

                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Endpoint Type:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.endpointType)}
                        </span>
                      </p>

                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          OS:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.operatingSystem)}
                        </span>
                      </p>

                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Endpoint Device ID:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.endpointDeviceId)}
                        </span>
                      </p>

                      <p className="sm:col-span-2">
                        <span className="text-gray-500 dark:text-gray-400">
                          IP Address:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.ipAddress)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* User */}
                  <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                      User Information
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700 dark:text-gray-300">
                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          User Name:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.userName)}
                        </span>
                      </p>

                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          User ID:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.userId)}
                        </span>
                      </p>

                      <p className="sm:col-span-2">
                        <span className="text-gray-500 dark:text-gray-400">
                          Assigned To:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.assignedTo)}
                        </span>
                      </p>

                      <p className="sm:col-span-2">
                        <span className="text-gray-500 dark:text-gray-400">
                          User Agent:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.userAgent)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                      Timestamps
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700 dark:text-gray-300">
                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Detected At:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {selectedReport.detectedAt
                            ? new Date(selectedReport.detectedAt).toLocaleString()
                            : "N/A"}
                        </span>
                      </p>

                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Last Scanned At:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {selectedReport.lastScannedAt
                            ? new Date(selectedReport.lastScannedAt).toLocaleString()
                            : "N/A"}
                        </span>
                      </p>

                      <p className="sm:col-span-2">
                        <span className="text-gray-500 dark:text-gray-400">
                          Resolved At:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {selectedReport.resolvedAt
                            ? new Date(selectedReport.resolvedAt).toLocaleString()
                            : "N/A"}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 shadow-sm p-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                      Incident Notes
                    </p>

                    <div className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Description:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.description)}
                        </span>
                      </p>

                      <p>
                        <span className="text-gray-500 dark:text-gray-400">
                          Resolution Note:
                        </span>{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {showValue(selectedReport.resolutionNote)}
                        </span>
                      </p>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex justify-end">
            <button
              onClick={() => setIsViewOpen(false)}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);

};

export default EDRManagement;
