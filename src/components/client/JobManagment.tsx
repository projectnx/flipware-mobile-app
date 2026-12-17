import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  Filter,
  Eye,
  Edit,
  MapPin,
  Clock,
  User,
  Calendar,
  Download,
  MoreHorizontal,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Briefcase,
  Play,
  Pause,
  Square,
  Plus,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  DownloadCloud,
  Paperclip,
  View,
  ViewIcon,
  LucideView,
  Users,
  X,
  MessageSquare,
  DollarSign,
  UserCheck,
  Loader2,
  Star,
  StarHalf,
  MessageCircle,
  FileText,
  Edit2,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import TableSkeleton from "../../services/TableSkeleton";
import ModuleStatsTabs from "../../pages/ModulePage";
const tooltips = [
  "Terrible",
  "Bad",
  "Poor",
  "Average",
  "Ok",
  "Good",
  "Very Good",
  "Great",
  "Excellent",
  "Outstanding",
];

const StarRating = ({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
}) => {
  const [hover, setHover] = useState<number | null>(null);

  const activeValue = disabled ? value : (hover ?? value);

  const stars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; // 10 stars

  const getFillWidth = (star: number) => {
    if (activeValue >= star) return "100%";
    if (activeValue + 0.5 === star) return "50%";
    if (activeValue + 0.5 > star && activeValue < star) return "50%";
    return "0%";
  };

  return (
    <div
      className={`flex items-center gap-3 ${
        disabled ? "opacity-80 cursor-not-allowed" : ""
      }`}
    >
      <div className="flex gap-1">
        {stars.map((star) => (
          <div
            key={star}
            className={`relative w-7 h-7 ${
              disabled ? "cursor-not-allowed" : "cursor-pointer"
            }`}
            onMouseEnter={() => !disabled && setHover(star)}
            onMouseLeave={() => !disabled && setHover(null)}
            onClick={() => !disabled && onChange(star)}
          >
            {/* Gray Star */}
            <Star className="w-7 h-7 text-gray-300 absolute top-0 left-0" />

            {/* Yellow Fill */}
            <div
              className="absolute top-0 left-0 overflow-hidden"
              style={{ width: getFillWidth(star) }}
            >
              <Star className="w-7 h-7 text-yellow-400" />
            </div>
          </div>
        ))}
      </div>

      {/* Value */}
      <span className="text-sm text-gray-700">
        {activeValue.toFixed(1)} / 10
        {!disabled && hover && (
          <span className="ml-1 text-xs text-gray-500">
            ({tooltips[Math.ceil(hover) - 1]})
          </span>
        )}
      </span>
    </div>
  );
};

const VendorJobManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [Add, setShowModalAdd] = useState(false);
  const [categories, setCategory] = useState<any[]>([]);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [modalType, setModalType] = useState<
    "view" | "edit" | "add" | "document"
  >("view");
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [userData, setUser] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const { user, isLoading } = useAuth();
  const [vendorFilter, setVendorFilter] = useState(user?.vendorId || "all");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [jobstatus, setJobStatus] = useState([]);
  const [jobPrioriti, setJobPriorities] = useState([]);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [jobDoc, setJobDoc] = useState([]);
  const [openDoc, setOpenDoc] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isloading, setIsLoading] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isLoadingFeebback, setIsLoadingFeedback] = useState(false);
  const [showModalNotes, setShowModalNotes] = useState(false);
  const [notes, setNotes] = useState([]);
  const [loadingModel, setLoadingModel] = useState(false);
  const [feedback, setFeedback] = useState({
    onTimeRate: 0,
    costingRate: 0,
    professionalismRate: 0,
    comments: "",
     jobId: selectedJob?.id,
    vendorId: selectedJob?.vendorId,
    clientId: selectedJob?.clientId,
  });

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    coordinates: "", // You might fill this later from a map input
    categoryId: "",
    priority: "",
    dueDate: "",
    estimatedHours: "",
    vendorId: Number(user?.vendorId), // add vendor dropdown if needed
    teamId: "",
    assignedUserId: "",
    cost: "",
  });
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [addingNote, setAddingNote] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const notesEndRef = useRef(null);

  // Auto-scroll to latest note
  useEffect(() => {
    if (notesEndRef.current) {
      notesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [notes]);

  const closeModal = () => {
    setShowModalNotes(false);
    setNewNote("");
    setEditingNoteId(null);
  };
  const handleUpdateNote = async (noteId) => {
    const payload = {
      id: noteId,
      note: editingNoteText,
    };
    try {
      await apiService.updateNote(payload);
      setEditingNoteId(null);
      setEditingNoteText("");
      GetNotesList(); // refresh notes
    } catch (err) {
      console.error("Error updating note:", err);
    }
  };

  // Delete Note with confirmation
  const handleConfirmDelete = async () => {
    try {
      await apiService.deleteNote(noteToDelete);
      GetNotesList(); // refresh notes
      setShowConfirmModal(false);
      setNoteToDelete(null);
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmModal(false);
    setNoteToDelete(null);
  };
  const handleDeleteClick = (noteId) => {
    setNoteToDelete(noteId);
    setShowConfirmModal(true);
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    try {
      const payload = {
        jobId: selectedJob?.id,
        note: newNote,
      };
      setAddingNote(true);
      const response = await apiService?.AddNoteInJob(payload);
      GetNotesList();
      // ✅ Add new note to local state after successful API call
      setNewNote("");

      // Optional: show success message
      showSuccess("Note added successfully!");
    } catch (error) {
      console.error("Error adding note:", error);
      showError(
        error?.response?.data?.message ||
          "Failed to add note. Please try again.",
      );
    } finally {
      setAddingNote(false);
    }
  };

  useEffect(() => {
    if (showModalNotes && selectedJob) {
      GetNotesList();
    }
  }, [showModalNotes, selectedJob]);

  const GetNotesList = async () => {
    setLoadingNotes(true);
    try {
      const response = await apiService.getNotesListbyJobId(selectedJob?.id);

      // 📅 Sort in ascending order (oldest first)
      const sortedNotes = (response?.data || []).sort(
        (a, b) => new Date(a.addedOn) - new Date(b.addedOn),
      );

      setNotes(sortedNotes);
      return response;
    } catch (error) {
      console.error("Error fetching note list:", error.message || error);
      return null;
    } finally {
      setLoadingNotes(false);
    }
  };

  const handleAddAndView = async (user: any) => {
    setIsFeedbackOpen(true);

    if (user?.isRated === false) {
      // 👉 ADD MODE (NO API CALL)
      setModalType("add");
      setFeedback({
        onTimeRate: 0,
        costingRate: 0,
        professionalismRate: 0,
        comments: "",
        jobId: user?.id,
        vendorId: user?.vendorId,
        clientId: user?.clientId,
        customerId: user?.customerId

      });
      return;
    } else {
      // 👉 VIEW MODE (API CALL)
      setModalType("view");
      setLoadingModel(true);

      try {
        const response = await apiService.getJobRatingClientById(user?.id);
        setFeedback(response?.data);
      } catch (error) {
        console.error("Failed to fetch feedback:", error);
      } finally {
        setLoadingModel(false);
      }
    }
  };

  const handleViewDocument = (doc: any) => {
    const url = `${BASE_URL}/${doc.filePath}`;
    console.log("Opening doc:", url);
    setCurrentDoc({
      uri: url,
      fileType: doc.fileName.split(".").pop().toLowerCase(),
      fileName: doc.fileName,
      docType: doc?.docType,
    });
    setOpenDoc(true);
  };

   const handleFeeback = async () => {
    try {
      setIsLoadingFeedback(true);
      const data = {
        jobId: feedback?.jobId,
        vendorId: feedback?.vendorId,
        clientId: feedback?.clientId,
        customerId:feedback?.customerId,
        onTimeRate: feedback?.onTimeRate,
        costingRate: feedback?.costingRate,
        professionalismRate: feedback?.professionalismRate,
        comments: feedback?.comments,
      };

      const response = await apiService.FeedbackClinet(data);

      showSuccess("Thanks for rating the job.");
      GetJobList({
        Status: statusFilter,
        Priority: priorityFilter,
        VendorId: vendorFilter,
        Search: debouncedSearch,
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn,
        SortOrder: sortOrder,
      });
      setFeedback({
        jobId: 0,
        vendorId: 0,
        clientId: 0,
        customerId:0,
        onTimeRate: 0,
        costingRate: 0,
        professionalismRate: 0,
        comments: "",
      });
      setIsFeedbackOpen(false);
    } catch (error) {
      console.error("Error submitting feedback", error);
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Pending: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "Pending",
      },
      Assigned: {
        color: "bg-blue-100 text-blue-800",
        icon: User,
        text: "Assigned",
      },
      InProgress: {
        color: "bg-purple-100 text-purple-800",
        icon: AlertTriangle,
        text: "In Progress",
      },
      Completed: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Completed",
      },
      Cancelled: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Cancelled",
      },
      Rejected: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Rejected",
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || {
      color: "bg-gray-100 text-gray-800",
      icon: AlertTriangle, // default icon
      text: status || "Unknown",
    };

    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
  };
  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      Critical: {
        color:
          "bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-100 border border-red-300 dark:border-red-700",
        text: "Critical",
      },
      High: {
        color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
        text: "High",
      },
      Medium: {
        color:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
        text: "Medium",
      },
      Low: {
        color:
          "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
        text: "Low",
      },
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig] || {
      color: "bg-gray-100 text-gray-800",
      text: priority || "Unknown",
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${config.color}`}
      >
        {config.text}
      </span>
    );
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);

  const handleViewJob = (job: any) => {
    setModalType("view");
    GetJobDetail(job?.id);
    setShowModal(true);
  };

  const handleEditJob = (job: any) => {
    setModalType("edit");
    GetJobDetail(job?.id);
    setShowModal(true);
  };

  const handleAddJobDocument = async (job: any, doc: string) => {
    setModalType(doc); // set modal type
    setShowModal(true); // open modal
    await GetJobDetail(job?.id); // fetch job details
  };

  const removeFile = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files)); // store multiple files
    }
  };
  const GetCategroiesList = async () => {
    try {
      const response = await apiService.getserviceCategories();
      console.log("User List:", response?.data);
      setCategory(response?.data);
      setFiles([]);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetJobList = async ({
    Status,
    Priority,
    VendorId,

    Search,
    PageNumber,
    PageSize,
    SortColumn,
    SortOrder,
  }: {
    Status?: string;
    Priority?: string;
    VendorId?: string;

    Search?: string;
    PageNumber: number;
    PageSize: number;
    SortColumn: string;
    SortOrder: "asc" | "desc";
  }) => {
    try {
      setLoading(true);

      const filters: any = {};
      if (Status && Status !== "all") filters.Status = Status;
      if (Priority && Priority !== "all") filters.Priority = Priority;
      if (VendorId && VendorId !== "all") filters.VendorId = VendorId;

      if (Search?.trim()) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getClinetJObListById(user?.clientId);
      setJobs(response?.data || []);
      console.log("Jobs:", response?.data);
      setTotalCount(response?.data?.totalCount || 0);
      setLoading(false);

      return response;
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
      setLoading(false);

      return null;
    }
  };

  const GetJobprioritiesList = async () => {
    try {
      const response = await apiService.getJobpriorities();
      console.log("User List:", response?.data);
      setPriorities(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetUserbyVendorId = async () => {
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
  const GetTeambyVendorId = async () => {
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

  const handleStatusChange = (jobId: number, newStatus: string) => {
    // Update job status in the jobs array
    const updatedJobs = jobs.map((job) =>
      job.id === jobId
        ? {
            ...job,
            status: newStatus,
            progress:
              newStatus === "completed"
                ? 100
                : newStatus === "in_progress"
                  ? job.progress
                  : 0,
          }
        : job,
    );
    console.log("Updated jobs:", updatedJobs);
    // In a real app, this would make an API call
  };

  const handleUpdateProgress = (jobId: number, progress: number) => {
    console.log(`Updating job ${jobId} progress to ${progress}%`);
  };

  // const filteredJobs = jobs.filter((job) => {
  //   const matchesSearch =
  //     job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     job.location.toLowerCase().includes(searchTerm.toLowerCase());
  //   const matchesStatus = statusFilter === "all" || job.status === statusFilter;
  //   const matchesPriority =
  //     priorityFilter === "all" || job.priority === priorityFilter;
  //   return matchesSearch && matchesStatus && matchesPriority;
  // });
  const handleSaveDocument = async () => {
    if (!files.length) return;

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file); // multiple files under "files"
    });

    try {
      setUploadLoading(true);
      const res = await apiService.uploadJobdocument(formData, selectedJob.id); // 👈 await here
      console.log("Uploaded:", res);
      setShowAddModal(false);
      showSuccess("Document uploaded successfully!");
      await GetJobDocumentDetail(selectedJob.id);
      setUploadLoading(false);
      setFiles([]);
    } catch (err) {
      console.error("Upload failed", err);
      setUploadLoading(false);
      showError("Failed to upload document");
    }
  };

  const handleAddJob = () => {
    setModalType("add");
    setShowModalAdd(true);
  };

  const GetJobStatusList = async () => {
    try {
      const response = await apiService.getjobStatus();
      console.log("status:", response);
      setJobStatus(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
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

  const GetJobDetail = async (id: number) => {
    try {
      setDocLoading(true);
      const response = await apiService.getJobById(id);
      console.log("User priopriti:", response);
      setSelectedJob(response?.data);

      await GetJobDocumentDetail(id);

      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    } finally {
      setDocLoading(false);
    }
  };

  const GetJobDocumentDetail = async (id: number) => {
    try {
      const response = await apiService.getJobDocumentById(id);
      console.log("User priopriti:", response);
      setJobDoc(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    GetJobStatusList();
    GetJobProritiesList();
    GetCategroiesList();
    GetJobprioritiesList();
    // GetUserbyVendorId();
    // GetTeambyVendorId();
  }, []);

  useEffect(() => {
    GetJobList({
      Status: statusFilter,
      Priority: priorityFilter,
      VendorId: vendorFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  }, [
    statusFilter,
    priorityFilter,
    vendorFilter,

    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // toggle asc/desc
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc"); // default when switching column
    }

    // refetch data with updated sorting
    GetJobList({
      Status: statusFilter,
      Priority: priorityFilter,
      VendorId: vendorFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
       <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Management</h1>
          <p className="text-gray-600">
            Track job details, progress status, and client updates
          </p>
        </div>
      </div>

      <div className="mt-4">
        <ModuleStatsTabs moduleId={5} />
      </div>

      {/* ================= MAIN BODY ================= */}
      {loading ? (
        <div className="mt-4">
          <TableSkeleton rows={7} columns={7} />
        </div>
      ) : (
      
     <div className="mt-4 space-y-4">
              {/* ================= FILTERS CARD ================= */}
              <div className="bg-white dark:bg-gray-950 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex flex-col gap-3">
                    {/* Search */}
                    <div className="w-full">
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search jobs..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="
                          w-full
                          pl-11 pr-4 py-3
                          rounded-2xl
                          border border-gray-200 dark:border-gray-700
                          bg-white dark:bg-gray-900
                          text-gray-900 dark:text-white
                          placeholder:text-gray-400
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent
                          text-sm
                          transition
                        "
                        />
                      </div>
                    </div>
    
                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="
                          w-full sm:w-auto
                          px-4 py-3
                          rounded-2xl
                          border border-gray-200 dark:border-gray-700
                          bg-white dark:bg-gray-900
                          text-gray-800 dark:text-white
                          text-sm
                          focus:ring-2 focus:ring-blue-500
                          transition
                        "
                        >
                          <option value="all">All Status</option>
                          {jobstatus?.map((role) => (
                            <option key={role?.id} value={role?.id}>
                              {role?.name}
                            </option>
                          ))}
                        </select>
    
                        <select
                          value={priorityFilter}
                          onChange={(e) => setPriorityFilter(e.target.value)}
                          className="
                          w-full sm:w-auto
                          px-4 py-3
                          rounded-2xl
                          border border-gray-200 dark:border-gray-700
                          bg-white dark:bg-gray-900
                          text-gray-800 dark:text-white
                          text-sm
                          focus:ring-2 focus:ring-blue-500
                          transition
                        "
                        >
                          <option value="all">All Priority</option>
                          {jobPrioriti?.map((role) => (
                            <option key={role?.id} value={role?.id}>
                              {role?.name}
                            </option>
                          ))}
                        </select>
                      </div>
    
                      <button
                        className="
                        mt-2 sm:mt-0
                        inline-flex items-center justify-center
                        gap-2
                        px-4 py-3
                        rounded-2xl
                        bg-gray-100 dark:bg-gray-900
                        text-gray-700 dark:text-gray-200
                        border border-gray-200 dark:border-gray-800
                        hover:bg-gray-200 dark:hover:bg-gray-800
                        font-medium text-sm
                        transition
                      "
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </button>
                    </div>
                  </div>
                </div>
    
                {/* ================= LIST (APK STYLE) ================= */}
                <div className="p-4 sm:p-6">
                  {jobs?.length > 0 ? (
                    <>
                      {/* ===== Desktop Table (md+) ===== */}
                      <div className="hidden md:block">
                        <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
                          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                              <tr>
                                {[
                                  { key: "title", label: "Job" },
                                  { key: "location", label: "Location" },
                                  { key: "priorityName", label: "Priority" },
                                  { key: "statusName", label: "Status" },
                                  { key: "assignedTo", label: "Assigned To" },
                                  { key: "progress", label: "Progress" },
                                  { key: "dueDate", label: "Due Date" },
                                ].map((col) => (
                                  <th
                                    key={col.key}
                                    onClick={() => handleSort(col.key)}
                                    className="
                                    px-6 py-3 text-left text-xs font-semibold
                                    text-gray-500 dark:text-gray-300 uppercase tracking-wider
                                    cursor-pointer select-none
                                  "
                                  >
                                    <div className="flex items-center gap-1">
                                      {col.label}
                                      {sortColumn === col.key && (
                                        <span className="ml-1 text-[10px]">
                                          {sortOrder === "asc" ? "▲" : "▼"}
                                        </span>
                                      )}
                                    </div>
                                  </th>
                                ))}
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                  Actions
                                </th>
                              </tr>
                            </thead>
    
                            <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-100 dark:divide-gray-800">
                              {jobs?.map((job) => (
                                <tr
                                  key={job.id}
                                  className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                                >
                                  <td className="px-6 py-4">
                                    <div>
                                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {job.title}
                                      </div>
                                      <div className="text-xs text-gray-500 truncate max-w-xs">
                                        #{job.jobNumber}
                                      </div>
                                    </div>
                                  </td>
    
                                  <td className="px-6 py-4">
                                    <div className="flex items-center text-sm text-gray-900 dark:text-white max-w-xs">
                                      <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                                      <span className="truncate max-w-xs">
                                        {job.location}
                                      </span>
                                    </div>
                                  </td>
    
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    {getPriorityBadge(job.priorityName)}
                                  </td>
    
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    {getStatusBadge(job.statusName)}
                                  </td>
    
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900 dark:text-white">
                                      {job.assignedUserName
                                        ? job.assignedUserName
                                        : job?.teamName || "Not yet"}
                                    </div>
                                    {job.team && (
                                      <div className="text-xs text-gray-500">
                                        {job.team}
                                      </div>
                                    )}
                                  </td>
    
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    {job.progress ? (
                                      <div className="flex items-center">
                                        <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2 mr-2">
                                          <div
                                            className="bg-green-600 h-2 rounded-full"
                                            style={{
                                              width: `${job.progress ? job.progress : 0}%`,
                                            }}
                                          />
                                        </div>
                                        <span className="text-xs text-gray-600 dark:text-gray-300">
                                          {job.progress}%
                                        </span>
                                      </div>
                                    ) : (
                                      <div className="text-xs text-gray-500">
                                        Not yet
                                      </div>
                                    )}
                                  </td>
    
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900 dark:text-white">
                                      {job.dueDate ? (
                                        <>
                                          <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                                          {new Date(job.dueDate).toLocaleDateString()}
                                        </>
                                      ) : (
                                        "N/A"
                                      )}
                                    </div>
                                  </td>
    
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center space-x-2">
                                      <button
                                        onClick={() => handleViewJob(job)}
                                        className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                                        title="View"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
    
                                      <button
                                        onClick={() => handleAddJobDocument(job, "document")}
                                        className="p-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
                                        title="Document"
                                      >
                                        <Paperclip className="w-4 h-4" />
                                      </button>
    
                                      <button
                                        onClick={() => {
                                          setShowModalNotes(true);
                                          setSelectedJob(job);
                                        }}
                                        className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                                        title="Notes"
                                      >
                                        <FileText className="w-4 h-4" />
                                      </button>
    
                                      <button
                                        onClick={() => {
                                          setIsOpen(true);
                                          setSelectedJob(job);
                                          setStatus(job?.status);
                                          setProgress(job?.progress === null ? 0 : job?.progress);
                                        }}
                                        className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                                        title="Status"
                                      >
                                        <AlertCircle className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
    
                      {/* ===== Mobile APK Cards (below md) ===== */}
                      <div className="md:hidden space-y-3">
                        {jobs?.map((job) => (
                          <div
                            key={job.id}
                            className="
                            rounded-3xl
                            border border-gray-200 dark:border-gray-800
                            bg-white dark:bg-gray-950
                            shadow-sm
                            p-4
                          "
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                  {job.title}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 truncate">
                                  #{job.jobNumber} 
                                </p>
                              </div>
    
                              <div className="shrink-0 flex items-center gap-2">
                                <button
                                  onClick={() => handleViewJob(job)}
                                  className="p-2 rounded-2xl bg-blue-50 text-blue-600"
                                  title="View"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
    
                                <button
                                  onClick={() => handleAddJobDocument(job, "document")}
                                  className="p-2 rounded-2xl bg-gray-100 text-gray-700"
                                  title="Document"
                                >
                                  <Paperclip className="w-4 h-4" />
                                </button>
    
                                <button
                                  onClick={() => {
                                    setIsOpen(true);
                                    setSelectedJob(job);
                                    setStatus(job?.status);
                                    setProgress(job?.progress === null ? 0 : job?.progress);
                                  }}
                                  className="p-2 rounded-2xl bg-indigo-50 text-indigo-600"
                                  title="Status"
                                >
                                  <AlertCircle className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
    
                            <div className="mt-3 space-y-2 text-sm">
                              <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                <span className="truncate">{job.location}</span>
                              </div>
    
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-gray-500">Priority</span>
                                {getPriorityBadge(job.priorityName)}
                              </div>
    
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-gray-500">Status</span>
                                {getStatusBadge(job.statusName)}
                              </div>
    
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-gray-500">Assigned</span>
                                <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {job.assignedUserName
                                    ? job.assignedUserName
                                    : job?.teamName || "Not yet"}
                                </span>
                              </div>
    
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-gray-500">Due</span>
                                <span className="text-sm text-gray-900 dark:text-white">
                                  {job.dueDate ? new Date(job.dueDate).toLocaleDateString() : "N/A"}
                                </span>
                              </div>
    
                              <div className="pt-2">
                                {job.progress ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                                      <div
                                        className="bg-green-600 h-2 rounded-full"
                                        style={{ width: `${job.progress}%` }}
                                      />
                                    </div>
                                    <span className="text-xs text-gray-600 dark:text-gray-300">
                                      {job.progress}%
                                    </span>
                                  </div>
                                ) : (
                                  <p className="text-xs text-gray-500">Progress: Not yet</p>
                                )}
                              </div>
    
                              <div className="pt-2">
                                <button
                                  onClick={() => {
                                    setShowModalNotes(true);
                                    setSelectedJob(job);
                                  }}
                                  className="
                                  w-full
                                  px-4 py-2.5
                                  rounded-2xl
                                  bg-blue-600 hover:bg-blue-700
                                  text-white
                                  text-sm font-medium
                                  transition
                                  flex items-center justify-center gap-2
                                "
                                >
                                  <FileText className="w-4 h-4" />
                                  Notes
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                      <Users className="w-7 h-7 mb-2" />
                      <p className="text-sm">No jobs found</p>
                    </div>
                  )}
                </div>
    
                {/* ================= PAGINATION ================= */}
                <div className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-4 sm:px-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">
                      Showing{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {(pageNumber - 1) * pageSize + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {Math.min(pageNumber * pageSize, totalCount)}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {totalCount}
                      </span>{" "}
                      results
                    </p>
    
                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
                      <button
                        onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                        disabled={pageNumber === 1}
                        className="
                        px-4 py-2
                        rounded-2xl
                        border border-gray-200 dark:border-gray-800
                        bg-white dark:bg-gray-900
                        text-gray-700 dark:text-gray-200
                        hover:bg-gray-50 dark:hover:bg-gray-800
                        disabled:opacity-50
                        text-sm font-medium
                        transition
                      "
                      >
                        Prev
                      </button>
    
                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: Math.ceil(totalCount / pageSize) },
                          (_, i) => i + 1
                        )
                          .slice(Math.max(0, pageNumber - 3), pageNumber + 2)
                          .map((num) => (
                            <button
                              key={num}
                              onClick={() => setPageNumber(num)}
                              className={`
                              px-3 py-2
                              rounded-2xl
                              text-sm font-medium
                              transition
                              ${pageNumber === num
                                  ? "bg-blue-600 text-white"
                                  : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                                }
                            `}
                            >
                              {num}
                            </button>
                          ))}
                      </div>
    
                      <button
                        onClick={() =>
                          setPageNumber((prev) =>
                            prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
                          )
                        }
                        disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                        className="
                        px-4 py-2
                        rounded-2xl
                        border border-gray-200 dark:border-gray-800
                        bg-white dark:bg-gray-900
                        text-gray-700 dark:text-gray-200
                        hover:bg-gray-50 dark:hover:bg-gray-800
                        disabled:opacity-50
                        text-sm font-medium
                        transition
                      "
                      >
                        Next
                      </button>
    
                      <select
                        value={pageSize}
                        onChange={(e) => {
                          setPageNumber(1);
                          setPageSize(Number(e.target.value));
                        }}
                        className="
                        ml-1
                        px-3 py-2
                        rounded-2xl
                        border border-gray-200 dark:border-gray-800
                        bg-white dark:bg-gray-900
                        text-gray-700 dark:text-gray-200
                        text-sm
                        focus:ring-2 focus:ring-blue-500
                      "
                      >
                        <option value={5}>5 / page</option>
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
      )}
      {/* Job Modal */}
      {showModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-950 sm:max-h-[90vh] sm:rounded-3xl">
            {/* Header */}
            <div className="sticky top-0 z-10 border-b border-gray-100 bg-white px-4 pb-3 pt-2 dark:border-gray-800 dark:bg-gray-950 sm:px-6 sm:py-4">
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
              <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {modalType === "view"
                  ? "Job Details"
                  : modalType === "edit"
                    ? "Update Job"
                    : "Documents"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                aria-label="Close job details"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition active:scale-95 dark:bg-gray-800 dark:text-gray-200"
              >
                ×
              </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50/70 p-4 dark:bg-gray-900/40 sm:space-y-6 sm:p-6">
              {/* Job & Assignment Info */}

              <div className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 gap-3 sm:gap-6 md:grid-cols-2">
                  {/* Job Info */}
                  {(modalType === "view" ||
                    modalType === "edit" ||
                    modalType === "document") && (
                    <>
                      {/* Job Information */}
                      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                        <h4 className="mb-3 text-base font-semibold text-gray-900 dark:text-white sm:text-lg">
                          Job Information
                        </h4>
                        <div className="space-y-3 text-sm text-gray-700 dark:text-gray-200">
                          <div>
                            <strong>Title:</strong>{" "}
                            <span className="text-gray-900">
                              {selectedJob.title}
                            </span>
                          </div>

                          <div>
                            <strong>Category:</strong> {selectedJob.category}
                          </div>

                          <div>
                            <strong>Priority:</strong>{" "}
                            {getPriorityBadge(selectedJob.priorityName)}
                          </div>

                          <div>
                            <strong>Status:</strong>{" "}
                            {getStatusBadge(selectedJob.statusName)}
                          </div>
                          <div>
                            <strong>Vendor Name:</strong>{" "}
                            {selectedJob.vendorName}
                          </div>
                        </div>
                      </div>

                      {/* Assignment */}
                      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                        <h4 className="mb-3 text-base font-semibold text-gray-900 dark:text-white sm:text-lg">
                          Assignment
                        </h4>
                        <div className="space-y-3 text-sm text-gray-700 dark:text-gray-200">
                          <div>
                            <strong>Assigned To:</strong>{" "}
                            {selectedJob.teamName
                              ? selectedJob.teamName
                              : selectedJob.assignedUserName || "Not yet"}
                          </div>

                          <div>
                            <strong>Team:</strong> {selectedJob.team}
                          </div>

                          <div>
                            <strong>Due Date:</strong>{" "}
                            {selectedJob.dueDate
                              ? new Date(
                                  selectedJob.dueDate,
                                ).toLocaleDateString()
                              : "N/A"}
                          </div>

                          <div>
                            <strong>Progress:</strong> {selectedJob.progress}%
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                {(modalType === "view" || modalType === "edit") && (
                  <>
                    {/* Description */}
                    {/* Description */}
                    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                      <h4 className="mb-2 text-base font-semibold text-gray-900 dark:text-white sm:text-lg">
                        Description
                      </h4>
                      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">
                        {selectedJob.description}
                      </p>
                    </div>

                    {/* Location */}
                    <div className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                      <span className="text-sm text-gray-700 dark:text-gray-200">
                        {selectedJob.location}
                      </span>
                    </div>

                    {/* Time, Cost, Dates */}
                    <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
                      {/* Time Tracking */}
                      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Time Tracking
                        </h4>
                        <div className="text-gray-700 text-sm">
                          <div>Estimated: {selectedJob.estimatedHours}h</div>

                          <div>Actual: {selectedJob.actualHours}h</div>
                        </div>
                      </div>

                      {/* Cost */}
                      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Cost
                        </h4>

                        {/* Main Cost */}
                        <div className="text-gray-700 text-sm">
                          {user?.currencySymbol}{" "}
                          {selectedJob?.cost?.toLocaleString() || 0}
                        </div>

                        {/* Converted Cost */}
                        {selectedJob?.convertedCost ? (
                          <div className="text-xs text-gray-500 mt-1">
                            {user?.MainCurrencySymbol}{" "}
                            {selectedJob.convertedCost.toLocaleString()}
                          </div>
                        ) : null}
                      </div>

                      {/* Dates */}
                      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Dates
                        </h4>
                        <div className="text-gray-700 text-sm space-y-1">
                          <div>
                            <strong>Created:</strong>{" "}
                            {new Date(
                              selectedJob.createdDate,
                            ).toLocaleDateString()}
                          </div>

                          <div>
                            <strong>Due:</strong>{" "}
                            {new Date(selectedJob.dueDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Documents Section */}
              {modalType === "document" && (
                <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:space-y-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">Documents</h4>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                    >
                      + Add Document
                    </button>
                  </div>

                  {/* Documents Table */}
                  <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100 sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Document Name
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Upload Date
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            uploadedByUserName
                          </th>
                          <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {docLoading ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-6">
                              <div className="flex flex-col items-center justify-center gap-2 w-full">
                                {/* Spinner with text */}
                                <div className="flex items-center gap-3">
                                  <svg
                                    className="animate-spin h-5 w-5 text-blue-600"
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
                                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                    ></path>
                                  </svg>
                                  <span className="text-sm font-medium">
                                    Loading documents...
                                  </span>
                                </div>

                                {/* Example file name */}
                              </div>
                            </td>
                          </tr>
                        ) : (jobDoc ?? []).length > 0 ? (
                          jobDoc.map((doc: any, idx: number) => (
                            <tr
                              key={idx}
                              className="hover:bg-gray-50 transition-colors duration-150"
                            >
                              <td className="px-4 py-2 text-sm text-gray-800">
                                {doc.fileName}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-800">
                                {new Date(doc.uploadedAt).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-800">
                                {doc.uploadedByUserName}
                              </td>
                              <td className="px-4 py-2 text-center">
                                <button
                                  onClick={() => handleViewDocument(doc)}
                                  className="text-blue-600 hover:text-blue-800"
                                  title="View Document"
                                >
                                  <Eye />
                                </button>
                                <button
                                  onClick={() => setIsFeedbackOpen(true)}
                                  className="text-green-600 hover:text-green-800 ml-3"
                                  title="Give Feedback"
                                >
                                  <MessageSquare />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={4}
                              className="px-4 py-3 text-sm text-gray-500 text-center"
                            >
                              No documents uploaded yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Edit Progress */}
              {modalType === "edit" && (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                  <h4 className="font-medium text-gray-900 mb-3">
                    Update Progress
                  </h4>
                  <div className="flex items-center space-x-4">
                    <label className="text-sm text-gray-700">Progress:</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={selectedJob?.progress || 0}
                      className="flex-1"
                      onChange={(e) =>
                        handleUpdateProgress(
                          selectedJob?.id,
                          parseInt(e.target.value),
                        )
                      }
                    />
                    <span className="text-sm text-gray-600 min-w-[3rem]">
                      {selectedJob?.progress || 0}%
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 z-10 flex gap-3 border-t border-gray-100 bg-white p-4 dark:border-gray-800 dark:bg-gray-950 sm:justify-end sm:px-6 sm:py-3">
              <button
                onClick={() => setShowModal(false)}
                className="h-12 flex-1 rounded-2xl border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition active:scale-[0.98] dark:border-gray-700 dark:text-gray-100 sm:h-10 sm:flex-none"
              >
                Close
              </button>
              {modalType === "edit" && (
                <button className="h-12 flex-1 rounded-2xl bg-green-600 px-5 text-sm font-semibold text-white transition active:scale-[0.98] sm:h-10 sm:flex-none">
                  Update Job
                </button>
              )}
            </div>
          </div>

          {/* Add Document Modal */}
          {showAddModal && (
            <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
              <div
                className="absolute inset-0 bg-black opacity-50"
                onClick={() => setShowAddModal(false)}
              ></div>

              <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md p-6 z-[70]">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Add Document
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Upload Files
                    </label>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="w-full mt-2 p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />

                    {files.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {files.map((file, idx) => (
                          <li
                            key={idx}
                            className="flex items-center justify-between p-2 border border-gray-200 rounded-md shadow-sm hover:bg-gray-50"
                          >
                            <span className="truncate">{file.name}</span>
                            <button
                              type="button"
                              onClick={() => removeFile(idx)}
                              className="ml-3 text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <X className="h-5 w-5" />{" "}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                <div className="flex justify-end space-x-2 mt-6">
                  <button
                    onClick={() => setShowAddModal(false)}
                    disabled={uploadLoading}
                    className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg text-sm hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveDocument}
                    disabled={uploadLoading}
                    className={`px-4 py-2 rounded-lg text-sm text-white ${
                      uploadLoading
                        ? "bg-blue-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {uploadLoading ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Document Preview Modal */}
          {openDoc && currentDoc && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm transition-opacity duration-300 sm:items-center sm:p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col animate-fadeIn border border-gray-200">
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200  rounded-t-2xl">
                  <div className="flex items-center gap-3">
                    <span className="text-white text-2xl">📄</span>
                    <div>
                      <h3 className="text-lg font-semibold">
                        Document Preview
                      </h3>
                      <span className="text-sm">{currentDoc?.docType}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setOpenDoc(false)}
                    className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-hidden bg-gray-50">
                  {/\.(jpg|jpeg|png|gif)$/i.test(currentDoc?.uri) ? (
                    <img
                      src={currentDoc.uri}
                      alt="Document Preview"
                      className="w-full h-full object-contain"
                    />
                  ) : /\.(pdf)$/i.test(currentDoc?.uri) ? (
                    <iframe
                      src={currentDoc?.uri}
                      title="PDF Preview"
                      className="w-full h-full"
                    />
                  ) : /\.(doc|docx)$/i.test(currentDoc?.uri) ? (
                    <iframe
                      src={`http://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                        currentDoc?.uri,
                      )}`}
                      title="Word Preview"
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      ⚠️ Preview not available
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50 rounded-b-2xl">
                  <button
                    onClick={() => setOpenDoc(false)}
                    className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => void openOrDownloadDocument(currentDoc?.uri, currentDoc?.fileName)}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    Open in New Tab
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {isFeedbackOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            {/* HEADER */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-4 text-center">
              <h2 className="text-lg font-semibold text-white">
                {modalType === "view"
                  ? "⭐ Vendor Feedback"
                  : "✨ Rate the Vendor Service"}
              </h2>
            </div>

            {/* BODY */}
            <div className="p-6">
              {loadingModel ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                </div>
              ) : (
                <>
                  {/* On Time */}
                  <div className="mb-6">
                    <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-500" /> On Time
                    </label>
                    <StarRating
                      value={feedback.onTimeRate}
                      disabled={modalType === "view"}
                      onChange={(val) =>
                        modalType !== "view" &&
                        setFeedback({ ...feedback, onTimeRate: val })
                      }
                    />
                  </div>

                  {/* Costing */}
                  <div className="mb-6">
                    <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-500" /> Costing
                    </label>
                    <StarRating
                      value={feedback.costingRate}
                      disabled={modalType === "view"}
                      onChange={(val) =>
                        modalType !== "view" &&
                        setFeedback({ ...feedback, costingRate: val })
                      }
                    />
                  </div>

                  {/* Professionalism */}
                  <div className="mb-6">
                    <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-purple-500" />
                      Professionalism
                    </label>
                    <StarRating
                      value={feedback.professionalismRate}
                      disabled={modalType === "view"}
                      onChange={(val) =>
                        modalType !== "view" &&
                        setFeedback({ ...feedback, professionalismRate: val })
                      }
                    />
                  </div>

                  {/* Comments */}
                  <div className="mb-6">
                    <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-orange-500" />
                      Comments
                    </label>
                    <textarea
                      value={feedback.comments}
                      readOnly={modalType === "view"}
                      onChange={(e) =>
                        modalType !== "view" &&
                        setFeedback({ ...feedback, comments: e.target.value })
                      }
                      rows={3}
                      placeholder="Write your feedback..."
                      className={`w-full border rounded-lg px-3 py-2 shadow-sm
                  ${
                    modalType === "view"
                      ? "bg-gray-100 cursor-not-allowed"
                      : "focus:ring-2 focus:ring-indigo-500"
                  }`}
                    />
                  </div>

                  {/* BUTTONS */}
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => setIsFeedbackOpen(false)}
                      className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100"
                    >
                      {modalType === "view" ? "Close" : "Cancel"}
                    </button>

                    {modalType === "add" && (
                      <button
                        onClick={handleFeeback}
                        disabled={isLoadingFeebback}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50"
                      >
                        {isLoadingFeebback && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Submit
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showModalNotes && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-xl rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300">
            {/* Header */}
            <div className="flex justify-between items-center px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white">
              <div>
                <h2 className="text-lg font-semibold">Notes</h2>
                <p className="text-xs opacity-80">
                  {notes?.length || 0} total notes
                </p>
              </div>
              <button
                onClick={closeModal}
                className="hover:bg-white/20 p-2 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Notes List */}
            <div className="flex flex-col gap-4 p-5 max-h-[420px] overflow-y-auto custom-scrollbar bg-gray-50 dark:bg-gray-800">
              {loadingNotes ? (
                [...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-12 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"
                  ></div>
                ))
              ) : notes?.length ? (
                notes.map((note) => {
                  const isCurrentUser = note.isEditable;
                  const isEditing = editingNoteId === note.id;
                  return (
                    <div
                      key={note.id}
                      className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isCurrentUser && (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold shadow-md">
                          {note.addedByUserName?.charAt(0)?.toUpperCase()}
                        </div>
                      )}

                      <div
                        className={`relative max-w-sm group ${isCurrentUser ? "ml-auto" : "mr-auto"}`}
                      >
                        {isEditing ? (
                          <div className="p-3 bg-gray-100 dark:bg-gray-700 border-5 border-gray-700 rounded-2xl shadow-sm space-y-2 ">
                            <textarea
                              value={editingNoteText}
                              onChange={(e) =>
                                setEditingNoteText(e.target.value)
                              }
                              className="w-full max-w-[240px] sm:w-60 h-24 text-sm text-gray-800 dark:text-gray-100 bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setEditingNoteId(null)}
                                className="px-3 py-1 text-xs bg-gray-300 dark:bg-gray-600 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleUpdateNote(note.id)}
                                className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`p-4 rounded-2xl shadow-md relative transition-transform duration-200 hover:scale-[1.02]
                        ${
                          isCurrentUser
                            ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-br-none"
                            : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-600 rounded-bl-none"
                        }`}
                          >
                            <p
                              className={`text-sm leading-relaxed whitespace-pre-wrap ${isCurrentUser ? "mt-2 w-full max-w-[240px] sm:w-60" : ""}`}
                            >
                              {note.note}
                            </p>

                            <div
                              className={`flex justify-between text-xs mt-2 ${isCurrentUser ? "text-blue-100" : "text-gray-500 dark:text-gray-300"}`}
                            >
                              <span className="truncate max-w-[120px] font-medium">
                                {note.addedByUserName}
                              </span>
                              <span>
                                {formatDistanceToNow(new Date(note.addedOn))}{" "}
                                ago
                              </span>
                            </div>

                            {isCurrentUser && (
                              <div className="absolute top-2 right-2 flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => {
                                    setEditingNoteId(note.id);
                                    setEditingNoteText(note.note);
                                  }}
                                  className="p-1 bg-white/20 rounded-full hover:bg-white/30"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3 h-3 text-white" />
                                </button>
                                <button
                                  onClick={() => handleDeleteClick(note.id)}
                                  className="p-1 bg-red-500/20 rounded-full hover:bg-red-500/40"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3 h-3 text-white" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {isCurrentUser && !isEditing && (
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-semibold shadow-md">
                          {note.addedByUserName?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 dark:text-gray-300 text-sm text-center py-6">
                  No notes yet. Add one below ✨
                </p>
              )}
              <div ref={notesEndRef}></div>
            </div>

            {/* Add Note Input */}
            <div className="flex items-center gap-2 px-5 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Write a note..."
                disabled={addingNote}
                className="flex-1 px-4 py-2 rounded-full bg-white dark:bg-gray-700 text-sm text-gray-700 dark:text-white border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none"
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  !addingNote &&
                  newNote.trim() &&
                  handleAddNote()
                }
              />
              <button
                onClick={handleAddNote}
                disabled={addingNote || !newNote.trim()}
                className={`px-5 py-2 rounded-full text-sm font-medium shadow transition
            ${
              addingNote
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
              >
                {addingNote ? "Adding..." : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm transform transition-all duration-300 border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                Confirm Delete
              </h2>
              <button
                onClick={handleCancelDelete}
                className="hover:bg-gray-100 dark:hover:bg-gray-800 p-1.5 rounded-full transition"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-300" />
              </button>
            </div>

            {/* Content */}
            <div className="px-5 py-6 text-center">
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-6">
                Are you sure you want to delete this note? This action cannot be
                undone.
              </p>

              {/* Action Buttons */}
              <div className="flex justify-center gap-3">
                <button
                  onClick={handleCancelDelete}
                  className="px-5 py-2.5 rounded-full text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-5 py-2.5 rounded-full text-sm font-medium bg-red-600 text-white hover:bg-red-700 shadow-md transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorJobManagement;
