import { useState, useEffect } from "react";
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
  CalendarClock,
  Search,
  CalendarDays,
  CheckCircle,
  Loader2,
  MapPin,
  FileDown,
  Eye,
  ExternalLink,
} from "lucide-react";
import boqicon from "../../../public/boqicon.png";
import { apiService, BASE_URL } from "../../services/api";
import { openOrDownloadDocument } from "../../services/exportUtils";
import { useAuth } from "../../contexts/AuthContext";
import { showError, showSuccess } from "../../services/toast";
import ViewLocationModal from "../Model/MapViewLocationModel";
import JobCompletionReportModal from "../Model/JobCompletionReportModal";
import { isJobCompleted } from "../../services/jobCompletionUtils";
import { getLocalDateTime } from "../../services/utils";
import TableSkeleton from "../../services/TableSkeleton";
import CalendarSkeleton from "../../services/Calendar";
import TabSkeleton from "../../services/TabSkeleton";
import moment from "moment";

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
  const [scheduleLoading, setScheduleLoading] = useState(true);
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
  const [status, setStatus] = useState([]);
  const [completionReportJob, setCompletionReportJob] = useState<any>(null);
  const [showCompletionReportModal, setShowCompletionReportModal] = useState(false);

  const handleOpenCompletionReport = (job: any) => {
    setCompletionReportJob(job);
    setShowCompletionReportModal(true);
  };
  const [userAvability, setUserAvability] = useState();
  const [teamAvability, setTeamAvability] = useState();
  const [isViewOpen, setIsViewOpen] = useState(false);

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
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [detailsModalType, setDetailsModalType] = useState<
    "job" | "client" | null
  >(null);
  const [detailsJob, setDetailsJob] = useState<any>(null);

  console.log(events);
  const [selectedJob, setSelectedJob] = useState();

  const getBoqDocument = (job: any) => {
    if (!job) return null;
    const rawPath =
      job.boqAttachment ||
      job.boqDocument ||
      job.boqFile ||
      job.boq ||
      job.BOQAttachment ||
      job.boqDoc ||
      job.quotation?.boqAttachment;

    if (rawPath) {
      const fileName =
        job.boqAttachmentName ||
        job.boqDocumentName ||
        job.boqFileName ||
        (typeof rawPath === "string" ? rawPath.split("/").pop() : "BOQ Document");
      return {
        filePath: typeof rawPath === "string" ? rawPath : rawPath?.filePath,
        fileName: fileName || "BOQ Document",
        docType: "BOQ Document",
      };
    }

    if (Array.isArray(job.documents) && job.documents.length > 0) {
      const docMatch = job.documents.find(
        (d: any) =>
          (d?.docType && String(d.docType).toLowerCase().includes("boq")) ||
          (d?.fileName && String(d.fileName).toLowerCase().includes("boq")) ||
          (d?.documentName && String(d.documentName).toLowerCase().includes("boq"))
      );
      if (docMatch) return docMatch;
    }

    return null;
  };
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
      filters.VendorId = user?.vendorId;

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

  const GetScheduleJobList = async () => {
    try {
      setScheduleLoading(true);

      const filters: any = {};

      // Add search term
      if (debouncedSearch?.trim()) filters.Search = debouncedSearch.trim();

      // Add vendor
      if (user?.vendorId) filters.VendorId = user.vendorId;

      // Add priority filter if selected
      if (priorityFilter) filters.Priority = priorityFilter;

      // Add status filter if selected
      if (statusFilter) filters.Status = statusFilter;

      const response = await apiService.getScheeduleJob(filters);

      setJobs(
        (response?.data || []).map((job: any) => {
          const start = job.startedAt ? new Date(job.startedAt) : null;
          const end = job.endDate
            ? new Date(job.endDate) // ensure it's a Date object
            : job.startedAt
              ? new Date(
                  job.startedAt.getTime() +
                    (job.estimatedHours || 0) * 60 * 60 * 1000,
                )
              : null;
          const teamId = job?.team === null ? 0 : job?.team;
          const assignedUserId =
            job?.assignedUserId === null ? 0 : job?.assignedUserId;

          return {
            ...job,
            start,
            end,
          };
        }),
      );

      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
      return null;
    } finally {
      setScheduleLoading(false);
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
      teamId: event.teamId === null ? 0 : event.teamId,
      assignedUserId: event.assignedUserId === null ? 0 : event.assignedUserId,
      estimatedHours: event.estimatedHours,
      start: event.start ? getLocalDateTime(event.start) : "",
      end: event.end,
      status: event?.status,
      id: event?.id,
      startedAt: event?.startedAt,
      endDate: getLocalDateTime(event?.endDate),
    });

    setJobDropdownSearch(event.title);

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
          formData.assignedUserId,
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
        formData?.jobid || formData?.id,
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
      GetJobList();
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      showError(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setIsLoading(false); // ✅ Stop loading
    }
  };

  useEffect(() => {
    if (!dropdownOpen || editingJobId) return;

    const delayDebounce = setTimeout(async () => {
      const search = jobDropdownSearch.trim();

      if (search) {
        try {
          GetJobList({ Search: search });
        } catch (err) {
          console.error("Job search failed:", err);
        }
      } else {
        GetJobList({});
        setFormData((prev) => ({
          ...prev,
          description: "",
        }));
      }
    }, 400); // wait 400ms after typing

    return () => clearTimeout(delayDebounce);
  }, [jobDropdownSearch, dropdownOpen, editingJobId]);

  const GetUser = async () => {
    try {
      const response = await apiService.getUserByVendorId(user?.vendorId);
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
      const response = await apiService.getTeamByVendorId(user?.vendorId);
      console.log("Teams:", response?.data);
      setTeam(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    GetUser();
    GetTeam();
    GetUserStatusList();
    GetJobProritiesList();
  }, []);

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
  }, [statusFilter, priorityFilter, debouncedSearch]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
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
    setDropdownOpen(false);
    setFormData({
      ...job,
      start: job.start ? getLocalDateTime(job.start) : "",

      end: job.end ? new Date(job.end).toISOString().slice(0, 16) : null,
      teamId: job.teamId === null ? 0 : job.teamId,
      assignedUserId: job.assignedUserId === null ? 0 : job.assignedUserId,
    });

    setJobDropdownSearch(job.title);
    setShowModal(true);
  };

  const openDetailsModal = (job: any, type: "job" | "client") => {
    setDetailsJob(job);
    setDetailsModalType(type);
  };

  const closeDetailsModal = () => {
    setDetailsJob(null);
    setDetailsModalType(null);
  };

  const formatScheduleDate = (value?: string | Date | null) =>
    value ? moment.utc(value).local().format("DD MMM YYYY, hh:mm A") : "-";

  return (
    <div className=" space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Schedule Job
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Manage system jobs and their schedule
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Schedule Job
        </button>
      </div>

      {/* Tabs */}
   {scheduleLoading ? <TabSkeleton/> :   <div className="flex border-b dark:border-gray-700">
        <button
          onClick={() => setActiveTab("list")}
          className={`px-4 py-2 font-medium ${
            activeTab === "list"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-600 dark:text-gray-300"
          }`}
        >
          Job List
        </button>
        <button
          onClick={() => setActiveTab("calendar")}
          className={`px-4 py-2 font-medium ${
            activeTab === "calendar"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-600 dark:text-gray-300"
          }`}
        >
          Calendar
        </button>
      </div>}

      {/* Tab Content */}
      {activeTab === "list" ? (
        <>
          {" "}
          {scheduleLoading ? (
            // Loader
            <TableSkeleton />
          ) : (
            <div className="card">
              <div className=" border-b border-gray-200">
                {/* 🔎 Search + Filters + Export */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 max-w-sm">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search users..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 dark:text-white dark:bg-gray-700 
                   border border-gray-300 rounded-lg 
                   focus:ring-2 focus:ring-blue-500 
                   focus:border-transparent text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                      >
                        <option value="">All Priority</option>
                        {jobPrioriti?.map((role) => {
                          return (
                            <option key={role?.id} value={role?.id}>
                              {role?.name}
                            </option>
                          );
                        })}
                      </select>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                      >
                        <option value="">All Status</option>
                        {status?.map((role) => {
                          return (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                      >
                        <option value="">All Jobs</option>
                        {jobOptions?.map((role) => {
                          return (
                            <option key={role?.id} value={role?.id}>
                              {role?.title}
                            </option>
                          );
                        })}
                      </select>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                      >
                        <option value="">All Status</option>
                        {status?.map((role) => {
                          return (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <ViewLocationModal
                isOpen={isViewOpen}
                onClose={() => setIsViewOpen(false)}
                latitude={Number(selectedJob?.latitude)}
                longitude={Number(selectedJob?.longitude)}
                serviceRadius={
                  Number(selectedJob?.serviceRange * 1000) || 20000
                }
              />
              {/* 📋 Job List (Mobile Cards + Desktop Table) */}
              <div className="table-container">
                {jobs.length > 0 ? (
                  <>
                    <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
                      {jobs.map((job) => (
                        <div key={job.id} className="p-4 space-y-2.5 bg-white dark:bg-gray-800">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openDetailsModal(job, "job")}
                                className="text-left text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300 leading-snug"
                              >
                                {job.title}
                              </button>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {job.categoryName || "General"} •{" "}
                                <button
                                  type="button"
                                  onClick={() => openDetailsModal(job, "client")}
                                  className="underline text-gray-700 dark:text-gray-300"
                                >
                                  {job?.clientName || "N/A"}
                                </button>
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span
                                className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                                  job.statusName === "Completed"
                                    ? "bg-green-100 text-green-700"
                                    : job.statusName === "InProgress"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : job.statusName === "Cancelled"
                                        ? "bg-red-100 text-red-700"
                                        : job.statusName === "Assigned"
                                          ? "bg-blue-100 text-blue-700"
                                          : job.statusName === "Pending"
                                            ? "bg-gray-100 text-gray-700"
                                            : "bg-purple-100 text-purple-700"
                                }`}
                              >
                                {job.statusName}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                                  job.priorityName === "High"
                                    ? "bg-red-100 text-red-700"
                                    : job.priorityName === "Medium"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : job.priorityName === "Low"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {job.priorityName}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                            <MapPin
                              onClick={() => {
                                setIsViewOpen(true);
                                setSelectedJob(job);
                              }}
                              className="w-3.5 h-3.5 text-blue-500 shrink-0 cursor-pointer"
                            />
                            <span className="truncate">{job?.location || "N/A"}</span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                            <div>Start: {job?.startedAt ? formatScheduleDate(job.startedAt) : "-"}</div>
                            <div>End: {job?.endDate ? formatScheduleDate(job.endDate) : "-"}</div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleEdit(job)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100"
                            >
                              <CalendarClock className="w-3.5 h-3.5" />
                              Schedule
                            </button>
                            {isJobCompleted(job) && (
                              <button
                                type="button"
                                onClick={() => handleOpenCompletionReport(job)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                Completion Report
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        {[
                          { key: "title", label: "Title" },
                          { key: "category", label: "Category" },
                          { key: "priority", label: "Priority" },
                          { key: "status", label: "Status" },
                          { key: "location", label: "Location" },
                          { key: "client", label: "Client" },
                          { key: "start", label: "Start" },
                          { key: "end", label: "End" },
                        ].map((col) => (
                          <th
                            key={col.key}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none"
                          >
                            {col.label}
                          </th>
                        ))}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200">
                      {jobs.map((job) => (
                        <tr
                          key={job.id}
                          className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <button
                              type="button"
                              onClick={() => openDetailsModal(job, "job")}
                              className="font-medium text-blue-700 hover:text-blue-900 hover:underline dark:text-blue-300 dark:hover:text-blue-200"
                              title="View job details"
                            >
                              {job.title}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {job.categoryName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full
      ${
        job.priorityName === "High"
          ? "bg-red-100 text-red-700"
          : job.priorityName === "Medium"
            ? "bg-yellow-100 text-yellow-700"
            : job.priorityName === "Low"
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-700"
      }`}
                            >
                              {job.priorityName}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full
      ${
        job.statusName === "Completed"
          ? "bg-green-100 text-green-700"
          : job.statusName === "InProgress"
            ? "bg-yellow-100 text-yellow-700"
            : job.statusName === "Cancelled"
              ? "bg-red-100 text-red-700"
              : job.statusName === "Assigned"
                ? "bg-blue-100 text-blue-700"
                : job.statusName === "Pending"
                  ? "bg-gray-100 text-gray-700"
                  : "bg-purple-100 text-purple-700"
      }`}
                            >
                              {job.statusName}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap flex items-center">
                            <MapPin
                              onClick={() => {
                                setIsViewOpen(true);
                                setSelectedJob(job);
                              }}
                              className="w-4 h-4 mr-2 text-blue-500 cursor-pointer"
                            />{" "}
                            <span title={job?.location}>
                              {job?.location?.length > 5
                                ? `${job?.location?.substring(0, 15)}...`
                                : job?.location}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openDetailsModal(job, "client")}
                              className="font-medium text-gray-900 hover:text-blue-700 hover:underline dark:text-gray-100 dark:hover:text-blue-300"
                              title="View client details"
                            >
                              {job?.clientName || "N/A"}
                            </button>
                          </td>
                           <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {job?.startedAt
                              ? formatScheduleDate(job.startedAt)
                              : "-"}
                          </td>
                           
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {job?.endDate
                              ? formatScheduleDate(job.endDate)
                              : "-"}
                          </td>
                          <td className="px-10 py-2 whitespace-nowrap text-sm font-medium flex items-center space-x-2">
                            <button
                              onClick={() => handleEdit(job)}
                              className="text-green-600 hover:text-green-800"
                              title="Schedule job"
                            >
                              <CalendarClock className="w-4 h-4" />
                            </button>
                            {isJobCompleted(job) && (
                              <button
                                onClick={() => handleOpenCompletionReport(job)}
                                className="text-emerald-600 hover:text-emerald-800 transition-colors p-0.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                                title="Export Job Completion Report"
                              >
                                <FileDown className="w-4 h-4 text-emerald-600" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                    </div>
                  </>
                ) : (
                  // Empty State
                  <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                    <CalendarDays className="w-6 h-6 mb-2" />
                    <p className="text-sm">No jobs scheduled yet</p>
                  </div>
                )}
              </div>

              {/* 📌 Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 sm:px-6">
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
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
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <button
                    onClick={() =>
                      setPageNumber((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={pageNumber === 1}
                    className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
            border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Prev
                  </button>
                  {Array.from(
                    { length: Math.ceil(totalCount / pageSize) },
                    (_, i) => i + 1,
                  )
                    .slice(Math.max(0, pageNumber - 3), pageNumber + 2)
                    .map((num) => (
                      <button
                        key={num}
                        onClick={() => setPageNumber(num)}
                        className={`px-3 py-1 rounded-md text-sm font-medium ${
                          pageNumber === num
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  <button
                    onClick={() =>
                      setPageNumber((prev) =>
                        prev < Math.ceil(totalCount / pageSize)
                          ? prev + 1
                          : prev,
                      )
                    }
                    disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                    className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
            border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>

                <div>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageNumber(1);
                      setPageSize(Number(e.target.value));
                    }}
                    className="sm:ml-3 px-3 py-2 border rounded-md text-sm dark:text-white dark:bg-gray-700"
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
        // 📆 Calendar View
        <>
          {scheduleLoading ? (
            // Loader
            <CalendarSkeleton />
          ) : (
            <div className="card overflow-x-auto">
              <div className="p-3 sm:p-4 bg-white dark:bg-gray-700 rounded-lg shadow min-w-[580px] md:min-w-0">
                <Calendar
                  localizer={localizer}
                  events={jobs.map((job) => ({
                    ...job,
                    title: `${job.title}`,
                  }))}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: 500 }}
                  className={`
      rounded-lg text-gray-900 dark:text-white
      dark:[&_.rbc-toolbar]:bg-gray-800
      dark:[&_.rbc-toolbar]:text-white
      dark:[&_.rbc-time-view]:bg-gray-800
      dark:[&_.rbc-month-view]:bg-gray-800
      dark:[&_.rbc-day-bg]:bg-gray-700
    `}
                  selectable
                  onSelectEvent={(event) => handleEventClick(event)}
                  onSelectSlot={(slotInfo) => handleSlotSelect(slotInfo)}
                  eventPropGetter={(event) => {
                    let bgColor = "#6b7280"; // default gray
                    switch (event.statusId || event.status) {
                      case 1:
                        bgColor = "#fbbf24";
                        break; // yellow
                      case 2:
                        bgColor = "#10b981";
                        break; // green
                      case 3:
                        bgColor = "#ef4444";
                        break; // red
                      case 4:
                        bgColor = "#3b82f6";
                        break; // blue
                      case 5:
                        bgColor = "#f59e0b";
                        break; // orange
                      case 6:
                        bgColor = "#22c55e";
                        break; // light green
                      case 7:
                        bgColor = "#9ca3af";
                        break; // gray
                      case 8:
                        bgColor = "#6366f1";
                        break; // indigo
                      case 9:
                        bgColor = "#000000";
                        break; // black
                      default:
                        bgColor = "#6b7280";
                    }

                    return {
                      style: {
                        backgroundColor: bgColor,
                        color: "white",
                        borderRadius: "12px", // softer rounded corners
                        padding: "4px 8px", // more breathing space
                        border: "none",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)", // subtle shadow
                        fontSize: "13px", // slightly bigger for readability
                        fontWeight: 400,
                        lineHeight: 1.3,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      },
                    };
                  }}
                  components={{
                    toolbar: (toolbarProps) => (
                      <div className="rbc-toolbar flex flex-wrap justify-between items-center mb-2 gap-2">
                        <div className="space-x-2">
                          <button
                            className="px-3 py-1 rounded-md text-sm font-medium 
                         bg-gray-200 text-gray-800 hover:bg-gray-300 
                         dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                            onClick={() => toolbarProps.onNavigate("TODAY")}
                          >
                            Today
                          </button>
                          <button
                            className="px-3 py-1 rounded-md text-sm font-medium 
                         bg-gray-200 text-gray-800 hover:bg-gray-300 
                         dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                            onClick={() => toolbarProps.onNavigate("PREV")}
                          >
                            Back
                          </button>
                          <button
                            className="px-3 py-1 rounded-md text-sm font-medium 
                         bg-gray-200 text-gray-800 hover:bg-gray-300 
                         dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                            onClick={() => toolbarProps.onNavigate("NEXT")}
                          >
                            Next
                          </button>
                        </div>

                        <h2 className="font-semibold text-lg">
                          {toolbarProps.label}
                        </h2>

                        <div className="space-x-2">
                          {["month", "week", "day", "agenda"].map((view) => (
                            <button
                              key={view}
                              onClick={() => toolbarProps.onView(view)}
                              className={`px-3 py-1 rounded-md text-sm font-medium
                  bg-gray-200 text-gray-800 hover:bg-gray-300
                  dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600
                  ${
                    toolbarProps.view === view
                      ? "ring-2 ring-blue-400 dark:ring-blue-300"
                      : ""
                  }`}
                            >
                              {view ? view.charAt(0).toUpperCase() + view.slice(1) : ""}
                            </button>
                          ))}
                        </div>
                      </div>
                    ),

                    event: ({ event }) => (
                      <div
                        className="max-h-16 overflow-y-auto"
                        title={`${event.title} - ${
                          event.statusName || event.status
                        }`} // native tooltip
                      >
                        <strong className="block truncate">
                          {event.title}
                        </strong>
                      </div>
                    ),
                  }}
                />
              </div>
            </div>
          )}{" "}
        </>
      )}

      {detailsModalType && detailsJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b px-6 py-4 dark:border-gray-700">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {detailsModalType === "job"
                    ? "Job Details"
                    : "Client Details"}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {detailsJob.jobNumber
                    ? `#${detailsJob.jobNumber}`
                    : detailsJob.title}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {detailsModalType === "job" && isJobCompleted(detailsJob) && (
                  <button
                    type="button"
                    onClick={() => handleOpenCompletionReport(detailsJob)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition"
                    title="Export Job Completion Report"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export Completion Report</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeDetailsModal}
                  className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-gray-200"
                  title="Close"
                >
                  x
                </button>
              </div>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
              {detailsModalType === "job" ? (
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Title</p>
                    <p className="mt-1 text-base font-semibold text-gray-900 dark:text-white">
                      {detailsJob.title || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Description
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-800 dark:text-gray-200">
                      {detailsJob.description || "N/A"}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Category
                      </p>
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                        {detailsJob.categoryName || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Priority
                      </p>
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                        {detailsJob.priorityName || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Status
                      </p>
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                        {detailsJob.statusName || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Location
                      </p>
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                        {detailsJob.location || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Start
                      </p>
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                        {formatScheduleDate(detailsJob.startedAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">End</p>
                      <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                        {formatScheduleDate(detailsJob.endDate)}
                      </p>
                    </div>

                    <div className="sm:col-span-2 pt-2 border-t dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-500">BOQ Document</p>
                      {(() => {
                        const boq = getBoqDocument(detailsJob);
                        return boq ? (
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              type="button"
                              onClick={() => {
                                const rawPath = boq.filePath || boq;
                                const url =
                                  typeof rawPath === "string" && (rawPath.startsWith("http") || rawPath.startsWith("blob:"))
                                    ? rawPath
                                    : `${BASE_URL}/${rawPath}`;
                                void openOrDownloadDocument(url, boq.fileName);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-sm transition"
                              title="View / Open BOQ Document"
                            >
                              <img src={boqicon} alt="BOQ" className="w-3.5 h-3.5 object-contain" />
                              <span>View BOQ</span>
                              <ExternalLink className="w-3 h-3 ml-0.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic mt-1 block">
                            Not available
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Client Name
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {detailsJob.clientName || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Phone</p>
                    <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                      {detailsJob.clientPhone || detailsJob.phone || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                      {detailsJob.clientEmail || detailsJob.email || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Location
                    </p>
                    <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                      {detailsJob.clientLocation ||
                        detailsJob.location ||
                        "N/A"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900">
              <button
                type="button"
                onClick={closeDetailsModal}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Job Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-4xl p-8 overflow-y-auto max-h-[90vh]">
            {/* Header */}
            <div className="flex justify-between items-center mb-6 border-b pb-3">
              <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                {formData?.status === 6
                  ? "Schedule Job Detail"
                  : editingJobId
                    ? "Edit Schedule Job"
                    : " Schedule a Job"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingJobId(null);
                  setDropdownOpen(false);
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
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                ✕
              </button>
            </div>

            {formData?.status === 6 ? (
              /* -------------------- DETAIL VIEW -------------------- */
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-gray-500">Job Title</p>
                  <p className="text-lg font-medium text-gray-900 dark:text-white">
                    {formData.title}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="text-gray-800 dark:text-gray-300">
                    {formData.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Show Assign Team only if teamLeadName exists */}
                  {team.find((t) => t.id === formData.teamId)?.teamLeadName && (
                    <div>
                      <p className="text-sm text-gray-500">Assign Team</p>
                      <p className="text-gray-800 dark:text-gray-300">
                        {team.find((t) => t.id === formData.teamId)
                          ?.teamLeadName || "—"}
                      </p>
                    </div>
                  )}

                  {/* Show Assign User only if assignedUserId exists */}
                  {userData.find((u) => u.id === formData.assignedUserId) && (
                    <div>
                      <p className="text-sm text-gray-500">Assign User</p>
                      <p className="text-gray-800 dark:text-gray-300">
                        {`${
                          userData.find((u) => u.id === formData.assignedUserId)
                            .firstName
                        } ${
                          userData.find((u) => u.id === formData.assignedUserId)
                            .lastName
                        }`}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-500">Start Time</p>
                    <p className="text-gray-800 dark:text-gray-300">
                      {new Date(formData.start).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">End Time</p>
                    <p className="text-gray-800 dark:text-gray-300">
                      {new Date(formData.end).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                    Completed
                  </span>
                </div>

                <div className="flex justify-end pt-6 border-t">
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setEditingJobId(null);
                    }}
                    className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* -------------------- FORM VIEW -------------------- */
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Job Selection */}
                <div className="space-y-2">
                  {/* Label */}
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {editingJobId ? "Job" : "Select Job"}
                  </label>

                  <div className="relative">
                    {/* Search Input */}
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
                      className={`w-full p-3 pr-10 border rounded-lg transition-all duration-200 
        ${
          editingJobId
            ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 border-gray-300 dark:border-gray-700"
            : "bg-white text-gray-900 dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500"
        }`}
                    />

                    {/* Dropdown Icon */}
                    <button
                      type="button"
                      disabled={editingJobId}
                      onClick={() => setDropdownOpen((prev) => !prev)}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors 
        ${
          editingJobId
            ? "text-gray-400 cursor-not-allowed"
            : "text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
        }`}
                    >
                      {dropdownOpen ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 15l7-7 7 7"
                          />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      )}
                    </button>

                    {/* Dropdown Menu */}
                    {dropdownOpen && !editingJobId && jobOptions.length > 0 && (
                      <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg max-h-60 overflow-y-auto shadow-xl animate-fadeIn">
                        {jobOptions
                          .filter(
                            (job) =>
                              (job.startedAt && !job.endDate) ||
                              (job.startedAt === null &&
                                job.endDate === null &&
                                job.status === 5),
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
                              className="flex items-start justify-between px-4 py-2 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-700 transition rounded-md"
                            >
                              {/* Job Info */}
                              <div className="max-w-[600px]">
                                <span className="font-medium text-gray-800 dark:text-gray-100 block">
                                  {job.title}
                                </span>
                                <p className="text-sm text-gray-500 dark:text-gray-300 truncate">
                                  {job.description}
                                </p>
                              </div>

                              {/* Badge */}
                              <span className="ml-3 px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100">
                                In Processing
                              </span>
                            </div>
                          ))}

                        {/* No jobs available */}
                        {jobOptions.filter(
                          (job) =>
                            (job.startedAt && !job.endDate) ||
                            (job.startedAt === null && job.endDate === null),
                        ).length === 0 && (
                          <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-300 text-center">
                            No jobs available to assign
                          </div>
                        )}
                      </div>
                    )}

                    {/* No Results */}
                    {dropdownOpen && jobSearch && jobOptions?.length === 0 && (
                      <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-700 border rounded-lg shadow px-3 py-2 text-gray-500 dark:text-gray-300 text-center">
                        No jobs found
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Description
                  </label>
                  <textarea
                    name="description"
                    placeholder="Enter job description..."
                    value={formData.description}
                    disabled={editingJobId}
                    onChange={handleChange}
                    rows={3}
                    className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-all duration-150
    ${
      editingJobId
        ? "bg-gray-100 text-gray-500 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 border-gray-300 dark:border-gray-600"
        : "bg-white text-gray-900 dark:bg-gray-700 dark:text-white border-gray-300 dark:border-gray-600"
    }`}
                  />
                </div>

                {/* Assign to Team / User */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Team */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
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
                        className={`flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 
                    ${
                      formData.assignedUserId !== 0
                        ? "bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-500 cursor-not-allowed"
                        : "dark:bg-gray-700 dark:text-white"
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
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition disabled:opacity-50"
                          title="Check Team Availability"
                        >
                          {loadingcheck.team ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Checking...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5" />
                              <span>Check Availability</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* User */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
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
                        className={`flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-green-500 
                    ${
                      formData.teamId !== 0
                        ? "bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-500 cursor-not-allowed"
                        : "dark:bg-gray-700 dark:text-white"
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
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition disabled:opacity-50"
                          title="Check User Availability"
                        >
                          {loadingcheck.user ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span>Checking...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-5 h-5" />
                              <span>Check Availability</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Start Time
                    </label>
                    <input
                      type="datetime-local"
                      name="start"
                      value={formData.start}
                      onChange={handleChange}
                      required
                      className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Estimated Hours
                    </label>
                    <input
                      name="estimatedHours"
                      value={formData.estimatedHours}
                      onChange={handleChange}
                      required
                      className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {formData.endDate ? (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        End Time
                      </label>

                      <div
                        className="w-full p-3 border rounded-lg bg-gray-100 text-gray-500
               dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700
               cursor-not-allowed select-none"
                      >
                        {formData.endDate
                          ? new Date(formData.endDate)
                              .toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true, // show AM/PM
                              })
                              .replace(",", "")
                              .toUpperCase() // 👈 make AM/PM uppercase
                          : "—"}
                      </div>
                    </div>
                  ) : (
                    ""
                  )}
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingJobId(null);
                      setDropdownOpen(false);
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
                    className="px-5 py-2 border rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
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
                    className={`px-5 py-2 rounded-lg shadow font-medium transition flex items-center justify-center gap-2
    ${
      isloading ||
      userAvability?.data?.isAvailable === false ||
      teamAvability?.data?.isAvailable === false
        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
        : "bg-blue-600 text-white hover:bg-blue-700"
    }`}
                  >
                    {isloading ? (
                      <>
                        <svg
                          className="animate-spin h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 000 16v-4l3 3-3 3v-4a8 8 0 01-8-8z"
                          ></path>
                        </svg>
                        <span>Saving...</span>
                      </>
                    ) : (
                      "Save"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Job Completion Report Modal */}
      <JobCompletionReportModal
        open={showCompletionReportModal}
        onClose={() => {
          setShowCompletionReportModal(false);
          setCompletionReportJob(null);
        }}
        job={completionReportJob}
      />
    </div>
  );
}
