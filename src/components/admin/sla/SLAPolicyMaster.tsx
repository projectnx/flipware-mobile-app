import React, { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Loader2,
  RefreshCw,
  GitBranch,
  X,
} from "lucide-react";
import { apiService } from "../../../services/api";
import { showError, showSuccess } from "../../../services/toast";
import { SLAPolicy, CreateSLAPolicyDto, UpdateSLAPolicyDto, SLABusinessCalendar, extractItems, extractTotalCount } from "../../../types/sla";
import TableSkeleton from "../../../services/TableSkeleton";

interface SLAPolicyMasterProps {
  onManageEscalation?: (policy: SLAPolicy) => void;
  onRefreshStats?: () => void;
}

export const formatMinutesToReadable = (minutes: number | null | undefined): string => {
  if (minutes === null || minutes === undefined || isNaN(minutes) || minutes < 0) return "-";
  if (minutes === 0) return "0 mins";
  const days = Math.floor(minutes / (24 * 60));
  const remainingMinutes = minutes % (24 * 60);
  const hours = Math.floor(remainingMinutes / 60);
  const mins = remainingMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (mins > 0) parts.push(`${mins}m`);
  return parts.join(" ") || `${minutes}m`;
};

const SLAPolicyMaster: React.FC<SLAPolicyMasterProps> = ({ onManageEscalation, onRefreshStats }) => {
  const [policies, setPolicies] = useState<SLAPolicy[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [businessHoursFilter, setBusinessHoursFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Calendars list
  const [calendars, setCalendars] = useState<SLABusinessCalendar[]>([]);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedPolicy, setSelectedPolicy] = useState<SLAPolicy | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [policyToDelete, setPolicyToDelete] = useState<SLAPolicy | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Status toggle loading
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Form Data
  const initialFormData = {
    code: "",
    name: "",
    description: "",
    responseTimeMinutes: 60,
    resolutionTimeMinutes: 240,
    priority: 1, // 1: Low, 2: Medium, 3: High, 4: Critical
    isBusinessHoursOnly: false,
    slaBusinessCalendarId: "" as string | number,
    isActive: true,
  };
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPageNumber(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch Policies
  const fetchPolicies = async () => {
    setLoading(true);
    try {
      let items: SLAPolicy[] = [];
      let count = 0;

      if (priorityFilter !== "all") {
        const res = await apiService.getSLAPoliciesByPriority(Number(priorityFilter));
        items = extractItems<SLAPolicy>(res);
        count = items.length;
      } else {
        const filters: Record<string, any> = {
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
        };

        if (debouncedSearch.trim()) {
          filters.Search = debouncedSearch.trim();
          filters.SearchText = debouncedSearch.trim();
        }

        if (statusFilter !== "all") {
          filters.IsActive = statusFilter === "active";
        }

        if (businessHoursFilter !== "all") {
          filters.IsBusinessHoursOnly = businessHoursFilter === "yes";
        }

        const res = await apiService.getSLAPolicies(filters);
        items = extractItems<SLAPolicy>(res);
        count = extractTotalCount(res, items.length);
      }

      setPolicies(items);
      setTotalCount(count);
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      console.error("Error fetching SLA policies:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Business Calendars for dropdown
  const fetchCalendars = async () => {
    try {
      const res = await apiService.getActiveSLABusinessCalendars();
      const list = extractItems<SLABusinessCalendar>(res);
      setCalendars(list);
    } catch (err) {
      console.warn("Could not load active SLA business calendars:", err);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, [pageNumber, pageSize, sortColumn, sortOrder, debouncedSearch, statusFilter, businessHoursFilter, priorityFilter]);

  useEffect(() => {
    fetchCalendars();
  }, []);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setModalType("add");
    setSelectedPolicy(null);
    setFormData(initialFormData);
    setErrors({});
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (policy: SLAPolicy) => {
    setModalType("edit");
    setSelectedPolicy(policy);
    setFormData({
      code: policy.code || "",
      name: policy.name || "",
      description: policy.description || "",
      responseTimeMinutes: policy.responseTimeMinutes ?? 60,
      resolutionTimeMinutes: policy.resolutionTimeMinutes ?? 240,
      priority: policy.priority || 1,
      isBusinessHoursOnly: !!policy.isBusinessHoursOnly,
      slaBusinessCalendarId: policy.slaBusinessCalendarId || "",
      isActive: policy.isActive ?? true,
    });
    setErrors({});
    setModalOpen(true);
  };

  // Open View Modal
  const handleOpenView = (policy: SLAPolicy) => {
    setModalType("view");
    setSelectedPolicy(policy);
    setFormData({
      code: policy.code || "",
      name: policy.name || "",
      description: policy.description || "",
      responseTimeMinutes: policy.responseTimeMinutes ?? 0,
      resolutionTimeMinutes: policy.resolutionTimeMinutes ?? 0,
      priority: policy.priority || 1,
      isBusinessHoursOnly: !!policy.isBusinessHoursOnly,
      slaBusinessCalendarId: policy.slaBusinessCalendarId || "",
      isActive: policy.isActive ?? true,
    });
    setModalOpen(true);
  };

  // Validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (modalType === "add" && !formData.code?.trim()) {
      newErrors.code = "Policy code is required";
    }
    if (!formData.name?.trim()) {
      newErrors.name = "Policy name is required";
    }
    if (Number(formData.responseTimeMinutes) < 0) {
      newErrors.responseTimeMinutes = "Response time cannot be negative";
    }
    if (Number(formData.resolutionTimeMinutes) < 0) {
      newErrors.resolutionTimeMinutes = "Resolution time cannot be negative";
    }
    if (Number(formData.responseTimeMinutes) > Number(formData.resolutionTimeMinutes)) {
      newErrors.responseTimeMinutes = "Response time should not exceed resolution time";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Add / Edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (modalType === "add") {
        const payload: CreateSLAPolicyDto = {
          code: formData.code.trim().toUpperCase(),
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          responseTimeMinutes: Number(formData.responseTimeMinutes) || 0,
          resolutionTimeMinutes: Number(formData.resolutionTimeMinutes) || 0,
          priority: Number(formData.priority) || 1,
          isBusinessHoursOnly: Boolean(formData.isBusinessHoursOnly),
          slaBusinessCalendarId: formData.slaBusinessCalendarId ? Number(formData.slaBusinessCalendarId) : null,
        };

        await apiService.createSLAPolicy(payload);
        showSuccess("SLA Policy created successfully");
      } else if (modalType === "edit" && selectedPolicy) {
        const payload: UpdateSLAPolicyDto = {
          id: selectedPolicy.id,
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          responseTimeMinutes: Number(formData.responseTimeMinutes) || 0,
          resolutionTimeMinutes: Number(formData.resolutionTimeMinutes) || 0,
          priority: Number(formData.priority) || 1,
          isBusinessHoursOnly: Boolean(formData.isBusinessHoursOnly),
          isActive: Boolean(formData.isActive),
          slaBusinessCalendarId: formData.slaBusinessCalendarId ? Number(formData.slaBusinessCalendarId) : null,
        };

        await apiService.updateSLAPolicy(selectedPolicy.id, payload);
        showSuccess("SLA Policy updated successfully");
      }

      setModalOpen(false);
      fetchPolicies();
    } catch (err: any) {
      console.error("Error saving SLA policy:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Status Toggle
  const handleToggleStatus = async (policy: SLAPolicy) => {
    setTogglingId(policy.id);
    try {
      const nextStatus = !policy.isActive;
      await apiService.updateSLAPolicyStatus(policy.id, nextStatus);
      showSuccess(`Policy ${nextStatus ? "activated" : "deactivated"} successfully`);
      setPolicies((prev) =>
        prev.map((item) => (item.id === policy.id ? { ...item, isActive: nextStatus } : item))
      );
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      console.error("Failed to toggle status:", err);
    } finally {
      setTogglingId(null);
    }
  };

  // Delete Policy
  const handleDeleteConfirm = async () => {
    if (!policyToDelete) return;
    setDeleting(true);
    try {
      await apiService.deleteSLAPolicy(policyToDelete.id);
      showSuccess("SLA Policy deleted successfully");
      setDeleteModalOpen(false);
      setPolicyToDelete(null);
      fetchPolicies();
    } catch (err: any) {
      console.error("Failed to delete policy:", err);
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  return (
    <div className="space-y-4">
      {/* Top Action & Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Left: Search & Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by code or policy name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPageNumber(1);
            }}
            className="w-full sm:w-auto max-w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          {/* Business Hours Filter */}
          <select
            value={businessHoursFilter}
            onChange={(e) => {
              setBusinessHoursFilter(e.target.value);
              setPageNumber(1);
            }}
            className="w-full sm:w-auto max-w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Schedules</option>
            <option value="yes">Business Hours Only</option>
            <option value="no">24x7 Schedule</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPageNumber(1);
            }}
            className="w-full sm:w-auto max-w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            <option value="all">All Priorities</option>
            <option value="1">Low Priority</option>
            <option value="2">Medium Priority</option>
            <option value="3">High Priority</option>
            <option value="4">Critical Priority</option>
          </select>

          <button
            onClick={() => fetchPolicies()}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition border border-gray-300 dark:border-gray-600"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Right: Add Policy Button */}
        <div>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition"
          >
            <Plus className="w-4 h-4" />
            Add SLA Policy
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-6">
            <TableSkeleton />
          </div>
        ) : policies.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No SLA Policies Found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md mx-auto">
              {searchTerm || statusFilter !== "all" || businessHoursFilter !== "all"
                ? "No SLA policies match your filters. Try clearing some search criteria."
                : "Get started by creating your first SLA Policy to define response and resolution time targets."}
            </p>
            <button
              onClick={handleOpenAdd}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow"
            >
              <Plus className="w-4 h-4" />
              Create First Policy
            </button>
          </div>
        ) : (
          <>
            <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
              {policies.map((policy) => (
                <div key={policy.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {policy.code}
                      </span>
                      <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {policy.name}
                      </div>
                      {policy.description && (
                        <div className="text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">
                          {policy.description}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleToggleStatus(policy)}
                      disabled={togglingId === policy.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        policy.isActive
                          ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {policy.isActive ? "Active" : "Inactive"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      Resp: {formatMinutesToReadable(policy.responseTimeMinutes)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      Res: {formatMinutesToReadable(policy.resolutionTimeMinutes)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                      {policy.isBusinessHoursOnly ? "Business Hours" : "24x7"}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      onClick={() => onManageEscalation && onManageEscalation(policy)}
                      className="p-1.5 text-indigo-600 bg-indigo-50 rounded-lg"
                      title="Manage Escalation Rules"
                    >
                      <GitBranch className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenView(policy)}
                      className="p-1.5 text-gray-600 bg-gray-100 rounded-lg"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(policy)}
                      className="p-1.5 text-blue-600 bg-blue-50 rounded-lg"
                      title="Edit Policy"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setPolicyToDelete(policy);
                        setDeleteModalOpen(true);
                      }}
                      className="p-1.5 text-red-600 bg-red-50 rounded-lg"
                      title="Delete Policy"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                  <th
                    onClick={() => handleSort("code")}
                    className="py-3.5 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <div className="flex items-center gap-1">
                      <span>Code</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("name")}
                    className="py-3.5 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <div className="flex items-center gap-1">
                      <span>Policy Name</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("responseTimeMinutes")}
                    className="py-3.5 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <div className="flex items-center gap-1">
                      <span>Response Target</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("resolutionTimeMinutes")}
                    className="py-3.5 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <div className="flex items-center gap-1">
                      <span>Resolution Target</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4">Job Priority</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th
                    onClick={() => handleSort("isActive")}
                    className="py-3.5 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 text-center"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                {policies.map((policy) => (
                  <tr
                    key={policy.id}
                    className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    {/* Code */}
                    <td className="py-3.5 px-4 font-mono font-medium text-blue-600 dark:text-blue-400">
                      {policy.code}
                    </td>

                    {/* Name & Description */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {policy.name}
                      </div>
                      {policy.description && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                          {policy.description}
                        </div>
                      )}
                    </td>

                    {/* Response Target */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <Clock className="w-3 h-3" />
                        {formatMinutesToReadable(policy.responseTimeMinutes)}
                      </div>
                    </td>

                    {/* Resolution Target */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        <Clock className="w-3 h-3" />
                        {formatMinutesToReadable(policy.resolutionTimeMinutes)}
                      </div>
                    </td>

                    {/* Job Priority */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          policy.priority === 4
                            ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300"
                            : policy.priority === 3
                            ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300"
                            : policy.priority === 2
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300"
                        }`}
                      >
                        {policy.priority === 4
                          ? "Critical"
                          : policy.priority === 3
                          ? "High"
                          : policy.priority === 2
                          ? "Medium"
                          : "Low"}
                      </span>
                    </td>

                    {/* Schedule */}
                    <td className="py-3.5 px-4">
                      {policy.isBusinessHoursOnly ? (
                        <div className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Business Hours</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span>24x7 Schedule</span>
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleToggleStatus(policy)}
                        disabled={togglingId === policy.id}
                        title={`Click to ${policy.isActive ? "deactivate" : "activate"}`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                          policy.isActive
                            ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 hover:bg-green-200"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200"
                        }`}
                      >
                        {togglingId === policy.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : policy.isActive ? (
                          <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                        ) : (
                          <XCircle className="w-3 h-3 text-gray-500" />
                        )}
                        {policy.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {/* Manage Escalation button */}
                        <button
                          onClick={() => onManageEscalation && onManageEscalation(policy)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 rounded-lg transition"
                          title="Manage Escalation Rules"
                        >
                          <GitBranch className="w-4 h-4" />
                        </button>

                        {/* View */}
                        <button
                          onClick={() => handleOpenView(policy)}
                          className="p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => handleOpenEdit(policy)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg transition"
                          title="Edit Policy"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => {
                            setPolicyToDelete(policy);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition"
                          title="Delete Policy"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Pagination Footer */}
        {policies.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-3 justify-between items-center text-sm text-gray-600 dark:text-gray-300">
            <div>
              Showing{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {(pageNumber - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {Math.min(pageNumber * pageSize, totalCount)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-900 dark:text-white">{totalCount}</span>{" "}
              policies
            </div>

            <div className="flex items-center gap-3">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPageNumber(1);
                }}
                className="px-2.5 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  disabled={pageNumber === 1}
                  className="p-1.5 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs font-medium">
                  {pageNumber} / {totalPages}
                </span>
                <button
                  onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
                  disabled={pageNumber >= totalPages}
                  className="p-1.5 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit / View Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-xl w-full max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 transform transition-all animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {modalType === "add" && "Create New SLA Policy"}
                  {modalType === "edit" && `Edit Policy: ${selectedPolicy?.code}`}
                  {modalType === "view" && `SLA Policy Details: ${selectedPolicy?.code}`}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            {modalType === "view" ? (
              <div className="p-6 space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700/40 p-4 rounded-xl">
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">
                      Policy Code
                    </span>
                    <p className="font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                      {selectedPolicy?.code}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">
                      Status
                    </span>
                    <p className="mt-0.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          selectedPolicy?.isActive
                            ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {selectedPolicy?.isActive ? "Active" : "Inactive"}
                      </span>
                    </p>
                  </div>
                  <div className="col-span-2 border-t border-gray-200 dark:border-gray-700 pt-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">
                      Applicable Job Priority
                    </span>
                    <p className="mt-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          selectedPolicy?.priority === 4
                            ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300"
                            : selectedPolicy?.priority === 3
                            ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300"
                            : selectedPolicy?.priority === 2
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300"
                        }`}
                      >
                        {selectedPolicy?.priority === 4
                          ? "Critical Priority (P4)"
                          : selectedPolicy?.priority === 3
                          ? "High Priority (P3)"
                          : selectedPolicy?.priority === 2
                          ? "Medium Priority (P2)"
                          : "Low Priority (P1)"}
                      </span>
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">
                    Policy Name
                  </span>
                  <p className="font-medium text-gray-900 dark:text-white mt-0.5">
                    {selectedPolicy?.name}
                  </p>
                </div>

                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">
                    Description
                  </span>
                  <p className="text-gray-700 dark:text-gray-300 mt-0.5">
                    {selectedPolicy?.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                    <span className="text-xs text-amber-800 dark:text-amber-300 font-semibold uppercase">
                      Response Target
                    </span>
                    <p className="text-lg font-bold text-amber-900 dark:text-amber-200 mt-1">
                      {formatMinutesToReadable(selectedPolicy?.responseTimeMinutes)}
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      {selectedPolicy?.responseTimeMinutes} total minutes
                    </p>
                  </div>

                  <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl">
                    <span className="text-xs text-indigo-800 dark:text-indigo-300 font-semibold uppercase">
                      Resolution Target
                    </span>
                    <p className="text-lg font-bold text-indigo-900 dark:text-indigo-200 mt-1">
                      {formatMinutesToReadable(selectedPolicy?.resolutionTimeMinutes)}
                    </p>
                    <p className="text-xs text-indigo-700 dark:text-indigo-400">
                      {selectedPolicy?.resolutionTimeMinutes} total minutes
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl space-y-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">
                    Schedule & Calendar
                  </span>
                  <p className="text-gray-800 dark:text-gray-200">
                    {selectedPolicy?.isBusinessHoursOnly
                      ? "Operates exclusively during defined business hours"
                      : "Operates 24 hours a day, 7 days a week (continuous)"}
                  </p>
                  {selectedPolicy?.slaBusinessCalendarId ? (
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      Linked to Business Calendar ID #{selectedPolicy.slaBusinessCalendarId}
                    </p>
                  ) : null}
                </div>

                {/* Modal Footer */}
                <div className="pt-4 flex flex-wrap justify-between items-center gap-2 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      if (selectedPolicy && onManageEscalation) {
                        onManageEscalation(selectedPolicy);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow"
                  >
                    <GitBranch className="w-4 h-4" />
                    Configure Escalation Levels
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 text-sm font-medium rounded-lg"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Policy Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Policy Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    disabled={modalType === "edit"}
                    placeholder="e.g., SLA-CRITICAL, SLA-STANDARD"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 disabled:bg-gray-100 dark:disabled:bg-gray-800 ${
                      errors.code ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                    }`}
                  />
                  {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
                </div>

                {/* Policy Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Policy Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Critical Priority Fault Resolution SLA"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.name ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                    }`}
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief description of the scope and targets of this SLA policy..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Applicable Job Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Applicable Job Priority <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    <option value={1}>Low Priority (1)</option>
                    <option value={2}>Medium Priority (2)</option>
                    <option value={3}>High Priority (3)</option>
                    <option value={4}>Critical Priority (4)</option>
                  </select>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Jobs created with this priority will automatically evaluate against this SLA policy.
                  </p>
                </div>

                {/* Response & Resolution Time (Minutes) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Response Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Response Target (Minutes) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.responseTimeMinutes}
                      onChange={(e) =>
                        setFormData({ ...formData, responseTimeMinutes: Number(e.target.value) })
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.responseTimeMinutes ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                      }`}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Equivalent: {formatMinutesToReadable(Number(formData.responseTimeMinutes))}
                    </p>
                    {errors.responseTimeMinutes && (
                      <p className="text-xs text-red-500 mt-1">{errors.responseTimeMinutes}</p>
                    )}
                  </div>

                  {/* Resolution Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Resolution Target (Minutes) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.resolutionTimeMinutes}
                      onChange={(e) =>
                        setFormData({ ...formData, resolutionTimeMinutes: Number(e.target.value) })
                      }
                      className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.resolutionTimeMinutes ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                      }`}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Equivalent: {formatMinutesToReadable(Number(formData.resolutionTimeMinutes))}
                    </p>
                    {errors.resolutionTimeMinutes && (
                      <p className="text-xs text-red-500 mt-1">{errors.resolutionTimeMinutes}</p>
                    )}
                  </div>
                </div>

                {/* Business Hours & Calendar Section */}
                <div className="p-4 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        Business Hours Only
                      </span>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Pause SLA calculation outside working hours and holidays
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isBusinessHoursOnly}
                        onChange={(e) =>
                          setFormData({ ...formData, isBusinessHoursOnly: e.target.checked })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {formData.isBusinessHoursOnly && (
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        SLA Business Calendar
                      </label>
                      <select
                        value={formData.slaBusinessCalendarId}
                        onChange={(e) =>
                          setFormData({ ...formData, slaBusinessCalendarId: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Default Business Calendar</option>
                        {calendars.map((cal) => (
                          <option key={cal.id} value={cal.id}>
                            {cal.name} {cal.timeZone ? `(${cal.timeZone})` : ""}
                            {cal.name} {cal.timeZoneId || (cal as any).timeZone ? `(${cal.timeZoneId || (cal as any).timeZone})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Status Toggle on Edit */}
                {modalType === "edit" && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                    <div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        Policy Active Status
                      </span>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Inactive policies are not evaluated for tickets or jobs
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="pt-4 flex justify-end gap-3 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow transition disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {modalType === "add" ? "Create Policy" : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && policyToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mb-4 mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-center text-gray-900 dark:text-white">
              Delete SLA Policy
            </h3>
            <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-2">
              Are you sure you want to delete policy{" "}
              <strong className="text-gray-900 dark:text-white">
                {policyToDelete.name} ({policyToDelete.code})
              </strong>
              ? All associated escalation tiers may also be affected. This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setPolicyToDelete(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow transition disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Policy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SLAPolicyMaster;

