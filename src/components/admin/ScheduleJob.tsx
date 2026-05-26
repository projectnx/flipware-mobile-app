import { useState, useEffect } from "react";
import moment from "moment";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  CalendarDays,
  CheckCircle,
  Loader2,
  MapPin,
} from "lucide-react";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { showError, showSuccess } from "../../services/toast";
import ViewLocationModal from "../Model/MapViewLocationModel";
import { getLocalDateTime, VendorStatus } from "../../services/utils";
import TableSkeleton from "../../services/TableSkeleton";
import CalendarSkeleton from "../../services/Calendar";
import TabsSkeleton from "../../services/TabSkeleton";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

export default function ScheduleJobDashboard() {
  const [jobs, setJobs] = useState([]);
  const [activeTab, setActiveTab] = useState("list");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [editingJobId, setEditingJobId] = useState<number | null>(null);
  const [team, setTeam] = useState<any[]>([]);
  const [userData, setUser] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [jobOptions, setJobOptions] = useState([]);
  const [jobSearch, setJobSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [userRole, setUserRole] = useState<any>([]);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [status, setStatus] = useState([]);
  const [userAvability, setUserAvability] = useState();
  const [teamAvability, setTeamAvability] = useState();
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedVendorChoose, setSelectedVendorChoose] = useState<any>("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [jobPrioriti, setJobPriorities] = useState([]);
  const [loadingcheck, setLoadingCheck] = useState({
    team: false,
    user: false,
  });

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    start: "",
    estimatedHours: "",
    end: "",
    assignedUserId: 0,
    teamId: 0,
    jobid: 0,
    startedAt: null,
  });
  console.log("jobOptions", jobOptions);
  const [searchTerm, setSearchTerm] = useState("");
  const [jobDropdownSearch, setJobDropdownSearch] = useState("");
  const { user, isLoading } = useAuth();
  const [events, setEvents] = useState([]);
  const [isloading, setIsLoading] = useState(false);
  const [vendor, setVendor] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedVendor, setSelectedVendor] = useState<any>([]);
  console.log(events);
  const [selectedJob, setSelectedJob] = useState();
  // Fetch job list
  const GetJobList = async ({
    Status,
    VendorId,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    Status?: number | string;
    VendorId?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    try {
      setLoading(true);
      const filters: any = {};
      if (Status && Status !== "all") filters.Status = Status;
      if (VendorId) filters.VendorId = VendorId;
      if (Search) filters.Search = Search.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      // Add other mandatory filters
      filters.VendorId = selectedVendorChoose;

      const response = await apiService.getJob(filters);

      // Ensure calendar has correct format
      const mappedEvents = (response?.data || []).map((job: any) => ({
        id: job.id,
        title: job.title,
        description: job.description,
        teamId: job.teamId,
        assignedUserId: job.assignedUserId,
        start: job.start, // MUST be Date object
        end: job.end,
      }));

      setEvents(mappedEvents); // calendar events
      setJobOptions(response?.data || []); // dropdown
      setTotalCount(response?.data?.totalCount || 0);
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    } finally {
      setLoading(false);
    }
  };
  console.log("formData", formData);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);

  const GetVendorList = async () => {
    try {
      const response = await apiService.getVendors();
      console.log("User List:", response?.data);
      setVendor(response?.data?.items);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetScheduleJobList = async () => {
    try {
      setLoading(true);

      const filters: any = {};

      // Add search term
      if (debouncedSearch?.trim()) filters.Search = debouncedSearch.trim();

      // Add vendor
      if (selectedVendor) filters.VendorId = selectedVendor;

      // Add priority filter if selected
      if (priorityFilter) filters.Priority = priorityFilter;

      // Add status filter if selected
      if (statusFilter) filters.Status = statusFilter;

      const response = await apiService.getScheeduleJob(filters);

      setJobs(
        (response?.data || []).map((job: any) => {
          // Ensure startedAt is a valid Date
          const start = job.startedAt ? new Date(job.startedAt) : null;

          // If start is invalid, getTime() will fail, so check
          const end = job.endDate
            ? new Date(job.endDate)
            : start && !isNaN(start.getTime())
              ? new Date(
                start.getTime() + (job.estimatedHours || 0) * 60 * 60 * 1000
              )
              : null;

          const teamId = job?.teamId ? job?.teamId : 0;
          const assignedUserId = job?.assignedUserId ?? 0;

          return {
            ...job,
            start,
            end,
            teamId,
            assignedUserId,
          };
        })
      );

      setTotalCount(response?.data?.length || 0);
      setLoading(false);

      return response;
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
      setLoading(false);
      return null;
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // toggle asc/desc
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc"); // default when switching column
    }
  };
  const GetJobProritiesList = async () => {
    try {
      const response = await apiService.getJobpriorities();
      console.log("User priopriti:", response);
      setJobPriorities(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetUserStatusList = async () => {
    try {
      const response = await apiService.getUserStatus();
      console.log("User status List:", response);
      setStatus(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  // Edit existing job
  const handleEventClick = (event) => {
    setEditingJobId(event.id);
    setFormData({
      ...event,
      title: event.title,
      description: event.description,
      teamId: event.teamId === null || 0 ? 0 : event.teamId,
      assignedUserId:
        event.assignedUserId === null || 0 ? 0 : event.assignedUserId,
      estimatedHours: event.estimatedHours,
      start: event.start ? getLocalDateTime(event.start) : "",
      end: event.end,
      status: event?.status,
      id: event?.id,
      startedAt: getLocalDateTime(event?.startedAt),
      endDate: getLocalDateTime(event?.endDate),
    });

    setJobDropdownSearch(event.title);
    setSelectedVendorChoose(event?.vendorId);

    setShowModal(true);
  };

  const handleSlotSelect = ({ start, end }) => {
    setEditingJobId(null);
    setFormData({
      title: "",
      description: "",
      teamId: 0,
      assignedUserId: 0,
      start: start,
      end: end,
    });
    setShowModal(true);
  };

  const checkAvailability = async (type: any) => {
    try {
      setLoadingCheck((prev) => ({ ...prev, [type]: true }));

      if (type === "team") {
        const res = await apiService.checkTeamAvability(formData.teamId);
        console.log("Team availability:", res);

        if (res?.data?.isAvailable) {
          showSuccess(" Team is available");
        } else {
          showError(" Team is not available");
        }

        setTeamAvability(res);
      } else {
        const res = await apiService.checkUserAvability(
          formData.assignedUserId
        );
        console.log("User availability:", res);

        if (res?.data?.isAvailable) {
          showSuccess(" User is available");
        } else {
          showError(" User is not available");
        }

        setUserAvability(res);
      }
    } catch (err) {
      console.error("Error checking availability:", err);
    } finally {
      setLoadingCheck((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // ✅ basic validation
      if (!formData.title || !formData.start) {
        showError("Please provide a job title and start date");
        return;
      }

      setIsLoading(true); // ⏳ Start loading
      const newEvent = {
        id: formData?.jobid ? formData?.jobid : formData?.id || 0, // backend expects 0 for new job
        title: formData.title?.trim() || "",
        description: formData.description?.trim() || "",
        teamId: formData.teamId || 0,
        assignedUserId: formData.assignedUserId || 0,
        estimatedHours: formData.estimatedHours,
        startedAt: new Date(formData.start).toISOString(),
        status: formData.status,
      };

      // ✅ Update existing job
      await apiService.updatescheduleJob(
        newEvent,
        formData?.jobid || formData?.id
      );
      showSuccess("Job updated successfully");

      // ✅ Reset states after success
      setShowModal(false);
      setEditingJobId(null);
      setFormData({
        title: "",
        description: "",
        category: "General",
        start: "",
        estimatedHours: "",
        assignedUserId: 0,
        teaId: 0,
      });
      setJobDropdownSearch("");
      await GetScheduleJobList(); // refresh jobs list
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      showError(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setIsLoading(false); // ✅ Stop loading
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (jobDropdownSearch.trim()) {
        try {
          GetJobList(jobDropdownSearch);
        } catch (err) {
          console.error("Job search failed:", err);
        }
      } else {
        GetJobList(jobDropdownSearch);
        setFormData({
          ...formData,
          description: "",
        });
      }
    }, 400); // wait 400ms after typing

    return () => clearTimeout(delayDebounce);
  }, [jobDropdownSearch]);

  const GetUser = async () => {
    try {
      const response = await apiService.getUserByVendorId(selectedVendorChoose);
      console.log("User List:", response?.data);
      setUser(response?.data || []);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetTeam = async () => {
    try {
      const response = await apiService.getTeamByVendorId(selectedVendorChoose);
      console.log("Teams:", response?.data);
      setTeam(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    GetUserStatusList();
    GetJobProritiesList();
    GetVendorList();
  }, []);

  useEffect(() => {
    if (formData?.vendorId || selectedVendorChoose) {
      GetJobList(jobSearch);
      GetUser();
      GetTeam();
    }
  }, [formData?.vendorId, selectedVendorChoose]);

  useEffect(() => {
    GetJobList({
      Status: statusFilter !== "all" ? statusFilter : undefined,
      Search: debouncedSearch || undefined,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  }, [
    statusFilter,
    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);

  useEffect(() => {
    GetScheduleJobList();
  }, [statusFilter, priorityFilter, selectedVendor]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    if (name === "title") {
      const selectedJob = jobs.find((job) => job.title === value);
      setFormData((prev) => ({
        ...prev,
        title: value,
        description: selectedJob?.description || prev.description,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const deleteJob = (id: number) => {
    if (confirm("Are you sure you want to delete this job?")) {
      setJobs(jobs.filter((job) => job.id !== id));
    }
  };

  const handleEdit = (job: any) => {
    setEditingJobId(job.id);
    setFormData({
      ...job,
      start: job.start ? getLocalDateTime(job.start) : "",

      end: job.end ? new Date(job.end).toISOString().slice(0, 16) : null,
      teamId: job.teamId === null ? 0 : job.teamId,
      assignedUserId: job.assignedUserId === null ? 0 : job.assignedUserId,
    });

    setJobDropdownSearch(job.title);
    setSelectedVendorChoose(job?.vendorId);

    setShowModal(true);
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Schedule Job
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Manage system jobs and their schedule
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
      bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Schedule Job
        </button>
      </div>

      {/* ================= TABS ================= */}
      <div className="mt-5">
        {loading ? (
          <TabsSkeleton />
        ) : (
          <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
            <button
              onClick={() => setActiveTab("list")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${activeTab === "list"
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
            >
              Job List
            </button>

            <button
              onClick={() => setActiveTab("calendar")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${activeTab === "calendar"
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
            >
              Calendar
            </button>
          </div>
        )}
      </div>

      {/* ================= TAB CONTENT ================= */}
      <div className="mt-4">
        {activeTab === "list" ? (
          <>
            {loading ? (
              <TableSkeleton />
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                {/* ================= FILTER BAR ================= */}
                <div className="p-5 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    {/* Search */}
                    <div className="w-full lg:max-w-sm">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search jobs..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm
                      border border-gray-300 dark:border-gray-700
                      bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                      focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                      {/* Vendor */}
                      <select
                        value={selectedVendor}
                        onChange={(e) => setSelectedVendor(e.target.value)}
                        className="px-3 py-2.5 rounded-xl text-sm min-w-[180px]
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">All Vendor</option>
                        {vendor?.map((role) => (
                          <option key={role?.id} value={role?.id}>
                            {role?.name}
                          </option>
                        ))}
                      </select>

                      {/* Jobs */}
                      <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="px-3 py-2.5 rounded-xl text-sm min-w-[160px]
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">All Jobs</option>
                        {jobOptions?.map((role) => (
                          <option key={role?.id} value={role?.id}>
                            {role?.title}
                          </option>
                        ))}
                      </select>

                      {/* Status */}
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2.5 rounded-xl text-sm min-w-[140px]
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">All Status</option>
                        {status?.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>

                      {/* Priority */}
                      <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="px-3 py-2.5 rounded-xl text-sm min-w-[150px]
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">All Priority</option>
                        {jobPrioriti?.map((role) => (
                          <option key={role?.id} value={role?.id}>
                            {role?.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* ================= MAP MODAL ================= */}
                <ViewLocationModal
                  isOpen={isViewOpen}
                  onClose={() => setIsViewOpen(false)}
                  latitude={Number(selectedJob?.latitude)}
                  longitude={Number(selectedJob?.longitude)}
                  serviceRadius={Number(selectedJob?.serviceRange * 1000) || 20000}
                />

                {/* ================= DESKTOP TABLE ================= */}
                <div className="hidden md:block overflow-x-auto">
                  {jobs.length > 0 ? (
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          {[
                            { key: "title", label: "Title" },
                            { key: "categoryName", label: "Category" },
                            { key: "priorityName", label: "Priority" },
                            { key: "statusName", label: "Status" },
                            { key: "location", label: "Location" },
                            { key: "clientName", label: "Client" },
                            { key: "startedAt", label: "Start" },
                            { key: "endDate", label: "End" },
                          ].map((col) => (
                            <th
                              key={col.key}
                              className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none"
                              onClick={() => handleSort(col.key)}
                            >
                              {col.label}
                              {sortColumn === col.key && (
                                <span className="ml-1 text-[10px]">
                                  {sortOrder === "asc" ? "▲" : "▼"}
                                </span>
                              )}
                            </th>
                          ))}
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                        {jobs.map((job) => (
                          <tr
                            key={job.id}
                            className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-white">
                              {job.title}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                              {job.categoryName}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold
                            ${job.priorityName === "High"
                                    ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                    : job.priorityName === "Medium"
                                      ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                      : job.priorityName === "Low"
                                        ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                        : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                  }`}
                              >
                                {job.priorityName}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold
                            ${job.statusName === "Completed"
                                    ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                    : job.statusName === "InProgress"
                                      ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                      : job.statusName === "Cancelled"
                                        ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                        : job.statusName === "Assigned"
                                          ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                          : job.statusName === "Pending"
                                            ? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                            : "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                                  }`}
                              >
                                {job.statusName}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setIsViewOpen(true);
                                    setSelectedJob(job);
                                  }}
                                  className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                                  title="View location"
                                >
                                  <MapPin className="w-4 h-4" />
                                </button>

                                <span className="text-sm text-gray-900 dark:text-gray-200 truncate max-w-[220px]">
                                  {job?.location}
                                </span>
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                              {job?.clientName}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                              {moment(getLocalDateTime(job?.start))?.format(
                                "DD MMM YYYY, hh:mm A"
                              )}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                              {moment(getLocalDateTime(job?.end))?.format(
                                "DD MMM YYYY, hh:mm A"
                              )}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleEdit(job)}
                                  className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                                  title="Edit"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>

                                {/* <button
                                  onClick={() => deleteJob(job.id)}
                                  className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button> */}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
                      <CalendarDays className="w-7 h-7 mb-2" />
                      <p className="text-sm">No jobs scheduled yet</p>
                    </div>
                  )}
                </div>

                {/* ================= MOBILE APK CARDS ================= */}
                <div className="block md:hidden p-4 space-y-3">
                  {jobs.length > 0 ? (
                    jobs.map((job) => (
                      <div
                        key={job.id}
                        className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
                      >
                        <div className="p-4">
                          {/* Top */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {job.title}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                                {job.categoryName} • {job.clientName || "N/A"}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEdit(job)}
                                className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {/* <button
                                onClick={() => deleteJob(job.id)}
                                className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button> */}
                            </div>
                          </div>

                          {/* Priority + Status */}
                          <div className="grid grid-cols-2 gap-2 mt-3">
                            <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                Priority
                              </p>
                              <p className="mt-1 text-xs font-semibold">
                                {job.priorityName || "N/A"}
                              </p>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                Status
                              </p>
                              <p className="mt-1 text-xs font-semibold">
                                {job.statusName || "N/A"}
                              </p>
                            </div>
                          </div>

                          {/* Location */}
                          <div className="mt-3 flex items-center justify-between">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Location
                            </p>

                            <button
                              onClick={() => {
                                setIsViewOpen(true);
                                setSelectedJob(job);
                              }}
                              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-300"
                            >
                              <MapPin className="w-4 h-4" />
                              View
                            </button>
                          </div>

                          {/* Dates */}
                          <div className="grid grid-cols-2 gap-2 mt-3">
                            <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                Start
                              </p>
                              <p className="text-xs font-medium text-gray-900 dark:text-white mt-1">
                                {moment(getLocalDateTime(job?.start))?.format(
                                  "DD MMM, hh:mm A"
                                )}
                              </p>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                End
                              </p>
                              <p className="text-xs font-medium text-gray-900 dark:text-white mt-1">
                                {moment(getLocalDateTime(job?.end))?.format(
                                  "DD MMM, hh:mm A"
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
                      <CalendarDays className="w-7 h-7 mb-2" />
                      <p className="text-sm">No jobs scheduled yet</p>
                    </div>
                  )}
                </div>

                {/* ================= PAGINATION ================= */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing{" "}
                    <span className="font-medium">
                      {(pageNumber - 1) * pageSize + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-medium">
                      {Math.min(pageNumber * pageSize, totalCount)}
                    </span>{" "}
                    of <span className="font-medium">{totalCount}</span> results
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                      disabled={pageNumber === 1}
                      className="px-3 py-1.5 rounded-xl border text-sm font-medium
                  border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800
                  text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                    >
                      Prev
                    </button>

                    {Array.from(
                      { length: Math.ceil(totalCount / pageSize) },
                      (_, i) => i + 1
                    )
                      .slice(Math.max(0, pageNumber - 3), pageNumber + 2)
                      .map((num) => (
                        <button
                          key={num}
                          onClick={() => setPageNumber(num)}
                          className={`px-3 py-1.5 rounded-xl text-sm font-medium ${pageNumber === num
                              ? "bg-blue-600 text-white"
                              : "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                            }`}
                        >
                          {num}
                        </button>
                      ))}

                    <button
                      onClick={() =>
                        setPageNumber((prev) =>
                          prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
                        )
                      }
                      disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                      className="px-3 py-1.5 rounded-xl border text-sm font-medium
                  border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800
                  text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                    >
                      Next
                    </button>

                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageNumber(1);
                        setPageSize(Number(e.target.value));
                      }}
                      className="ml-2 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-xl text-sm
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      <option value={5}>5 / page</option>
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {loading ? (
              <CalendarSkeleton />
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-4">
                  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <Calendar
                      localizer={localizer}
                      events={jobs.map((job) => ({
                        ...job,
                        title: `${job.title}`,
                      }))}
                      startAccessor="start"
                      endAccessor="end"
                      style={{ height: 520 }}
                      className="
                    rounded-lg text-gray-900 dark:text-white
                    dark:[&_.rbc-toolbar]:bg-gray-900
                    dark:[&_.rbc-toolbar]:text-white
                    dark:[&_.rbc-time-view]:bg-gray-900
                    dark:[&_.rbc-month-view]:bg-gray-900
                    dark:[&_.rbc-day-bg]:bg-gray-800
                  "
                      selectable
                      onSelectEvent={(event) => handleEventClick(event)}
                      onSelectSlot={(slotInfo) => handleSlotSelect(slotInfo)}
                      eventPropGetter={(event) => {
                        let bgColor = "#6b7280";
                        switch (event.statusId || event.status) {
                          case 1:
                            bgColor = "#fbbf24";
                            break;
                          case 2:
                            bgColor = "#10b981";
                            break;
                          case 3:
                            bgColor = "#ef4444";
                            break;
                          case 4:
                            bgColor = "#3b82f6";
                            break;
                          case 5:
                            bgColor = "#f59e0b";
                            break;
                          case 6:
                            bgColor = "#22c55e";
                            break;
                          case 7:
                            bgColor = "#9ca3af";
                            break;
                          case 8:
                            bgColor = "#6366f1";
                            break;
                          case 9:
                            bgColor = "#000000";
                            break;
                          default:
                            bgColor = "#6b7280";
                        }

                        return {
                          style: {
                            backgroundColor: bgColor,
                            color: "white",
                            borderRadius: "14px",
                            padding: "4px 8px",
                            border: "none",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                            fontSize: "13px",
                            fontWeight: 500,
                            lineHeight: 1.3,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          },
                        };
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ================= SCHEDULE JOB MODAL (APK STYLE) ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Header (Fixed) */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                {formData?.status === 6
                  ? "Schedule Job Detail"
                  : editingJobId
                    ? "Edit Schedule Job"
                    : "Schedule a Job"}
              </h2>

              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingJobId(null);
                  setJobDropdownSearch("");
                  setFormData({
                    title: "",
                    description: "",
                    category: "General",
                    start: "",
                    estimatedHours: "",
                    end: "",
                    assignedUserId: 0,
                    teamId: 0,
                  });
                }}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto flex-1">
              {formData?.status === 6 ? (
                /* ================= DETAIL VIEW ================= */
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Job Title
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                        {formData.title}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Status
                      </p>
                      <span className="inline-flex mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        Completed
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Description
                    </p>
                    <p className="text-sm text-gray-900 dark:text-gray-200 mt-1">
                      {formData.description || "—"}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {team.find((t) => t.id === formData.teamId)?.teamLeadName && (
                      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Assigned Team
                        </p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                          {team.find((t) => t.id === formData.teamId)?.teamLeadName ||
                            "—"}
                        </p>
                      </div>
                    )}

                    {userData.find((u) => u.id === formData.assignedUserId) && (
                      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Assigned User
                        </p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                          {`${userData.find((u) => u.id === formData.assignedUserId)
                              .firstName
                            } ${userData.find((u) => u.id === formData.assignedUserId)
                              .lastName
                            }`}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Start Time
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                        {moment(getLocalDateTime(formData.start)).format(
                          "DD MMM YYYY, hh:mm A"
                        )}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        End Time
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                        {moment(getLocalDateTime(formData.end)).format(
                          "DD MMM YYYY, hh:mm A"
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                /* ================= FORM VIEW ================= */
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Vendor */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Vendor
                    </label>
                    <select
                      value={selectedVendorChoose}
                      onChange={(e) => setSelectedVendorChoose(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl text-sm
                  border border-gray-300 dark:border-gray-700
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value={0}>Select Vendor</option>
                      {vendor &&
                        vendor
                          .filter((e) => e.status === 2)
                          .map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                    </select>
                  </div>

                  {/* Job Dropdown */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      {editingJobId ? "Job" : "Select Job"}
                    </label>

                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search or select job..."
                        value={jobDropdownSearch}
                        disabled={editingJobId}
                        onChange={(e) => {
                          setJobDropdownSearch(e.target.value);
                          setDropdownOpen(true);
                        }}
                        onFocus={() => setDropdownOpen(true)}
                        className={`w-full px-3 py-2.5 pr-10 rounded-xl text-sm border transition
                    ${editingJobId
                            ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 border-gray-300 dark:border-gray-700"
                            : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          }`}
                      />

                      <button
                        type="button"
                        disabled={editingJobId}
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 ${editingJobId
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
                          }`}
                      >
                        {dropdownOpen ? "▲" : "▼"}
                      </button>

                      {dropdownOpen && !editingJobId && jobOptions.length > 0 && (
                        <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl max-h-60 overflow-y-auto shadow-xl">
                          {jobOptions
                            .filter(
                              (job) =>
                                (!job.startedAt && !job.endDate) ||
                                (job.startedAt === null &&
                                  job.endDate === null &&
                                  job.status === 5)
                            )
                            .map((job) => (
                              <div
                                key={job.id}
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    title: job.title,
                                    description: job.description,
                                    jobid: job.id,
                                  });
                                  setJobDropdownSearch(job.title);
                                  setDropdownOpen(false);
                                }}
                                className="px-4 py-3 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                      {job.title}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                                      {job.description}
                                    </p>
                                  </div>
                                  <span className="shrink-0 px-2 py-1 text-[11px] font-semibold rounded-full bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300">
                                    In Processing
                                  </span>
                                </div>
                              </div>
                            ))}

                          {jobOptions.filter(
                            (job) =>
                              (job.startedAt && !job.endDate) ||
                              (job.startedAt === null && job.endDate === null)
                          ).length === 0 && (
                              <div className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                                No jobs available to assign
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      placeholder="Enter job description..."
                      value={formData.description}
                      disabled={editingJobId}
                      onChange={handleChange}
                      rows={3}
                      className={`w-full px-3 py-2.5 rounded-xl text-sm border transition
                  ${editingJobId
                          ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 border-gray-300 dark:border-gray-700"
                          : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        }`}
                    />
                  </div>

                  {/* Assign Team / User */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Team */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Assign to Team
                      </label>

                      <div className="flex items-center gap-2">
                        <select
                          value={formData.teamId}
                          disabled={formData.assignedUserId !== 0}
                          onChange={(e) => {
                            const teamId = Number(e.target.value);
                            setFormData({
                              ...formData,
                              teamId,
                              assignedUserId: 0,
                            });
                          }}
                          className={`w-full px-3 py-2.5 rounded-xl text-sm border transition
                      ${formData.assignedUserId !== 0
                              ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 border-gray-300 dark:border-gray-700"
                              : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            }`}
                        >
                          <option value={0}>Select Team</option>
                          {Array.isArray(team) &&
                            team.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name} - {cat.teamLeadName}
                              </option>
                            ))}
                        </select>

                        {formData.teamId > 0 && editingJobId === null && (
                          <button
                            type="button"
                            onClick={() => checkAvailability("team")}
                            disabled={loadingcheck.team}
                            className="shrink-0 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition disabled:opacity-50"
                          >
                            {loadingcheck.team ? "Checking..." : "Check"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* User */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Assign to User
                      </label>

                      <div className="flex items-center gap-2">
                        <select
                          value={formData.assignedUserId}
                          disabled={formData.teamId !== 0}
                          onChange={(e) => {
                            const userId = Number(e.target.value);
                            setFormData({
                              ...formData,
                              assignedUserId: userId,
                              teamId: 0,
                            });
                          }}
                          className={`w-full px-3 py-2.5 rounded-xl text-sm border transition
                      ${formData.teamId !== 0
                              ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 border-gray-300 dark:border-gray-700"
                              : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            }`}
                        >
                          <option value={0}>Select User</option>
                          {Array.isArray(userData) &&
                            userData.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.firstName} {user.lastName}
                              </option>
                            ))}
                        </select>

                        {formData.assignedUserId > 0 && editingJobId === null && (
                          <button
                            type="button"
                            onClick={() => checkAvailability("user")}
                            disabled={loadingcheck.user}
                            className="shrink-0 px-3 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition disabled:opacity-50"
                          >
                            {loadingcheck.user ? "Checking..." : "Check"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Start + Estimated + End */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Start Time
                      </label>
                      <input
                        type="datetime-local"
                        name="start"
                        value={formData.start}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Estimated Hours
                      </label>
                      <input
                        name="estimatedHours"
                        value={formData.estimatedHours}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {formData.endDate ? (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                          End Time
                        </label>

                        <div className="w-full px-3 py-3 rounded-xl text-sm border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                          {formData.endDate
                            ? new Date(formData.endDate)
                              .toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              })
                              .replace(",", "")
                              .toUpperCase()
                            : "—"}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* Footer Buttons */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        setEditingJobId(null);
                        setJobDropdownSearch("");
                        setFormData({
                          title: "",
                          description: "",
                          category: "General",
                          start: "",
                          estimatedHours: "",
                          end: "",
                          assignedUserId: 0,
                          teamId: 0,
                        });
                      }}
                      disabled={isloading}
                      className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700
                  text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        isloading ||
                        userAvability?.data?.isAvailable === false ||
                        teamAvability?.data?.isAvailable === false
                      }
                      className={`px-5 py-2.5 rounded-xl font-semibold text-white transition
                  ${isloading ||
                          userAvability?.data?.isAvailable === false ||
                          teamAvability?.data?.isAvailable === false
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700"
                        }`}
                    >
                      {isloading ? "Saving..." : "Save"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>

  );
}
