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
import { getLocalDateTime } from "../../services/utils";
import TableSkeleton from "../../services/TableSkeleton";
import CalendarSkeleton from "../../services/Calendar";
import TabSkeleton from "../../services/TabSkeleton";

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
  const [status, setStatus] = useState([]);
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
      setLoading(true);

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
      setLoading(false);

      return response;
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
      setLoading(false);
      return null;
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
  }, [statusFilter, priorityFilter]);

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

  return (
    <div className=" space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
     <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-0 shadow-sm sm:shadow-none">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

    {/* Title */}
    <div>
      <h1 className="text-lg sm:text-2xl font-semibold text-gray-900 dark:text-white">
        Schedule Job
      </h1>

      <p className="text-xs sm:text-base text-gray-500 dark:text-gray-300 mt-1">
        Manage system jobs and their schedule
      </p>
    </div>

    {/* Action Button */}
    <button
      onClick={() => setShowModal(true)}
      className="
        w-full sm:w-auto
        bg-blue-600 hover:bg-blue-700
        text-white
        px-5 py-2.5
        rounded-xl
        flex items-center justify-center
        gap-2
        shadow-md
        active:scale-95
        transition
      "
    >
      <Plus className="w-4 h-4" />
      <span className="font-medium">Schedule Job</span>
    </button>

  </div>
</div>


      {/* Tabs */}
   {loading ? <TabSkeleton/> :   <div className="flex border-b dark:border-gray-700">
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
          {loading ? (
            // Loader
            <TableSkeleton />
          ) : (
            <div className="card">
              <div className="border-b border-gray-200 bg-white dark:bg-gray-900">
  {/* 🔎 Search + Filters + Export */}
  <div className=" sm:p-4 border-b border-gray-200">
    <div className="flex flex-col gap-3">

      {/* 🔍 Search */}
      <div className="w-full">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="
              w-full h-10
              pl-10 pr-4
              text-sm
              border border-gray-300
              rounded-xl
              bg-white dark:bg-gray-700
              dark:text-white
              focus:ring-2 focus:ring-blue-500
              focus:border-transparent
              outline-none
            "
          />
        </div>
      </div>

      {/* 🎯 Filters Group 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="
            w-full h-10
            px-3
            text-sm
            border border-gray-300
            rounded-xl
            bg-white dark:bg-gray-700
            dark:text-white
            focus:ring-2 focus:ring-blue-500
            focus:border-transparent
            outline-none
          "
        >
          <option value="">All Priority</option>
          {jobPrioriti?.map((role) => (
            <option key={role?.id} value={role?.id}>
              {role?.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="
            w-full h-10
            px-3
            text-sm
            border border-gray-300
            rounded-xl
            bg-white dark:bg-gray-700
            dark:text-white
            focus:ring-2 focus:ring-blue-500
            focus:border-transparent
            outline-none
          "
        >
          <option value="">All Status</option>
          {status?.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </div>

      {/* 🎯 Filters Group 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="
            w-full h-10
            px-3
            text-sm
            border border-gray-300
            rounded-xl
            bg-white dark:bg-gray-700
            dark:text-white
            focus:ring-2 focus:ring-blue-500
            focus:border-transparent
            outline-none
          "
        >
          <option value="">All Jobs</option>
          {jobOptions?.map((role) => (
            <option key={role?.id} value={role?.id}>
              {role?.title}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="
            w-full h-10
            px-3
            text-sm
            border border-gray-300
            rounded-xl
            bg-white dark:bg-gray-700
            dark:text-white
            focus:ring-2 focus:ring-blue-500
            focus:border-transparent
            outline-none
          "
        >
          <option value="">All Status</option>
          {status?.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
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
              {/* 📋 Job Table */}
           <div className="table-container">

  {jobs.length > 0 ? (
    <>
      {/* ================= DESKTOP TABLE ================= */}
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
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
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
                <td className="px-6 py-4 text-sm dark:text-gray-100">
                  {job.title}
                </td>
                <td className="px-6 py-4">{job.categoryName}</td>

                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full
                    ${job.priorityName === "High"
                      ? "bg-red-100 text-red-700"
                      : job.priorityName === "Medium"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                    }`}>
                    {job.priorityName}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full
                    ${job.statusName === "Completed"
                      ? "bg-green-100 text-green-700"
                      : job.statusName === "InProgress"
                      ? "bg-yellow-100 text-yellow-700"
                      : job.statusName === "Cancelled"
                      ? "bg-red-100 text-red-700"
                      : job.statusName === "Assigned"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                    }`}>
                    {job.statusName}
                  </span>
                </td>

                <td className="px-6 py-4">{job.location}</td>
                <td className="px-6 py-4">{job.clientName}</td>
                <td className="px-6 py-4">{new Date(job.start).toLocaleString()}</td>
                <td className="px-6 py-4">{new Date(job.end).toLocaleString()}</td>

                <td className="px-6 py-4 flex gap-2">
                  <button onClick={() => handleEdit(job)} className="text-green-600">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteJob(job.id)} className="text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= MOBILE CARD VIEW ================= */}
      <div className="md:hidden  mt-2">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 space-y-3"
          >
            {/* Title + Priority */}
            <div className="flex justify-between items-start">
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                {job.title}
              </h3>

              <span className={`px-2 py-1 text-xs rounded-full font-medium
                ${job.priorityName === "High"
                  ? "bg-red-100 text-red-700"
                  : job.priorityName === "Medium"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
                }`}>
                {job.priorityName}
              </span>
            </div>

            {/* Category + Status */}
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">{job.categoryName}</span>
              <span className={`px-2 py-1 rounded-full font-medium
                ${job.statusName === "Completed"
                  ? "bg-green-100 text-green-700"
                  : job.statusName === "InProgress"
                  ? "bg-yellow-100 text-yellow-700"
                  : job.statusName === "Cancelled"
                  ? "bg-red-100 text-red-700"
                  : job.statusName === "Assigned"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700"
                }`}>
                {job.statusName}
              </span>
            </div>

            {/* Location */}
            <div className="flex items-center text-xs text-gray-600 dark:text-gray-300">
              <MapPin
                onClick={() => {
                  setIsViewOpen(true);
                  setSelectedJob(job);
                }}
                className="w-4 h-4 mr-2 text-blue-500"
              />
              {job.location}
            </div>

            {/* Client */}
            <div className="text-xs text-gray-600 dark:text-gray-300">
              Client: {job.clientName}
            </div>

            {/* Dates */}
            <div className="text-xs text-gray-500">
              Start: {new Date(job.start).toLocaleString()}
              <br />
              End: {new Date(job.end).toLocaleString()}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4 pt-2 border-t">
              <button onClick={() => handleEdit(job)} className="text-green-600">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => deleteJob(job.id)} className="text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  ) : (
    <div className="flex flex-col items-center justify-center py-10 text-gray-500">
      <CalendarDays className="w-6 h-6 mb-2" />
      <p className="text-sm">No jobs scheduled yet</p>
    </div>
  )}
</div>

              {/* 📌 Pagination */}
              <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <p className="text-sm text-gray-700">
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

                <div className="flex items-center space-x-2">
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
                    className="ml-3 px-3 py-2 border rounded-md text-sm dark:text-white dark:bg-gray-700"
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
          {loading ? (
            // Loader
            <CalendarSkeleton />
          ) : (
            <div className="card">
              <div className="p-4   bg-white dark:bg-gray-700 rounded-lg shadow">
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
                              {view.charAt(0).toUpperCase() + view.slice(1)}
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

      {/* Schedule Job Modal */}
      {showModal && (
<div className="fixed inset-0 z-50 bg-black/40 flex justify-center items-end sm:items-center">
  <div
    className="
      bg-white dark:bg-gray-900
      w-full sm:w-11/12 md:w-3/4 lg:w-2/3

      min-h-[40vh]
      max-h-[90vh]

      overflow-y-auto

      rounded-t-3xl sm:rounded-2xl
      flex flex-col
    "
  >



            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
            {/* Header */}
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
              <div className="space-y-5 px-1">

  {/* JOB TITLE */}
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
    <p className="text-xs text-gray-500 mb-1">Job Title</p>
    <p className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
      {formData.title}
    </p>
  </div>

  {/* DESCRIPTION */}
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
    <p className="text-xs text-gray-500 mb-1">Description</p>
    <p className="text-sm sm:text-base text-gray-800 dark:text-gray-300 leading-relaxed">
      {formData.description || "—"}
    </p>
  </div>

  {/* ASSIGNMENT */}
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
    <p className="text-sm font-semibold mb-3">Assignment</p>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {team.find((t) => t.id === formData.teamId)?.teamLeadName && (
        <div>
          <p className="text-xs text-gray-500">Team</p>
          <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">
            {team.find((t) => t.id === formData.teamId)?.teamLeadName}
          </p>
        </div>
      )}

      {userData.find((u) => u.id === formData.assignedUserId) && (
        <div>
          <p className="text-xs text-gray-500">User</p>
          <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">
            {
              userData.find(
                (u) => u.id === formData.assignedUserId
              ).firstName
            }{" "}
            {
              userData.find(
                (u) => u.id === formData.assignedUserId
              ).lastName
            }
          </p>
        </div>
      )}
    </div>
  </div>

  {/* TIME */}
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
    <p className="text-sm font-semibold mb-3">Schedule</p>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <p className="text-xs text-gray-500">Start Time</p>
        <p className="text-sm text-gray-800 dark:text-gray-300">
          {new Date(formData.start).toLocaleString()}
        </p>
      </div>

      <div>
        <p className="text-xs text-gray-500">End Time</p>
        <p className="text-sm text-gray-800 dark:text-gray-300">
          {new Date(formData.end).toLocaleString()}
        </p>
      </div>
    </div>
  </div>

  {/* STATUS */}
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm flex items-center justify-between">
    <p className="text-sm font-medium">Status</p>

    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      Completed
    </span>
  </div>

  {/* ACTION */}
  <div className="pt-4 border-t flex justify-end">
    <button
      onClick={() => {
        setShowModal(false);
        setEditingJobId(null);
      }}
      className="px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 w-full sm:w-auto"
    >
      Close
    </button>
  </div>

</div>

            ) : (
              /* -------------------- FORM VIEW -------------------- */
              <div className="h-[87vh]  flex flex-col">

            <form onSubmit={handleSubmit} className=" flex-1 overflow-y-auto px-1  sm:space-y-6">

  {/* ================= JOB CARD ================= */}
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm">
    <label className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2 block flex-1 overflow-y-auto px-1  sm:space-y-6">
      {editingJobId ? "Job" : "Select Job"}
    </label>

    <div className="relative">
      <input
        type="text"
        placeholder="Search job..."
        value={jobDropdownSearch}
        disabled={editingJobId}
        onChange={(e) => {
          setJobDropdownSearch(e.target.value);
          setDropdownOpen(true);
        }}
        onFocus={() => setDropdownOpen(true)}
        className="w-full px-4 py-3 rounded-xl border dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500"
      />

      {dropdownOpen && !editingJobId && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 rounded-xl border shadow max-h-56 overflow-y-auto">
          {jobOptions.map((job) => (
            <div
              key={job.id}
              onClick={() => {
                setJobDropdownSearch(job.title);
                setDropdownOpen(false);
                setFormData({
                  ...formData,
                  title: job.title,
                  description: job.description,
                  jobid: job.id,
                });
              }}
              className="px-4 py-3 border-b last:border-none hover:bg-blue-100 dark:hover:bg-blue-700 cursor-pointer"
            >
              <p className="font-medium">{job.title}</p>
              <p className="text-xs text-gray-500 truncate">{job.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>

  {/* ================= DESCRIPTION CARD ================= */}
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm">
    <label className="text-sm font-semibold mb-2 block">Description</label>
    <textarea
      rows={4}
      name="description"
      value={formData.description}
      onChange={handleChange}
      disabled={editingJobId}
      className="w-full px-4 py-3 rounded-xl border dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500"
      placeholder="Write job description..."
    />
  </div>

  {/* ================= ASSIGN SECTION ================= */}
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm ">

    <h3 className="font-semibold text-gray-800 dark:text-gray-200">
      Assignment
    </h3>

    {/* TEAM */}
    <div>
      <label className="text-sm mb-1 block">Assign to Team</label>
      <select
        value={formData.teamId}
        disabled={formData.assignedUserId !== 0}
        onChange={(e) =>
          setFormData({
            ...formData,
            teamId: Number(e.target.value),
            assignedUserId: 0,
          })
        }
        className="w-full px-4 py-3 rounded-xl border dark:bg-gray-700"
      >
        <option value={0}>Select Team</option>
        {team?.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name} - {t.teamLeadName}
          </option>
        ))}
      </select>

      {formData.teamId > 0 && editingJobId === null && (
        <button
          type="button"
          onClick={() => checkAvailability("team")}
          className="w-full mt-2 py-3 rounded-xl bg-blue-600 text-white"
        >
          Check Team Availability
        </button>
      )}
    </div>

    {/* USER */}
    <div>
      <label className="text-sm mb-1 block">Assign to User</label>
      <select
        value={formData.assignedUserId}
        disabled={formData.teamId !== 0}
        onChange={(e) =>
          setFormData({
            ...formData,
            assignedUserId: Number(e.target.value),
            teamId: 0,
          })
        }
        className="w-full px-4 py-3 rounded-xl border dark:bg-gray-700"
      >
        <option value={0}>Select User</option>
        {userData?.map((u) => (
          <option key={u.id} value={u.id}>
            {u.firstName} {u.lastName}
          </option>
        ))}
      </select>

      {formData.assignedUserId > 0 && editingJobId === null && (
        <button
          type="button"
          onClick={() => checkAvailability("user")}
          className="w-full mt-2 py-3 rounded-xl bg-green-600 text-white"
        >
          Check User Availability
        </button>
      )}
    </div>
  </div>

  {/* ================= DATE ================= */}
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm ">
    <div>
      <label className="text-sm mb-1 block">Start Time</label>
      <input
        type="datetime-local"
        name="start"
        value={formData.start}
        onChange={handleChange}
        className="w-full px-4 py-3 rounded-xl border dark:bg-gray-700"
      />
    </div>

    <div>
      <label className="text-sm mb-1 block">Estimated Hours</label>
      <input
        name="estimatedHours"
        value={formData.estimatedHours}
        onChange={handleChange}
        className="w-full px-4 py-3 rounded-xl border dark:bg-gray-700"
      />
    </div>
  </div>

  {/* ================= BOTTOM ACTION ================= */}
  <div className="sticky bottom-0 bg-white dark:bg-gray-900 p-4 border-t flex gap-3">
    <button
      type="button"
      onClick={() => setShowModal(false)}
      className="flex-1 py-3 rounded-xl border"
    >
      Cancel
    </button>

    <button
      type="submit"
      disabled={isloading}
      className="flex-1 py-3 rounded-xl bg-blue-600 text-white"
    >
      {isloading ? "Saving..." : "Save"}
    </button>
  </div>

</form>
</div>

            )}
          </div>
        </div>
      )}
    </div>
  );
}
