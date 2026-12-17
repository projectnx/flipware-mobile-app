import React, { useEffect, useState } from "react";
import {
  Calendar,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Star,
  Clock,
  Globe,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
  CalendarDays,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { apiService } from "../../../services/api";
import { showError, showSuccess } from "../../../services/toast";
import {
  SLABusinessCalendar,
  CreateSLABusinessCalendarDto,
  UpdateSLABusinessCalendarDto,
  SLABusinessHoliday,
  CreateSLABusinessHolidayDto,
  extractItems,
  extractTotalCount,
} from "../../../types/sla";
import TableSkeleton from "../../../services/TableSkeleton";

interface SLABusinessCalendarMasterProps {
  onRefreshStats?: () => void;
}

// Format "HH:mm" to standard .NET System.TimeSpan string "HH:mm:ss"
export const formatToTimeSpanString = (timeStr: string): string => {
  if (!timeStr) return "09:00:00";
  const trimmed = timeStr.trim();
  if (/^\d{1,2}:\d{2}$/.test(trimmed)) {
    const [h, m] = trimmed.split(":");
    return `${h.padStart(2, "0")}:${m.padStart(2, "0")}:00`;
  }
  if (/^\d{1,2}:\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  return "09:00:00";
};

// Convert .NET TimeSpan string or ticks to "HH:mm" for <input type="time">
export const ticksToTimeString = (val: any): string => {
  if (!val) return "09:00";
  if (typeof val === "string") {
    const match = val.match(/^(\d{1,2}):(\d{2})/);
    if (match) return `${match[1].padStart(2, "0")}:${match[2]}`;
    return "09:00";
  }
  const ticks = val?.ticks ?? val;
  if (typeof ticks === "number" && ticks > 0) {
    const totalSeconds = Math.floor(ticks / 10000000);
    const hours = Math.floor(totalSeconds / 3600) % 24;
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }
  return "09:00";
};

// Human-friendly format: e.g. "09:00 AM - 05:00 PM"
export const formatWorkHours = (startVal: any, endVal: any): string => {
  const startStr = ticksToTimeString(startVal);
  const endStr = ticksToTimeString(endVal);

  const format12h = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  return `${format12h(startStr)} - ${format12h(endStr)}`;
};

const COMMON_TIMEZONES = [
  { id: "UTC", label: "UTC (Coordinated Universal Time)" },
  { id: "India Standard Time", label: "IST (India Standard Time - UTC+05:30)" },
  { id: "Eastern Standard Time", label: "EST (Eastern Standard Time - UTC-05:00)" },
  { id: "Central Standard Time", label: "CST (Central Standard Time - UTC-06:00)" },
  { id: "Pacific Standard Time", label: "PST (Pacific Standard Time - UTC-08:00)" },
  { id: "GMT Standard Time", label: "GMT / BST (London - UTC+00:00)" },
  { id: "W. Europe Standard Time", label: "CET (Central European Time - UTC+01:00)" },
  { id: "Arabian Standard Time", label: "AST (Gulf / Dubai - UTC+04:00)" },
  { id: "Singapore Standard Time", label: "SGT (Singapore - UTC+08:00)" },
  { id: "Tokyo Standard Time", label: "JST (Tokyo - UTC+09:00)" },
  { id: "AUS Eastern Standard Time", label: "AEST (Sydney - UTC+10:00)" },
];

const DAYS_OF_WEEK = [
  { key: "monday", label: "Mon" },
  { key: "tuesday", label: "Tue" },
  { key: "wednesday", label: "Wed" },
  { key: "thursday", label: "Thu" },
  { key: "friday", label: "Fri" },
  { key: "saturday", label: "Sat" },
  { key: "sunday", label: "Sun" },
] as const;

const SLABusinessCalendarMaster: React.FC<SLABusinessCalendarMasterProps> = ({ onRefreshStats }) => {
  const [calendars, setCalendars] = useState<SLABusinessCalendar[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit">("add");
  const [selectedCalendar, setSelectedCalendar] = useState<SLABusinessCalendar | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete Calendar Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [calendarToDelete, setCalendarToDelete] = useState<SLABusinessCalendar | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Holiday Modal State
  const [holidayModalOpen, setHolidayModalOpen] = useState(false);
  const [activeCalendarForHolidays, setActiveCalendarForHolidays] = useState<SLABusinessCalendar | null>(null);
  const [holidays, setHolidays] = useState<SLABusinessHoliday[]>([]);
  const [loadingHolidays, setLoadingHolidays] = useState(false);
  const [showAddHoliday, setShowAddHoliday] = useState(false);
  const [holidayForm, setHolidayForm] = useState({
    name: "",
    holidayDate: new Date().toISOString().split("T")[0],
    isFullDay: true,
    startTime: "09:00",
    endTime: "17:00",
  });
  const [submittingHoliday, setSubmittingHoliday] = useState(false);

  // Form State
  const initialForm = {
    name: "",
    workStartTime: "09:00",
    workEndTime: "17:00",
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false,
    timeZoneId: "India Standard Time",
    isDefault: false,
    isActive: true,
  };
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch Calendars
  const fetchCalendars = async () => {
    setLoading(true);
    try {
      const filters: Record<string, any> = {
        PageNumber: pageNumber,
        PageSize: pageSize,
      };

      if (searchTerm.trim()) {
        filters.Search = searchTerm.trim();
        filters.SearchText = searchTerm.trim();
      }

      if (statusFilter !== "all") {
        filters.IsActive = statusFilter === "active";
      }

      const res = await apiService.getSLABusinessCalendars(filters);
      const items = extractItems<SLABusinessCalendar>(res);
      const count = extractTotalCount(res, items.length);

      setCalendars(items);
      setTotalCount(count);
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error("Error fetching SLA business calendars:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendars();
  }, [pageNumber, pageSize, statusFilter]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setModalType("add");
    setSelectedCalendar(null);
    setFormData(initialForm);
    setErrors({});
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (cal: SLABusinessCalendar) => {
    setModalType("edit");
    setSelectedCalendar(cal);
    setFormData({
      name: cal.name || "",
      workStartTime: ticksToTimeString(cal.workStartTime),
      workEndTime: ticksToTimeString(cal.workEndTime),
      monday: cal.monday ?? true,
      tuesday: cal.tuesday ?? true,
      wednesday: cal.wednesday ?? true,
      thursday: cal.thursday ?? true,
      friday: cal.friday ?? true,
      saturday: cal.saturday ?? false,
      sunday: cal.sunday ?? false,
      timeZoneId: cal.timeZoneId || "UTC",
      isDefault: cal.isDefault ?? false,
      isActive: cal.isActive ?? true,
    });
    setErrors({});
    setModalOpen(true);
  };

  // Validation
  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name?.trim()) {
      errs.name = "Calendar name is required";
    }
    const hasAtLeastOneDay =
      formData.monday ||
      formData.tuesday ||
      formData.wednesday ||
      formData.thursday ||
      formData.friday ||
      formData.saturday ||
      formData.sunday;
    if (!hasAtLeastOneDay) {
      errs.days = "Select at least one operating business day";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit Calendar Add / Edit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (modalType === "add") {
        const payload: CreateSLABusinessCalendarDto = {
          name: formData.name.trim(),
          workStartTime: formatToTimeSpanString(formData.workStartTime),
          workEndTime: formatToTimeSpanString(formData.workEndTime),
          monday: Boolean(formData.monday),
          tuesday: Boolean(formData.tuesday),
          wednesday: Boolean(formData.wednesday),
          thursday: Boolean(formData.thursday),
          friday: Boolean(formData.friday),
          saturday: Boolean(formData.saturday),
          sunday: Boolean(formData.sunday),
          timeZoneId: formData.timeZoneId || "UTC",
          isDefault: Boolean(formData.isDefault),
        };

        await apiService.createSLABusinessCalendar(payload);
        showSuccess("Business calendar created successfully");
      } else if (modalType === "edit" && selectedCalendar) {
        const payload: UpdateSLABusinessCalendarDto = {
          id: selectedCalendar.id,
          name: formData.name.trim(),
          workStartTime: formatToTimeSpanString(formData.workStartTime),
          workEndTime: formatToTimeSpanString(formData.workEndTime),
          monday: Boolean(formData.monday),
          tuesday: Boolean(formData.tuesday),
          wednesday: Boolean(formData.wednesday),
          thursday: Boolean(formData.thursday),
          friday: Boolean(formData.friday),
          saturday: Boolean(formData.saturday),
          sunday: Boolean(formData.sunday),
          timeZoneId: formData.timeZoneId || "UTC",
          isDefault: Boolean(formData.isDefault),
          isActive: Boolean(formData.isActive),
        };

        await apiService.updateSLABusinessCalendar(selectedCalendar.id, payload);
        showSuccess("Business calendar updated successfully");
      }

      setModalOpen(false);
      fetchCalendars();
    } catch (err: any) {
      console.error("Error saving business calendar:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Calendar Active Status
  const handleToggleStatus = async (cal: SLABusinessCalendar) => {
    try {
      const nextStatus = !cal.isActive;
      await apiService.updateSLABusinessCalendarStatus(cal.id, nextStatus);
      showSuccess(`Calendar ${nextStatus ? "activated" : "deactivated"}`);
      setCalendars((prev) =>
        prev.map((c) => (c.id === cal.id ? { ...c, isActive: nextStatus } : c))
      );
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error("Failed to toggle calendar status:", err);
    }
  };

  // Set Default Calendar
  const handleSetDefault = async (cal: SLABusinessCalendar) => {
    try {
      await apiService.setDefaultSLABusinessCalendar(cal.id);
      showSuccess(`"${cal.name}" set as default business calendar`);
      fetchCalendars();
    } catch (err) {
      console.error("Failed to set default calendar:", err);
    }
  };

  // Delete Calendar
  const handleDeleteConfirm = async () => {
    if (!calendarToDelete) return;
    setDeleting(true);
    try {
      await apiService.deleteSLABusinessCalendar(calendarToDelete.id);
      showSuccess("Business calendar deleted successfully");
      setDeleteModalOpen(false);
      setCalendarToDelete(null);
      fetchCalendars();
    } catch (err) {
      console.error("Failed to delete business calendar:", err);
    } finally {
      setDeleting(false);
    }
  };

  // ================= HOLIDAYS MANAGEMENT =================
  const handleOpenHolidays = async (cal: SLABusinessCalendar) => {
    setActiveCalendarForHolidays(cal);
    setHolidayModalOpen(true);
    setShowAddHoliday(false);
    setLoadingHolidays(true);

    try {
      const res = await apiService.getSLABusinessHolidaysByCalendar(cal.id);
      const items = res?.data || (Array.isArray(res) ? res : []);
      setHolidays(items);
    } catch (err) {
      console.error("Error fetching holidays:", err);
      setHolidays([]);
    } finally {
      setLoadingHolidays(false);
    }
  };

  const handleAddHolidaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCalendarForHolidays || !holidayForm.name.trim() || !holidayForm.holidayDate) {
      showError("Please enter holiday name and date");
      return;
    }

    setSubmittingHoliday(true);
    try {
      const payload: CreateSLABusinessHolidayDto = {
        slaBusinessCalendarId: activeCalendarForHolidays.id,
        name: holidayForm.name.trim(),
        holidayDate: new Date(holidayForm.holidayDate).toISOString(),
        isFullDay: Boolean(holidayForm.isFullDay),
        startTime: holidayForm.isFullDay ? "00:00:00" : formatToTimeSpanString(holidayForm.startTime),
        endTime: holidayForm.isFullDay ? "23:59:59" : formatToTimeSpanString(holidayForm.endTime),
      };

      await apiService.createSLABusinessHoliday(payload);
      showSuccess("Holiday added successfully");
      setShowAddHoliday(false);
      setHolidayForm({
        name: "",
        holidayDate: new Date().toISOString().split("T")[0],
        isFullDay: true,
        startTime: "09:00",
        endTime: "17:00",
      });

      // Refresh list
      const res = await apiService.getSLABusinessHolidaysByCalendar(activeCalendarForHolidays.id);
      setHolidays(res?.data || (Array.isArray(res) ? res : []));
    } catch (err) {
      console.error("Failed to add holiday:", err);
    } finally {
      setSubmittingHoliday(false);
    }
  };

  const handleDeleteHoliday = async (holidayId: number) => {
    if (!activeCalendarForHolidays) return;
    try {
      await apiService.deleteSLABusinessHoliday(holidayId);
      showSuccess("Holiday removed");
      setHolidays((prev) => prev.filter((h) => h.id !== holidayId));
    } catch (err) {
      console.error("Failed to delete holiday:", err);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  return (
    <div className="space-y-4">
      {/* Top Filter & Actions Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-0 w-full sm:min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search calendars..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPageNumber(1);
            }}
            className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={() => fetchCalendars()}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600"
            title="Refresh calendars"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition"
          >
            <Plus className="w-4 h-4" />
            Add Business Calendar
          </button>
        </div>
      </div>

      {/* Calendars Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-6">
            <TableSkeleton />
          </div>
        ) : calendars.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <CalendarDays className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              No Business Calendars
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md mx-auto">
              Create business calendars to define working hours, operating days, and holidays for SLA calculation.
            </p>
            <button
              onClick={handleOpenAdd}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow"
            >
              <Plus className="w-4 h-4" />
              Create Business Calendar
            </button>
          </div>
        ) : (
          <>
            <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
              {calendars.map((cal) => (
                <div key={cal.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="truncate">{cal.name}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        {formatWorkHours(cal.workStartTime, cal.workEndTime)} • {cal.timeZoneId || "UTC"}
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleStatus(cal)}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        cal.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {cal.isActive ? "Active" : "Inactive"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {DAYS_OF_WEEK.map((d) => {
                        const isActive = Boolean(cal[d.key]);
                        return (
                          <span
                            key={d.key}
                            className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${
                              isActive ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            {d.label[0]}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenHolidays(cal)}
                        className="p-1.5 text-purple-600 bg-purple-50 rounded-lg"
                        title="Manage Holidays"
                      >
                        <CalendarDays className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(cal)}
                        className="p-1.5 text-blue-600 bg-blue-50 rounded-lg"
                        title="Edit Calendar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                  <th className="py-3.5 px-4">Calendar Name</th>
                  <th className="py-3.5 px-4">Work Hours</th>
                  <th className="py-3.5 px-4">Operating Days</th>
                  <th className="py-3.5 px-4">Time Zone</th>
                  <th className="py-3.5 px-4 text-center">Default</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {calendars.map((cal) => (
                  <tr
                    key={cal.id}
                    className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors"
                  >
                    {/* Name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {cal.name}
                        </span>
                      </div>
                    </td>

                    {/* Work Hours */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        <Clock className="w-3 h-3" />
                        {formatWorkHours(cal.workStartTime, cal.workEndTime)}
                      </div>
                    </td>

                    {/* Operating Days Badges */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1">
                        {DAYS_OF_WEEK.map((d) => {
                          const isActive = Boolean(cal[d.key]);
                          return (
                            <span
                              key={d.key}
                              className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                isActive
                                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                  : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600"
                              }`}
                              title={`${d.label}: ${isActive ? "Open" : "Closed"}`}
                            >
                              {d.label[0]}
                            </span>
                          );
                        })}
                      </div>
                    </td>

                    {/* Time Zone */}
                    <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300 text-xs">
                      <div className="flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate max-w-[160px]">{cal.timeZoneId || "UTC"}</span>
                      </div>
                    </td>

                    {/* Default */}
                    <td className="py-3.5 px-4 text-center">
                      {cal.isDefault ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          Default
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSetDefault(cal)}
                          className="text-xs text-gray-400 hover:text-amber-600 hover:underline"
                        >
                          Set Default
                        </button>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleToggleStatus(cal)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                          cal.isActive
                            ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {cal.isActive ? (
                          <CheckCircle className="w-3 h-3 text-green-600" />
                        ) : (
                          <XCircle className="w-3 h-3 text-gray-500" />
                        )}
                        {cal.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {/* Manage Holidays */}
                        <button
                          onClick={() => handleOpenHolidays(cal)}
                          className="p-1.5 text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/30 rounded-lg transition"
                          title="Manage Holidays"
                        >
                          <CalendarDays className="w-4 h-4" />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => handleOpenEdit(cal)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg transition"
                          title="Edit Calendar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => {
                            setCalendarToDelete(cal);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition"
                          title="Delete Calendar"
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

        {/* Pagination */}
        {calendars.length > 0 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center text-sm text-gray-600 dark:text-gray-300">
            <div>
              Showing {calendars.length} of {totalCount} calendars
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber === 1}
                className="p-1.5 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs">
                {pageNumber} / {totalPages}
              </span>
              <button
                onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
                disabled={pageNumber >= totalPages}
                className="p-1.5 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Calendar Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto mt-3 mb-1 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {modalType === "add" ? "Create Business Calendar" : `Edit Calendar: ${selectedCalendar?.name}`}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              {/* Calendar Name */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Calendar Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Standard Weekday Support (9AM-5PM)"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.name ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                  }`}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* Work Hours */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Work Start Time
                  </label>
                  <input
                    type="time"
                    value={formData.workStartTime}
                    onChange={(e) => setFormData({ ...formData, workStartTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Work End Time
                  </label>
                  <input
                    type="time"
                    value={formData.workEndTime}
                    onChange={(e) => setFormData({ ...formData, workEndTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Operating Days of Week */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Operating Days of Week <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DAYS_OF_WEEK.map((d) => (
                    <label
                      key={d.key}
                      className={`flex items-center justify-center p-2 rounded-lg border text-xs font-medium cursor-pointer transition ${
                        formData[d.key]
                          ? "bg-blue-50 border-blue-400 text-blue-700 dark:bg-blue-900/40 dark:border-blue-500 dark:text-blue-300"
                          : "bg-gray-50 border-gray-200 text-gray-600 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(formData[d.key])}
                        onChange={(e) => setFormData({ ...formData, [d.key]: e.target.checked })}
                        className="sr-only"
                      />
                      <span>{d.label}</span>
                    </label>
                  ))}
                </div>
                {errors.days && <p className="text-xs text-red-500 mt-1">{errors.days}</p>}
              </div>

              {/* Time Zone */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Time Zone
                </label>
                <select
                  value={formData.timeZoneId}
                  onChange={(e) => setFormData({ ...formData, timeZoneId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Checkboxes: Default & Active */}
              <div className="p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                    className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                  />
                  <span className="text-gray-800 dark:text-gray-200 font-medium text-xs">
                    Set as Default Business Calendar
                  </span>
                </label>

                {modalType === "edit" && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded text-green-600 focus:ring-green-500 w-4 h-4"
                    />
                    <span className="text-gray-800 dark:text-gray-200 font-medium text-xs">
                      Calendar Active
                    </span>
                  </label>
                )}
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {modalType === "add" ? "Create Calendar" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Holidays Management Modal */}
      {holidayModalOpen && activeCalendarForHolidays && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-2xl w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto mt-3 mb-1 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-purple-600" />
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Holidays: {activeCalendarForHolidays.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    SLA timers are automatically paused on these holiday dates.
                  </p>
                </div>
              </div>
              <button onClick={() => setHolidayModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Add Holiday Button / Form */}
              {!showAddHoliday ? (
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowAddHoliday(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Holiday
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAddHolidaySubmit} className="p-4 bg-purple-50 dark:bg-gray-700/50 rounded-xl border border-purple-200 dark:border-gray-600 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300">
                    New Calendar Holiday
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Holiday Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., National Day / New Year"
                        value={holidayForm.name}
                        onChange={(e) => setHolidayForm({ ...holidayForm, name: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Holiday Date *
                      </label>
                      <input
                        type="date"
                        value={holidayForm.holidayDate}
                        onChange={(e) => setHolidayForm({ ...holidayForm, holidayDate: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={holidayForm.isFullDay}
                        onChange={(e) => setHolidayForm({ ...holidayForm, isFullDay: e.target.checked })}
                        className="rounded text-purple-600 focus:ring-purple-500 w-4 h-4"
                      />
                      <span>Full Day Holiday</span>
                    </label>
                  </div>

                  {!holidayForm.isFullDay && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Start Time
                        </label>
                        <input
                          type="time"
                          value={holidayForm.startTime}
                          onChange={(e) => setHolidayForm({ ...holidayForm, startTime: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border rounded-lg bg-white dark:bg-gray-800"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          End Time
                        </label>
                        <input
                          type="time"
                          value={holidayForm.endTime}
                          onChange={(e) => setHolidayForm({ ...holidayForm, endTime: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs border rounded-lg bg-white dark:bg-gray-800"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddHoliday(false)}
                      className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-200 dark:bg-gray-600 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingHoliday}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow disabled:opacity-50"
                    >
                      {submittingHoliday ? "Adding..." : "Save Holiday"}
                    </button>
                  </div>
                </form>
              )}

              {/* Holidays List */}
              {loadingHolidays ? (
                <TableSkeleton />
              ) : holidays.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  No holidays configured for this calendar yet.
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                  {holidays.map((h) => (
                    <div key={h.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{h.name}</p>
                        <p className="text-gray-500">
                          {new Date(h.holidayDate).toLocaleDateString(undefined, {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                          {!h.isFullDay && " (Partial Day)"}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteHoliday(h.id)}
                        className="p-1 text-red-500 hover:text-red-700 rounded"
                        title="Remove holiday"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && calendarToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-md w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mb-4 mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-center text-gray-900 dark:text-white">
              Delete Business Calendar
            </h3>
            <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-2">
              Are you sure you want to delete calendar <strong>{calendarToDelete.name}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 text-sm text-gray-700 bg-gray-100 dark:bg-gray-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-lg shadow disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SLABusinessCalendarMaster;

