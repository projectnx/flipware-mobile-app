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
  RemoveFormatting,
  X,
  MessageSquare,
  FileText,
  Edit2,
  Trash2,
  AlertCircle,
  LucideMapPinned,
  LocateFixed,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "react-router-dom";
import LocationPickerModal from "../Model/MaplocationModel";
import TableSkeleton from "../../services/TableSkeleton";

const JobManagement = () => {
  const { state } = useLocation();

  const [loadingBtn, setLoadingbtn] = useState(false);
  const [searchTerm, setSearchTerm] = useState(state?.query || "");
  const [statusFilter, setStatusFilter] = useState(state?.status || "all");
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
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState(state?.query || "");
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
  const [vendor, setVendor] = useState<any>([]);
  const [isloading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [notees, setNotees] = useState("");
  const [activeBranch, setActiveBranch] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    coordinates: "", // You might fill this later from a map input
    categoryId: "",
    priority: "",
    dueDate: "",
    estimatedHours: "",
    teamId: "",
    vendorId: "",
    assignedUserId: "",
    cost: "",
  });
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [addingNote, setAddingNote] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [showModalNotes, setShowModalNotes] = useState(false);
  const [notes, setNotes] = useState([]);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const notesEndRef = useRef(null);
  const { user, isLoading } = useAuth();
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

  const getActiveBranchList = async () => {
    try {
       const list = await apiService.getActiveBranchByTenant(
              user?.tenantId,
            );
      setActiveBranch(list || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  React.useEffect(() => {
    if (selectedLocation?.length) {
      setFormData({
        ...formData,
        latitude: selectedLocation[0],
        longitude: selectedLocation[1],
      });
    }
  }, [selectedLocation]);

  useEffect(() => {
     if (formData.latitude && formData.longitude) {
       fetch(
         `https://nominatim.openstreetmap.org/reverse?lat=${formData.latitude}&lon=${formData.longitude}&format=json`,
       )
         .then((res) => res.json())
         .then((data) => {
           setFormData({
             ...formData,
             location: data.display_name || "Address not found",
           });
         })
         .catch(() => console.log("Unable to fetch address"));
     }
   }, [formData.latitude, formData.longitude]);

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

  const handleDeleteClick = (noteId) => {
    setNoteToDelete(noteId);
    setShowConfirmModal(true);
  };

  const handleCancelDelete = () => {
    setShowConfirmModal(false);
    setNoteToDelete(null);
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

  useEffect(() => {
    if (showModalNotes && selectedJob) {
      GetNotesList();
    }
  }, [showModalNotes, selectedJob]);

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

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Pending: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "Pending",
      },
      Accepted: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Accepted",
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
      color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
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
    setSelectedJob(job);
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

  const GetVendorList = async () => {
    try {
      const response = await apiService.getAllVendors();
      console.log("User List:", response?.data);
      setVendor(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetJobList = async ({
    Status,
    Priority,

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
      if (user?.userRoleName === "SuperAdmin" && Status && Status !== "all")
        filters.Status = Status;
      if (user?.userRoleName === "SuperAdmin" && Priority && Priority !== "all")
        filters.Priority = Priority;

      if (user?.userRoleName === "SuperAdmin" && Search?.trim())
        filters.Search = debouncedSearch.trim();
      if (user?.userRoleName === "SuperAdmin" && PageNumber)
        filters.PageNumber = PageNumber;
      if (user?.userRoleName === "SuperAdmin" && PageSize)
        filters.PageSize = PageSize;
      if (user?.userRoleName === "SuperAdmin" && SortColumn)
        filters.SortColumn = SortColumn;
      if (user?.userRoleName === "SuperAdmin" && SortOrder)
        filters.SortOrder = SortOrder;
      if (user?.userRoleName !== "SuperAdmin") filters.UserId = user?.id;

      const response = await apiService.getCustomerById(user?.customerId);

      setJobs(
        user?.userRoleName !== "SuperAdmin"
          ? response?.data
          : response?.data?.items || [],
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

  const GetUserbyVendorId = async (id: string) => {
    try {
      const response = await apiService.getUserByVendorId(id);
      console.log("User List:", response?.data);
      setUser(response?.data || []);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const handleUpdateJobStatus = async () => {
    const payload = {
      progress: progress,
      status: Number(status),
      notes: notees, // corrected variable name
    };
    setLoadingbtn(true);
    try {
      const response = await apiService.updateJobStatus(
        selectedJob?.id,
        payload,
      );

      if (response) {
        showSuccess("Job status updated successfully");

        // Close modal
        setIsOpen(false);

        GetJobList({
          Status: statusFilter,
          Priority: priorityFilter,
          Search: debouncedSearch,
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
        });

        return response;
      }
    } catch (error) {
      return null;
    } finally {
      setLoadingbtn(false);
    }
  };

  const GetTeambyVendorId = async (id: string) => {
    try {
      const response = await apiService.getTeamByVendorId(id);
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

  const removeFile = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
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
    if (!state) return;
    if (state?.query !== undefined) {
      setDebouncedSearch(state.query);
      setSearchTerm(state.query);
    }
    if (state?.status !== undefined) {
      setStatusFilter(state.status);
    }
    const targetJobId = Number(state?.jobId);
    if (Number.isFinite(targetJobId) && targetJobId > 0) {
      setModalType("view");
      setShowModal(true);
      GetJobDetail(targetJobId);
    }
  }, [state]);

  useEffect(() => {
    GetJobStatusList();
    GetJobProritiesList();
    GetCategroiesList();
    GetJobprioritiesList();
    GetVendorList();
  }, []);

  useEffect(() => {
    if (user?.tenantId) {
      getActiveBranchList();
    }
  }, [user?.tenantId]);

  useEffect(() => {
    if (formData?.vendorId) {
      GetUserbyVendorId(formData?.vendorId);
      GetTeambyVendorId(formData?.vendorId);
    }
  }, [formData?.vendorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const payload = {
        title: formData?.title,
        description: formData?.description,
        location: formData?.location,
        latitude: formData?.latitude?.toString() || "",
        longitude: formData?.longitude?.toString() || "",
        categoryId: formData?.categoryId,
        priority: formData?.priority,
        dueDate: new Date(formData?.dueDate)
          .toISOString()
          .replace(/\.\d{3}Z$/, "Z"),
        estimatedHours: null,
        clientId: null,
        vendorId: null,
        teamId: null,
        assignedUserId: null,
        cost: null,
        customerId: user?.customerId,
        branchId: formData?.branchId || 0, // ⬅️ Add only if userType = 5
      };

      const res = await apiService.createJob(payload);

      if (res?.statusCode == 200) {
        showSuccess("Job created successfully!");

        GetJobList({
          Status: statusFilter,
          Priority: priorityFilter,
          VendorId: "",
          Search: debouncedSearch,
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
        });
        setIsLoading(false);

        setShowModalAdd(false); // close modal
        setFormData({
          title: "",
          description: "",
          location: "",
          coordinates: "", // You might fill this later from a map input
          categoryId: "",
          priority: "",
          dueDate: "",
          estimatedHours: "",
          vendorId: "", // add vendor dropdown if needed
          teamId: "",
          assignedUserId: "",
          cost: "",
        });
      } else {
        setIsLoading(false);

        showError(res?.message || "Failed to create job");
      }
    } catch (error: any) {
      console.error(error);
      setIsLoading(false);

      showError(error?.message || "Something went wrong!");
    }
  };

  useEffect(() => {
    GetJobList({
      Status: statusFilter,
      Priority: priorityFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  }, [
    statusFilter,
    priorityFilter,

    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);

  const requestCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData((prev) => ({
            ...prev,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }));
        },
        (err) => {
          console.error("Location error:", err);
          showError("Could not get your location.");
        },
      );
    } else {
      showError("Geolocation not supported by your browser.");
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
    <div className="w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Job Management</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Track job details, progress status, and client updates
          </p>
        </div>
        <button
          onClick={handleAddJob}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center justify-center text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Job
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-6 mt-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <Briefcase className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Jobs</p>
              <p className="text-2xl font-semibold text-gray-900">47</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-semibold text-gray-900">8</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-semibold text-gray-900">12</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-semibold text-gray-900">27</p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Overdue</p>
              <p className="text-2xl font-semibold text-gray-900">3</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
     {loading ? (
        // Loader
        <TableSkeleton />
      ) : (  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm mt-4 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="w-full lg:max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 sm:items-center w-full">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
              >
                <option value="all">All Status</option>
                {jobstatus?.map((role) => {
                  return (
                    <option key={role?.id} value={role?.id}>
                      {role?.name}
                    </option>
                  );
                })}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
              >
                <option value="all">All Priority</option>
                {jobPrioriti?.map((role) => {
                  return (
                    <option key={role?.id} value={role?.id}>
                      {role?.name}
                    </option>
                  );
                })}
              </select>
              <button className="w-full sm:w-auto px-3 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-white rounded-xl font-medium transition-colors text-sm flex items-center justify-center">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="hidden md:block overflow-x-auto">
          { jobs?.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {[
                    { key: "title", label: "Job " },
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
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-1">
                        {col.label}
                        {sortColumn === col.key && (
                          <span className="ml-1">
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

              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {jobs?.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                          {job.title}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                          #{job.id} • {job.category}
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
                        <div className="text-xs text-gray-500 dark:text-gray-400">{job.team}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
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
                          className="text-blue-600 hover:text-blue-900"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {job?.status === 1 ? (
                          <button
                            onClick={() => handleEditJob(job)}
                            className="text-green-600 hover:text-green-900"
                            title="Detail"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        ) : (
                          ""
                        )}
                        <button
                          onClick={() => handleAddJobDocument(job, "document")}
                          className="text-gray-600 hover:text-gray-900"
                          title="Document"
                        >
                          <Paperclip className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setShowModalNotes(true);
                            setSelectedJob(job);
                          }}
                          className="text-blue-600 hover:text-blue-900"
                          title="Notes"
                        >
                          <FileText className="w-4 h-4" />
                        </button>

                        {/* <button onClick={() => {
                          setIsOpen(true); setSelectedJob(job); setStatus(job?.status);
                          setProgress(job?.progress === null ? 0 : job?.progress)
                        }} className="text-blue-500 hover:text-blue-900"
                          title="Status">
                          <AlertCircle className="w-4 h-4" />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            // 🔹 Empty State
            <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
              <Users className="w-7 h-7 mb-2" />
              <p className="text-sm">No jobs found</p>
            </div>
          )}
        </div>

        <div className="block md:hidden">
          {jobs?.length > 0 ? (
            <div className="p-3 space-y-4">
              {jobs?.map((job) => (
                <div
                  key={job.id}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {job.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          #{job.id} - {job.category || "N/A"}
                        </p>
                      </div>
                      <div className="shrink-0">{getStatusBadge(job.statusName)}</div>
                    </div>

                    <div className="mt-3 flex items-start text-sm text-gray-700 dark:text-gray-200">
                      <MapPin className="w-4 h-4 mr-2 mt-0.5 text-gray-400 shrink-0" />
                      <span className="break-words line-clamp-2">
                        {job.location || "N/A"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Priority
                        </p>
                        <div className="mt-1">{getPriorityBadge(job.priorityName)}</div>
                      </div>

                      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Assigned To
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white mt-1 truncate">
                          {job.assignedUserName ? job.assignedUserName : job?.teamName || "Not yet"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>{job.progress ? job.progress : 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${job.progress ? job.progress : 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center text-sm text-gray-700 dark:text-gray-200">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                      {job.dueDate ? new Date(job.dueDate).toLocaleDateString() : "N/A"}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleViewJob(job)}
                      className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {job?.status === 1 ? (
                      <button
                        onClick={() => handleEditJob(job)}
                        className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                        title="Detail"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    ) : (
                      ""
                    )}
                    <button
                      onClick={() => handleAddJobDocument(job, "document")}
                      className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                      title="Document"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setShowModalNotes(true);
                        setSelectedJob(job);
                      }}
                      className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                      title="Notes"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
              <Users className="w-7 h-7 mb-2" />
              <p className="text-sm">No jobs found</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-4">
          <div className="hidden sm:block text-sm text-gray-700 dark:text-gray-300">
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

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
            <button
              onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
              disabled={pageNumber === 1}
              className="px-3 py-2 rounded-xl border text-sm font-medium border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Prev
            </button>

            <div className="flex items-center gap-1 overflow-x-auto">
              {Array.from(
                { length: Math.ceil(totalCount / pageSize) },
                (_, i) => i + 1,
              )
                .slice(Math.max(0, pageNumber - 3), pageNumber + 2)
                .map((num) => (
                  <button
                    key={num}
                    onClick={() => setPageNumber(num)}
                    className={`px-3 py-2 rounded-xl text-sm font-medium ${
                      pageNumber === num
                        ? "bg-blue-600 text-white"
                        : "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    {num}
                  </button>
                ))}
            </div>

            <button
              onClick={() =>
                setPageNumber((prev) =>
                  prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev,
                )
              }
              disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
              className="px-3 py-2 rounded-xl border text-sm font-medium border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageNumber(1);
                setPageSize(Number(e.target.value));
              }}
              className="w-full sm:w-auto px-3 py-2 rounded-xl border text-sm border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-white"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
        </div>
      </div>)}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-3 p-5 sm:p-6 space-y-6 transform transition-all duration-200 scale-100">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold dark:text-white  text-gray-800">
                  Update Job Status
                </h2>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600 transition"
                onClick={() => setIsOpen(false)}
              >
                ✕
              </button>
            </div>

            {/* Status Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Status
              </label>
              <select
                className="mt-1 dark:text-white dark:bg-gray-700 block w-full border border-gray-300 rounded-lg p-2 text-gray-700 focus:ring-2 focus:ring-blue-300 focus:outline-none"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">Select Status</option>
                {jobstatus?.map((role) => {
                  return (
                    <option key={role?.id} value={role?.id}>
                      {role?.name}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Progress Bar */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Progress: <span className="font-semibold">{progress}%</span>
              </label>
              <div className="w-full h-3 rounded-full dark:text-white dark:bg-gray-700 bg-gray-200 overflow-hidden">
                <div
                  className={`h-3 rounded-full  transition-all duration-300 ${
                    progress < 40
                      ? "bg-red-500"
                      : progress < 70
                        ? "bg-yellow-400"
                        : "bg-green-500"
                  }`}
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className="w-full mt-2 accent-blue-500"
              />
            </div>

            {/* Notes Textbox */}
            <div>
              <label className="block text-sm  font-medium text-gray-600 mb-1">
                Notes
              </label>
              <textarea
                className="w-full border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg p-3 text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-blue-300 focus:outline-none resize-none"
                rows={4}
                placeholder="Add your notes here..."
                value={notees}
                onChange={(e) => setNotees(e.target.value)}
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                onClick={() => setIsOpen(false)}
                disabled={loadingBtn} // disable while loading
              >
                Cancel
              </button>
              <button
                className={`px-4 py-2 rounded-lg text-white transition ${
                  loadingBtn
                    ? "bg-blue-300 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
                onClick={handleUpdateJobStatus}
                disabled={loadingBtn}
              >
                {loadingBtn ? (
                  <div className="flex items-center space-x-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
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
                    <span>Saving...</span>
                  </div>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Job Modal */}
      {showModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-2/3 max-h-[92vh] flex flex-col">
            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "view"
                  ? "Job Details"
                  : modalType === "edit"
                    ? "Update Job"
                    : "Documents"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {/* ===== Body (Scrollable) ===== */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Job Info */}
                  {(modalType === "view" ||
                    modalType === "edit" ||
                    modalType === "document") && (
                    <>
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-3 text-lg">
                          Job Information
                        </h4>
                        <div className="space-y-2 text-sm text-gray-700">
                          <div>
                            <strong>Title:</strong>{" "}
                            <span className="text-gray-900 dark:text-gray-50">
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
                          <strong>Notes:</strong>{" "}
                          <FileText
                            onClick={() => setShowModalNotes(true)}
                            className="w-6 h-6 inline-block cursor-pointer text-blue-600 dark:text-blue-400"
                          />
                        </div>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-3 text-lg">
                          Assignment
                        </h4>
                        <div className="space-y-2 text-sm text-gray-700">
                          <div>
                            <strong>Assigned To:</strong>{" "}
                            {selectedJob.teamName
                              ? selectedJob.teamName
                              : selectedJob.assignedUserName || "Not yet"}
                          </div>
                          <div>
                            <strong>Team:</strong>{" "}
                            {selectedJob.teamName || "Not assigned"}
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
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-900 mb-2 text-lg">
                        Description
                      </h4>
                      <p className="text-gray-700 text-sm">
                        {selectedJob.description}
                      </p>
                    </div>

                    {/* Location */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-700 text-sm">
                        {selectedJob.location}
                      </span>
                    </div>

                    {/* Time, Cost, Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Time Tracking
                        </h4>
                        <div className="text-gray-700 text-sm">
                          <div>Estimated: {selectedJob.estimatedHours}h</div>
                          <div>Actual: {selectedJob.actualHours}h</div>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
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

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Dates
                        </h4>
                        <div className="text-gray-700 text-sm space-y-1">
                          <div>
                            <strong>Created:</strong>{" "}
                            {new Date(
                              selectedJob.createdAt,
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
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-6">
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
                          <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {docLoading ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-6 text-center">
                              <div className="flex items-center justify-center gap-3 text-gray-600">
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
                              <td className="px-4 py-2 text-center">
                                <button
                                  onClick={() => handleViewDocument(doc)}
                                  className="text-blue-600 hover:text-blue-800"
                                  title="View Document"
                                >
                                  <Eye />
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
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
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
            <div className="px-6 py-3 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-2xl z-10">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              {/* {modalType === "edit" && (
                <button className="px-4 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700">
                  Update Job
                </button>
              )} */}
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
                              <X className="h-5 w-5" />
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
              <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-5xl h-[88vh] sm:h-[85vh] flex flex-col animate-fadeIn border border-gray-200">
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
                    className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-2 transition-colors"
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
                      src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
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

      {Add && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-2/3 max-h-[92vh] flex flex-col">
            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "add"
                  ? "Create New Job"
                  : modalType === "edit"
                    ? "Edit Job"
                    : "Job Details"}
              </h3>
              <button
                onClick={() => setShowModalAdd(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <LocationPickerModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              onSelect={(pos) => {
                setSelectedLocation(pos);
                setModalOpen(false);
              }}
              serviceRadius={20000}
            />
            {/* ===== Body (Scrollable) ===== */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="mt-1 block w-full dark:text-white dark:bg-gray-800 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      className="mt-1 block w-full dark:text-white dark:bg-gray-800 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Latitude <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.000001"
                      name="latitude"
                      value={formData.latitude}
                      disabled
                      // onChange={handleLocationChange}
                      className={`form-input dark:bg-gray-800
                         
                           border-gray-300"
                          `}
                    />
                  </div>{" "}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Longitude <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {/* Input with right icon */}
                      <input
                        type="number"
                        step="0.000001"
                        name="longitude"
                        disabled
                        value={formData.longitude}
                        className={`form-input w-full pr-10 dark:bg-gray-800 border-gray-300`}
                      />

                      {/* Error message */}

                      {/* Icon inside input on the right */}
                      <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="p-3  hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"
                        title="Choose Location"
                      >
                        <LucideMapPinned className="h-6 w-6 text-blue-600 dark:hover:bg-gray-800" />
                      </button>
                    </div>
                  </div>
                </div>
                <div>
                  <div>
                    <div className="flex items-center justify-between mb-2 mt-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                        Location <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={requestCurrentLocation}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-lg hover:bg-blue-100"
                      >
                        <LocateFixed className="h-4 w-4" />
                        <span>Use GPS</span>
                      </button>
                    </div>
                    <textarea
                      name="businessAddress"
                      value={formData.location}
                      rows={2}
                      className="form-input dark:bg-gray-800 border-gray-300"
                      placeholder="Complete business address"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          categoryId: Number(e.target.value),
                        })
                      }
                      className="block w-full dark:text-white dark:bg-gray-800 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          priority: Number(e.target.value),
                        })
                      }
                      className="block w-full dark:text-white dark:bg-gray-800 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Priority</option>
                      {priorities?.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 ">
                      Nearest Branch{" "}
                    </label>
                    <select
                      name="branchId"
                      value={formData.branchId}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          branchId: Number(e.target.value),
                        })
                      }
                      className="block w-full dark:text-white dark:bg-gray-800 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select branch</option>
                      {activeBranch?.map((e: any) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, dueDate: e.target.value })
                      }
                      className="mt-1 block w-full dark:text-white dark:bg-gray-800 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModalAdd(false)}
                    disabled={isloading}
                    className="px-4 py-2 dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isloading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isloading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <svg
                          className="animate-spin h-4 w-4 text-white"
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
                            d="M4 12a8 8 0 018-8v4l3.5-3.5L12 0v4a8 8 0 100 16v-4l-3.5 3.5L12 24v-4a8 8 0 01-8-8z"
                          ></path>
                        </svg>
                        Processing...
                      </div>
                    ) : modalType === "add" ? (
                      "Create Job"
                    ) : (
                      "Update Job"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {showModalNotes && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300">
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
                      className={`flex items-start ${isCurrentUser ? "justify-end" : "justify-start"} gap-2`} // ✅ added gap-2 for spacing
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
                          <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-2xl shadow-sm space-y-2 border border-gray-600">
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
                            <p className="text-sm leading-relaxed whitespace-pre-wrap w-full max-w-[240px] sm:w-60">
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
          <div className="bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-sm transform transition-all duration-300 border border-gray-200 dark:border-gray-700">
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

export default JobManagement;
