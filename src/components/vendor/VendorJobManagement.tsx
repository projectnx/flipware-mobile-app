import React, { useEffect, useMemo, useRef, useState } from "react";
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
  GitCommit,
  NotebookTabs,
  NotebookText,
  MessageSquare,
  FileText,
  Edit2,
  Delete,
  Trash2,
  FileDown,
  ExternalLink,
  FileSpreadsheet,
} from "lucide-react";
import boqicon from "../../../public/boqicon.png";
import { apiService, BASE_URL } from "../../services/api";
import { triggerDownload, openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import { useLocation } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { getLocalDateTime } from "../../services/utils";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import JobCompletionReportModal from "../Model/JobCompletionReportModal";
import { BOQExtractionModal } from "../common/BOQExtractionModal";
import { isJobCompleted } from "../../services/jobCompletionUtils";

const VendorJobManagement = () => {
  const { state } = useLocation();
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
  const [completionReportJob, setCompletionReportJob] = useState<any>(null);
  const [showCompletionReportModal, setShowCompletionReportModal] = useState(false);

  const handleOpenCompletionReport = (job: any) => {
    setCompletionReportJob(job);
    setShowCompletionReportModal(true);
  };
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
  const [assignedVendorsBoq, setAssignedVendorsBoq] = useState<any[]>([]);
  const [loadingAssignedVendorsBoq, setLoadingAssignedVendorsBoq] = useState<boolean>(false);
  const [extractData, setExtractData] = useState<any>(null);
  const [openBOQModal, setOpenBOQModal] = useState<boolean>(false);
  const [loadingExtractBoq, setLoadingExtractBoq] = useState<boolean>(false);
  const [selectedBoqDoc, setSelectedBoqDoc] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isloading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [loadingComplete, setLoadingComplete] = useState(false);
  const [showModalNotes, setShowModalNotes] = useState(false)
  const [notes, setNotes] = useState([]);
  const [isOpenModel, setIsOpenModel] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [notees, setNotees] = useState("");
  const [loadingBtn, setLoadingbtn] = useState(false);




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
    teamId: selectedJob?.teamId || null,
    assignedUserId: selectedJob?.assignedUserId || null,
    cost: "",
    startedAt: new Date()
  });
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [addingNote, setAddingNote] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  // Update Note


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
      GetNotesList()
      // âœ… Add new note to local state after successful API call
      setNewNote('')


      // Optional: show success message
      showSuccess("Note added successfully!");
    } catch (error) {
      console.error("Error adding note:", error);
      showError(error?.response?.data?.message || "Failed to add note. Please try again.");
    } finally {
      setAddingNote(false);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmModal(false);
    setNoteToDelete(null);
  };
  const handleViewDocument = (doc: any) => {
    const rawPath = doc.filePath || doc.uri || doc;
    const url =
      typeof rawPath === "string" &&
        (rawPath.startsWith("http://") ||
          rawPath.startsWith("https://") ||
          rawPath.startsWith("blob:"))
        ? rawPath
        : `${BASE_URL}/${rawPath}`;
    console.log("Opening doc:", url);
    const fileName =
      doc.fileName ||
      (typeof rawPath === "string" ? rawPath.split("/").pop() : "document.pdf");
    setCurrentDoc({
      uri: url,
      fileType: fileName?.split(".").pop()?.toLowerCase() || "pdf",
      fileName: fileName,
      docType: doc?.docType || "Document",
    });
    setOpenDoc(true);
  };

  const getBoqDocument = (job: any, docs: any[] = []) => {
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

    if (Array.isArray(docs) && docs.length > 0) {
      const docMatch = docs.find(
        (d: any) =>
          (d?.docType && String(d.docType).toLowerCase().includes("boq")) ||
          (d?.fileName && String(d.fileName).toLowerCase().includes("boq")) ||
          (d?.documentName && String(d.documentName).toLowerCase().includes("boq"))
      );
      if (docMatch) return docMatch;
    }

    return null;
  };

  const fetchJobAssignedVendorsBoq = async (id: number) => {
    try {
      setLoadingAssignedVendorsBoq(true);
      const res = await apiService.getClinetAssignVendor(id);
      const data = res?.data || [];
      setAssignedVendorsBoq(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      console.error("Failed to fetch assigned vendors BOQ:", err);
      setAssignedVendorsBoq([]);
      return [];
    } finally {
      setLoadingAssignedVendorsBoq(false);
    }
  };

  const boqTableRows = useMemo(() => {
    const rows: any[] = [];
    if (Array.isArray(assignedVendorsBoq)) {
      assignedVendorsBoq.forEach((v: any) => {
        const rawPath = v.boqAttachment || v.boqDocument || v.boqFile;
        if (rawPath) {
          const fileName =
            (typeof rawPath === "string" ? rawPath.split("/").pop() : "BOQ_Document.pdf") ||
            "BOQ_Document.pdf";
          rows.push({
            vendorName: v.vendorName || v.assignedByUserName || "Assigned Vendor",
            vendorEmail: v.vendorEmail,
            attachmentName: fileName,
            filePath: rawPath,
            status: v.status || (v.isQuoted ? "Quoted" : "Assigned"),
            docType: "BOQ Document",
          });
        }
      });
    }

    const directBoq = getBoqDocument(selectedJob, jobDoc);
    if (directBoq && !rows.some((r) => r.filePath === directBoq.filePath)) {
      rows.push({
        vendorName: selectedJob?.vendorName || "Job Attachment",
        attachmentName: directBoq.fileName || "BOQ Document",
        filePath: directBoq.filePath,
        status: selectedJob?.statusName || "Available",
        docType: "BOQ Document",
      });
    }

    return rows;
  }, [assignedVendorsBoq, selectedJob, jobDoc]);

  const handleViewBoqDocument = async (doc: any) => {
    if (!doc) return;
    const rawPath = doc.filePath || doc.uri || (typeof doc === "string" ? doc : "");
    const url =
      typeof rawPath === "string" &&
        (rawPath.startsWith("http://") ||
          rawPath.startsWith("https://") ||
          rawPath.startsWith("blob:"))
        ? rawPath
        : `${BASE_URL}/${rawPath}`;
    const fileName =
      doc.fileName ||
      doc.attachmentName ||
      (typeof rawPath === "string" ? rawPath.split("/").pop() : "boq-document.pdf");

    setSelectedBoqDoc({
      ...doc,
      filePath: rawPath,
      fileName: fileName,
      uri: url,
    });

    const initialExtractData = {
      fileName: fileName,
      status: "extracting",
      isLoading: true,
      header: {
        tenderNumber: selectedJob?.jobNumber || selectedJob?.id || "-",
        contactPerson: doc?.vendorName || "Assigned Vendor",
        closingDate: selectedJob?.dueDate || "-",
      },
      items: [],
      extractionDetails: {
        fileName: fileName,
        items: [],
        header: {
          tenderNo: selectedJob?.jobNumber || selectedJob?.id || "-",
          contactName: doc?.vendorName || "Assigned Vendor",
          closingDate: selectedJob?.dueDate || "-",
        },
      },
    };

    // Directly open extract modal with immediate loading state
    setExtractData(initialExtractData);
    setOpenBOQModal(true);
    setLoadingExtractBoq(true);

    try {
      let extractRes: any = null;
      const isHttpUrl =
        typeof url === "string" &&
        (url.startsWith("http://") || url.startsWith("https://"));

      // 1st: extract-url (/api/boq/extract-url), then 2nd alternative: AI url (/api/boq/extract-ai-url)
      if (isHttpUrl) {
        try {
          extractRes = await apiService.boqExtractFromUrl(url, { numberFormat: "invariant" });
        } catch (urlErr) {
          console.warn("URL-based BOQ extraction failed, falling back to file blob extraction...", urlErr);
        }
      }

      const isUrlExtractSuccess =
        extractRes?.status?.toLowerCase() === "success" ||
        extractRes?.status?.toLowerCase() === "completed" ||
        extractRes?.status?.toLowerCase() === "needs-review" ||
        (Array.isArray(extractRes?.items) && extractRes.items.length > 0) ||
        (Array.isArray(extractRes?.extractionDetails?.items) && extractRes.extractionDetails.items.length > 0) ||
        (Array.isArray(extractRes?.data?.items) && extractRes.data.items.length > 0);

      // Fallback: If URL extraction was not successful or not possible, download blob and send FormData
      if (!isUrlExtractSuccess) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            const blob = await res.blob();
            const file = new File([blob], fileName, { type: blob.type || "application/pdf" });

            const formData = new FormData();
            formData.append("BOQFile", file);
            formData.append("NumberFormat", "auto");

            try {
              extractRes = await apiService.BOQExtract(formData);
            } catch (e) {
              console.warn("BOQExtract failed, falling back to boqExtraction...", e);
              extractRes = await apiService.boqExtraction(formData);
            }
          }
        } catch (blobErr) {
          console.warn("File blob download/extraction failed:", blobErr);
        }
      }

      if (extractRes && extractRes.data && (!extractRes.items || !extractRes.items.length) && (!extractRes.extractionDetails?.items || !extractRes.extractionDetails.items.length)) {
        extractRes = { ...extractRes.data, ...extractRes };
      }

      const isSuccess =
        extractRes?.status?.toLowerCase() === "success" ||
        extractRes?.status?.toLowerCase() === "completed" ||
        extractRes?.status?.toLowerCase() === "needs-review" ||
        Array.isArray(extractRes?.items) ||
        Array.isArray(extractRes?.extractionDetails?.items) ||
        Array.isArray(extractRes?.data?.items);

      if (isSuccess && extractRes) {
        setExtractData({
          ...extractRes,
          fileName: extractRes.fileName || fileName,
          isLoading: false,
        });
      } else {
        setExtractData({
          ...initialExtractData,
          ...extractRes,
          fileName: fileName,
          isLoading: false,
          status: "completed",
        });
      }
    } catch (err) {
      console.warn("BOQ extract failed:", err);
      setExtractData({
        ...initialExtractData,
        fileName: fileName,
        isLoading: false,
        status: "completed",
      });
    } finally {
      setLoadingExtractBoq(false);
    }
  };

  const handleDownloadBoq = async (doc: any) => {
    if (!doc) return;
    const rawPath = doc.filePath || doc.uri || (typeof doc === "string" ? doc : "");
    if (!rawPath) return;
    const url =
      typeof rawPath === "string" &&
        (rawPath.startsWith("http://") ||
          rawPath.startsWith("https://") ||
          rawPath.startsWith("blob:"))
        ? rawPath
        : `${BASE_URL}/${rawPath}`;
    const fileName =
      doc.fileName ||
      doc.attachmentName ||
      (typeof rawPath === "string" ? rawPath.split("/").pop() : "BOQ_Document.pdf") ||
      "BOQ_Document.pdf";

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      await triggerDownload(blob, fileName);
    } catch {
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleDownloadOrOpenBoq = (doc: any) => {
    handleDownloadBoq(doc);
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
        color: "bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-100 border border-red-300 dark:border-red-700",
        text: "Critical",
      },
      High: {
        color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
        text: "High",
      },
      Medium: {
        color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
        text: "Medium",
      },
      Low: {
        color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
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


  // Format UTC string for datetime-local input (ignore local timezone)


  const handleViewJob = (job: any) => {
    setModalType("view");
    setSelectedJob(job);
    setShowModal(true);
    if (job?.id) {
      GetJobDetail(job.id);
    }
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
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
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
    Period,
    Date: filterDate,
    StartDate,
    EndDate,
  }: {
    Status?: string;
    Priority?: string;
    VendorId?: string;

    Search?: string;
    PageNumber: number;
    PageSize: number;
    SortColumn: string;
    SortOrder: "asc" | "desc";
    Period?: number | string;
    Date?: string;
    StartDate?: string;
    EndDate?: string;
  }) => {
    try {
      setLoading(true);

      const filters: any = {};
      if (Status && Status !== "all") filters.Status = Status;
      if (Priority && Priority !== "all") filters.Priority = Priority;
      if (VendorId && VendorId !== "all") filters.VendorId = VendorId;

      if (Period && Period !== "all" && Number(Period) > 0) {
        filters.Period = Number(Period);
        if (Number(Period) === 1 && filterDate) filters.Date = filterDate;
        else if (Number(Period) === 4) {
          if (StartDate) filters.StartDate = StartDate;
          if (EndDate) filters.EndDate = EndDate;
        }
      }

      if (Search?.trim()) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getJobs(filters);
      const items = response?.data?.items;

      setJobs(items);

      setTotalCount(response?.data?.totalCount || items.length || 0);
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
        : job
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
      const res = await apiService.uploadJobdocument(formData, selectedJob.id); // ðŸ‘ˆ await here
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

  const GetNotesList = async () => {
    setLoadingNotes(true);
    try {
      const response = await apiService.getNotesListbyJobId(selectedJob?.id);

      // ðŸ“… Sort in ascending order (oldest first)
      const sortedNotes = (response?.data || []).sort(
        (a, b) => new Date(a.addedOn) - new Date(b.addedOn)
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
      if (response?.data) {
        setSelectedJob(response.data);
      }
      setFormData({
        ...formData,
        teamId: response?.data?.teamId,
        assignedUserId: response?.data?.assignedUserId,
        startedAt: getLocalDateTime(response?.data?.startedAt)
      });

      await Promise.all([
        GetJobDocumentDetail(id),
        fetchJobAssignedVendorsBoq(id),
      ]);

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

  const handleCompleteJob = async () => {
    if (!comment.trim()) {
      showError("Please enter a comment before confirming.");
      return;
    }
    try {
      setLoadingComplete(true);
      const res = await apiService.jobStatusChange({

        "jobId": selectedJob?.id,
        "vendorId": selectedJob?.vendorId,
        "status": 6,
        "comments": comment

      });

      if (res?.statusCode === 200) {
        showSuccess("Job completed successfully!");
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
        setIsOpen(false);
        setComment("");
      } else {
        alert("Failed to complete job. Try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Error completing job.");
    } finally {
      setLoadingComplete(false);
      setShowModal(false);

    }
  };

  useEffect(() => {
    const targetJobId = Number(state?.jobId);
    if (Number.isFinite(targetJobId) && targetJobId > 0) {
      setModalType("view");
      setShowModal(true);
      GetJobDetail(targetJobId);
    }
  }, [state?.jobId]);

  useEffect(() => {
    GetJobStatusList();
    GetJobProritiesList();
    GetCategroiesList();
    GetJobprioritiesList();
    GetUserbyVendorId();
    GetTeambyVendorId();
  }, []);

  useEffect(() => {
    if (showModalNotes && selectedJob) {
      GetNotesList()

    }
  }, [showModalNotes, selectedJob])

  const handleSubmit = async (e: React.FormEvent) => {
    try {
      setIsLoading(true);
      let res;
      if (selectedJob?.id) {
        const data = {
          "title": selectedJob?.title,
          "description": selectedJob?.description,
          "location": selectedJob?.location,
          "latitude": selectedJob?.latitude,
          "longitude": selectedJob?.longitude,
          "categoryId": selectedJob?.categoryId,
          "priority": selectedJob?.priority,
          "dueDate": selectedJob?.dueDate,
          "estimatedHours": selectedJob?.estimatedHours,
          "clientId": selectedJob?.clientId,
          "vendorId": selectedJob?.vendorId,
          "teamId": formData?.teamId,
          "assignedUserId": formData?.assignedUserId,
          "cost": selectedJob?.cost,
          "startedAt": new Date(formData.startedAt)
            .toISOString()
            .replace(/\.\d{3}Z$/, "Z"),
        }
        // ðŸ”„ Update existing job
        res = await apiService.updateJob(selectedJob.id, data);
        GetJobDetail(selectedJob?.id);
        setShowModal(false); // close modal

      } else {
        // ðŸ†• Create new job
        res = await apiService.createJob(formData);
      }

      if (res?.statusCode === 200) {
        showSuccess(selectedJob?.id ? "Job updated successfully!" : "Job created successfully!");
        setIsLoading(false);

        setShowModalAdd(false); // close modal
        setFormData({
          jobId: "", // keep empty for new form
          title: "",
          description: "",
          location: "",
          coordinates: "",
          categoryId: "",
          priority: "",
          dueDate: "",
          estimatedHours: "",
          vendorId: "",
          teamId: null,
          assignedUserId: null,
          cost: "",
        });
      } else {
        showError(res?.message || "Failed to save job");
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error(error);
      setIsLoading(false);
      showError(error?.message || "Something went wrong!");
    }
  };


  const handleUpdateJobStatus = async () => {
    const payload = {
      progress: progress,
      status: Number(status),
      notes: notees, // corrected variable name
    };
    setLoadingbtn(true)
    try {
      const response = await apiService.updateJobStatus(selectedJob?.id, payload);

      if (response) {

        showSuccess("Job status updated successfully");

        // Close modal
        setIsOpenModel(false);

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
      setLoadingbtn(false)

    }
  };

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
    <div className="">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Job Management</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300">Track job details, progress status, and client updates</p>
        </div>
        <button
          onClick={handleAddJob}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center w-full sm:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Job
        </button>
      </div>

      {/* Stats Cards */}
      {/* <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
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
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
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
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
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
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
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
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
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
      </div> */}
      <ModuleStatsTabs moduleId={5} />

      {/* Filters and Search */}
      {loading ? (
        // Loader
        <TableSkeleton />
      ) : (<div className="card mt-4">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 dark:text-white dark:bg-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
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
                className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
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
              <button className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors text-sm flex items-center">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
                {/* Jobs Card View */}
        <div className="p-3 sm:p-4 bg-gray-50/50 dark:bg-gray-900/30">
          {jobs?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex flex-col justify-between"
                >
                  <div>
                    {/* Top: ID, Title & Badges */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            #{job.id}
                          </span>
                          {job.category && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                              {job.category}
                            </span>
                          )}
                        </div>
                        <h4 className="text-base font-semibold text-gray-900 dark:text-white line-clamp-1" title={job.title}>
                          {job.title}
                        </h4>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {getStatusBadge(job.statusName)}
                        {getPriorityBadge(job.priorityName)}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center text-xs text-gray-600 dark:text-gray-300 mt-2 mb-3">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mr-1.5" />
                      <span className="truncate">{job.location || "No location specified"}</span>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700/60 mb-3">
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-semibold tracking-wider">Assigned To</span>
                        <span className="font-medium text-gray-800 dark:text-gray-200 truncate block mt-0.5">
                          {job.teamName || job.assignedUserName || "Not yet"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-semibold tracking-wider">Due Date</span>
                        <span className="font-medium text-gray-800 dark:text-gray-200 truncate block mt-0.5 flex items-center">
                          <Calendar className="w-3.5 h-3.5 mr-1 text-gray-400 shrink-0" />
                          {job.dueDate ? new Date(job.dueDate).toLocaleDateString() : "N/A"}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span className="font-medium">Progress</span>
                        <span className="font-semibold text-gray-700 dark:text-gray-300">{job.progress ?? 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-green-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${job.progress === null ? 0 : job?.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-3 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between gap-1.5 flex-wrap">
                    <button
                      onClick={() => handleViewJob(job)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 transition"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>

                    {isJobCompleted(job) && (
                      <button
                        onClick={() => handleOpenCompletionReport(job)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 transition"
                        title="Completion Report"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Report</span>
                      </button>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleAddJobDocument(job, "document")}
                        className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                        title="Documents"
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => { setShowModalNotes(true); setSelectedJob(job); }}
                        className="p-1.5 rounded-xl text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition"
                        title="Notes"
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      {job.teamName !== null && job.assignedUserName !== null && (
                        <button
                          onClick={() => {
                            setIsOpenModel(true);
                            setSelectedJob(job);
                            setStatus(job?.status);
                            setProgress(job?.progress === null ? 0 : job?.progress);
                          }}
                          className="p-1.5 rounded-xl text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition"
                          title="Change Status"
                        >
                          <AlertCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <Users className="w-8 h-8 mb-2 text-gray-400" />
              <p className="text-sm font-medium">No jobs found</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 sm:px-6">
          {/* Left side: Showing entries */}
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

          {/* Right side: Pagination Controls */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
              disabled={pageNumber === 1}
              className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
            >
              Prev
            </button>

            {/* Page numbers */}
            {Array.from(
              { length: Math.ceil(totalCount / pageSize) },
              (_, i) => i + 1
            )
              .slice(
                Math.max(0, pageNumber - 3), // show few pages before current
                pageNumber + 2 // show few pages after current
              )
              .map((num) => (
                <button
                  key={num}
                  onClick={() => setPageNumber(num)}
                  className={`px-3 py-1 rounded-md text-sm font-medium ${pageNumber === num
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
                  prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
                )
              }
              disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
              className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>

          {/* Page size dropdown */}
          <div>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageNumber(1);
                setPageSize(Number(e.target.value));
              }}
              className="sm:ml-3 px-3 py-2 border rounded-md text-sm  dark:text-white dark:bg-gray-700"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </div>
        </div>
      </div>)}

      {/* Job Modal */}
      {showModal && selectedJob && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-5xl bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 max-h-[90dvh] flex flex-col">
            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-2 px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10 rounded-t-2xl">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                {modalType === "view"
                  ? "Job Details"
                  : modalType === "edit"
                    ? "Update Job"
                    : "Documents"}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                {modalType === "view" && isJobCompleted(selectedJob) && (
                  <button
                    onClick={() => handleOpenCompletionReport(selectedJob)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition"
                    title="Export Job Completion Report"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export Completion Report</span>
                  </button>
                )}
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Job & Assignment Info */}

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
                            <div><strong>Notes:</strong> <FileText onClick={() => setShowModalNotes(true)} className="w-6 h-6 inline-block cursor-pointer text-blue-600 dark:text-blue-400" /></div>
                            <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                              <strong>BOQ Document:</strong>{" "}
                              {boqTableRows.length > 0 ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 rounded-full">
                                    {boqTableRows.length} Available
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleViewBoqDocument(boqTableRows[0])}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded shadow-sm transition"
                                    title="View First BOQ Document"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>View</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadBoq(boqTableRows[0])}
                                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                    title="Download First BOQ Document"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                                  Not available
                                </span>
                              )}
                            </div>

                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                          <h4 className="font-semibold text-gray-900 mb-3 text-lg">
                            Assignment
                          </h4>
                          <div className="space-y-2 text-sm text-gray-700">
                            <div>
                              <strong>Assigned To:</strong>{" "}
                              {selectedJob.teamName ? selectedJob.teamName
                                : selectedJob.assignedUserName || "Not yet"}
                            </div>
                            <div>
                              <strong>Team:</strong>{" "}
                              {selectedJob.team || "Not assigned"}
                            </div>
                            <div>
                              <strong>Due Date:</strong>{" "}
                              {selectedJob.dueDate ? new Date(selectedJob.dueDate).toLocaleDateString() : "N/A"}
                            </div>
                            <div>
                              <strong>Progress:</strong> {selectedJob.progress}%
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                </div>

                {/* BOQ Documents Table Format */}
                {modalType === "view" && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="px-4 py-3 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-800 flex items-center justify-center p-1.5 shadow-sm shrink-0">
                          <img
                            src={boqicon}
                            alt="BOQ"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm flex items-center gap-2">
                            BOQ Documents
                            {boqTableRows.length > 0 ? (
                              <span className="px-2 py-0.5 text-[10px] font-semibold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 rounded-full">
                                {boqTableRows.length} Available
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-[10px] font-semibold bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300 rounded-full">
                                Not available
                              </span>
                            )}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Bill of Quantities / Quotation Documents by Assigned Vendors
                          </p>
                        </div>
                      </div>
                    </div>

                    {loadingAssignedVendorsBoq ? (
                      <div className="p-6 text-center text-xs text-gray-500">
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent mb-2"></div>
                        <p>Loading BOQ documents...</p>
                      </div>
                    ) : boqTableRows.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-gray-50/80 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300 font-semibold border-b border-gray-200 dark:border-gray-700">
                            <tr>
                              <th className="px-4 py-2.5">#</th>
                              <th className="px-4 py-2.5">Vendor Name</th>
                              <th className="px-4 py-2.5">BOQ Attachment Name</th>
                              <th className="px-4 py-2.5">Status</th>
                              <th className="px-4 py-2.5 text-center">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-gray-700 dark:text-gray-200">
                            {boqTableRows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-gray-50/80 dark:hover:bg-gray-750 transition">
                                <td className="px-4 py-3 font-medium text-gray-400">{idx + 1}</td>
                                <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                                  <div className="flex items-center gap-2">
                                    <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                    <span>{row.vendorName || "N/A"}</span>
                                  </div>
                                  {row.vendorEmail && (
                                    <span className="text-[11px] text-gray-400 ml-5 block">{row.vendorEmail}</span>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className="font-mono text-[11px] text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded inline-block max-w-[320px] truncate"
                                    title={row.attachmentName}
                                  >
                                    {row.attachmentName}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                                    {row.status || "Quoted"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <div className="inline-flex items-center gap-1.5 justify-center">
                                    <button
                                      type="button"
                                      onClick={() => handleViewBoqDocument(row)}
                                      title="View BOQ Document"
                                      className="p-1.5 text-blue-600 hover:text-white hover:bg-blue-600 rounded-md transition shadow-sm border border-blue-200 dark:border-blue-700"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadBoq(row)}
                                      title="Download BOQ Document"
                                      className="p-1.5 text-emerald-600 hover:text-white hover:bg-emerald-600 rounded-md transition shadow-sm border border-emerald-200 dark:border-emerald-700"
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-6 text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 mb-1">
                          Not available
                        </span>
                        <p className="text-xs text-gray-400 mt-1">
                          No BOQ documents attached by assigned vendors for this job.
                        </p>
                      </div>
                    )}
                  </div>
                )}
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
                          {user?.currencySymbol} {selectedJob?.cost?.toLocaleString() || 0}
                        </div>

                        {/* Converted Cost */}
                        {selectedJob?.convertedCost ? (
                          <div className="text-xs text-gray-500 mt-1">
                            {user?.MainCurrencySymbol} {selectedJob.convertedCost.toLocaleString()}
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
                              selectedJob.createdAt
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
                  <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto overflow-x-auto">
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
                            uploadedBy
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
                              className="dark:hover:bg-gray-600 dark:text-white text-gray-800 hover:bg-gray-50 transition-colors duration-150"
                            >
                              <td className="px-4 py-2 text-sm ">
                                {doc.fileName}
                              </td>
                              <td className="px-4 py-2 text-sm ">
                                {new Date(doc.uploadedAt).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-2 text-sm ">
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
                <>
                  {/* Progress Section */}
                  <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                      Update Progress
                    </h4>
                    <div className="flex items-center space-x-4">
                      <label className="text-sm text-gray-700 dark:text-gray-300">Progress:</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={selectedJob?.progress || 0}
                        className="flex-1 accent-blue-600"
                        onChange={(e) =>
                          handleUpdateProgress(
                            selectedJob?.id,
                            parseInt(e.target.value)
                          )
                        }
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400 min-w-[3rem]">
                        {selectedJob?.progress || 0}%
                      </span>
                    </div>
                  </div>

                  {/* Grid Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">

                    {/* Assign to Team */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Assign to Team
                      </label>
                      <select
                        value={formData.teamId}
                        disabled={formData.assignedUserId}
                        onChange={(e) => {
                          const teamId = Number(e.target.value);
                          setFormData({
                            ...formData,
                            teamId,
                            assignedUserId: null, // reset user if team changes
                          });
                        }}
                        className="mt-1 dark:text-white dark:bg-gray-700 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value={0}>Select Team</option>
                        {Array.isArray(team) &&
                          team.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name} - {cat.teamLeadName}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Assign to User */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Assign to User
                      </label>
                      <select
                        value={formData.assignedUserId}
                        disabled={formData.teamId}
                        onChange={(e) => {
                          const userId = Number(e.target.value);
                          setFormData({
                            ...formData,
                            assignedUserId: userId,
                            teamId: null, // reset team if user selected
                          });
                        }}
                        className="mt-1 dark:text-white dark:bg-gray-700 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value={0}>Select User</option>
                        {Array.isArray(userData) &&
                          userData.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.firstName} {user.lastName}
                            </option>
                          ))}
                      </select>
                    </div>

                    {/* Started At Date Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Started At
                      </label>
                      <input
                        type="datetime-local"
                        name="startedAt"

                        value={formData.startedAt ? formData.startedAt : ""}

                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            startedAt: e.target.value,
                          })
                        }
                        className="mt-1 dark:text-white dark:bg-gray-700 block w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                  </div>
                </>
              )}

            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-2xl z-10">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 dark:bg-gray-600 dark:text-white"
              >
                Close
              </button>
              {modalType === "edit" && (<>
                {selectedJob?.status === 6 ? "" :
                  <>
                    {/* <button onClick={() => setIsOpen(true)} className="px-4 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700">
                      Complete Job
                    </button> */}
                    <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
                      Update Job
                    </button>
                  </>}
              </>
              )}
            </div>
          </div>

          {isOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-5 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Complete Job
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Please add a comment before completing this job.
                </p>

                {/* Comment box */}
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Enter your comment..."
                  className="w-full mt-4 p-2 border  rounded-md dark:bg-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none"
                  rows={4}
                />

                {/* Actions */}
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 border rounded-md text-sm text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCompleteJob}
                    disabled={loadingComplete}
                    className="px-4 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700 disabled:opacity-50"
                  >
                    {loadingComplete ? "Completing..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          )}





          {/* Add Document Modal */}
          {showAddModal && (
            <div className="fixed inset-0 flex items-center justify-center z-[60] p-3 sm:p-4">
              <div
                className="absolute inset-0 bg-black opacity-50"
                onClick={() => setShowAddModal(false)}
              ></div>

              <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 z-[70]">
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
                              <X className="h-5 w-5" />                </button>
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
                    className={`px-4 py-2 rounded-lg text-sm text-white ${uploadLoading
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
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 transition-opacity duration-300">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl h-[85dvh] flex flex-col animate-fadeIn border border-gray-200 dark:border-gray-700 overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl">📄</span>
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        Document Preview
                      </h3>
                      <span className="text-sm text-gray-500 dark:text-gray-300 truncate block">{currentDoc?.docType}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setOpenDoc(false)}
                    className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full p-2 transition-colors shrink-0"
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
                  ) : /\.(doc|docx|xls|xlsx|csv)$/i.test(currentDoc?.uri) ? (
                    <iframe
                      src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                        currentDoc?.uri
                      )}`}
                      title="Document Preview"
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
                      <p className="text-sm">⚠️ Direct preview is not supported for this file format.</p>
                      <button
                        type="button"
                        onClick={() => void openOrDownloadDocument(currentDoc?.uri, currentDoc?.fileName)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition"
                      >
                        Download / Open in New Tab
                      </button>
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

          {/* BOQ Extraction Modal */}
          <BOQExtractionModal
            isOpen={openBOQModal}
            onClose={() => setOpenBOQModal(false)}
            data={extractData}
            isLoading={loadingExtractBoq}
            onDownload={() => {
              if (selectedBoqDoc) {
                handleDownloadBoq(selectedBoqDoc);
              }
            }}
          />
        </div>
      )}
      <>

        {isOpenModel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md sm:w-96 p-5 sm:p-6 space-y-6 transform transition-all duration-200 scale-100">

              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-6 h-6 text-blue-500" />
                  <h3 className="text-xl font-bold dark:text-white text-gray-800">Update Job Status</h3>
                </div>
                <button
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
                  onClick={() => setIsOpenModel(false)}
                >
                  ✕
                </button>
              </div>

              {/* Status Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
                <select
                  className="mt-1 block w-full border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg p-2 text-gray-700 focus:ring-2 focus:ring-blue-300 focus:outline-none"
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
                <div className="w-full h-3 dark:text-white dark:bg-gray-700 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${progress < 40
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
                <label className="block text-sm font-medium text-gray-600 mb-1">Notes</label>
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
                  onClick={() => setIsOpenModel(false)}
                  disabled={loadingBtn} // disable while loading
                >
                  Cancel
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-white transition ${loadingBtn ? "bg-blue-300 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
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
        {showModalNotes && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 w-full max-w-xl rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300">

              {/* Header */}
              <div className="flex justify-between items-center px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white">
                <div>
                  <h2 className="text-lg font-semibold">Notes</h2>
                  <p className="text-xs opacity-80">{notes?.length || 0} total notes</p>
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
                    <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse"></div>
                  ))
                ) : notes?.length ? (
                  notes.map((note) => {
                    const isCurrentUser = note.isEditable;
                    const isEditing = editingNoteId === note.id;
                    return (
                      <div
                        key={note.id}
                        className={`flex items-start ${isCurrentUser ? "justify-end" : "justify-start"} gap-2`} // âœ… added gap-2 for spacing
                      >
                        {!isCurrentUser && (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold shadow-md">
                            {note?.addedByUserName?.charAt(0)?.toUpperCase() || ""}
                          </div>
                        )}

                        <div className={`relative max-w-sm group ${isCurrentUser ? "ml-auto" : "mr-auto"}`}>
                          {isEditing ? (
                            <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-2xl shadow-sm space-y-2 border border-gray-600">
                              <textarea
                                value={editingNoteText}
                                onChange={(e) => setEditingNoteText(e.target.value)}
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
        ${isCurrentUser
                                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-br-none"
                                  : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-600 rounded-bl-none"
                                }`}
                            >
                              <p className="text-sm leading-relaxed whitespace-pre-wrap w-full max-w-[240px] sm:w-60">{note.note}</p>

                              <div className={`flex justify-between text-xs mt-2 ${isCurrentUser ? "text-blue-100" : "text-gray-500 dark:text-gray-300"}`}>
                                <span className="truncate max-w-[120px] font-medium">{note.addedByUserName}</span>
                                <span>{formatDistanceToNow(new Date(note.addedOn))} ago</span>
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
                            {note?.addedByUserName?.charAt(0)?.toUpperCase() || ""}
                          </div>
                        )}
                      </div>

                    );
                  })
                ) : (
                  <p className="text-gray-500 dark:text-gray-300 text-sm text-center py-6">No notes yet. Add one below ✨</p>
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
                  onKeyDown={(e) => e.key === "Enter" && !addingNote && newNote.trim() && handleAddNote()}
                />
                <button
                  onClick={handleAddNote}
                  disabled={addingNote || !newNote.trim()}
                  className={`px-5 py-2 rounded-full text-sm font-medium shadow transition
            ${addingNote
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

      </>




      {Add && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col">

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
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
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
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Coordinates
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.coordinates}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            coordinates: e.target.value,
                          })
                        }
                        placeholder="28.7041,77.1025"
                        className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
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
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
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
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Priority</option>
                      {priorities?.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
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
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Estimated Hours
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.estimatedHours}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          estimatedHours: Number(e.target.value),
                        })
                      }
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div className="">
                    {/* Assign to Team */}
                    <label className="block text-sm font-medium text-gray-700">
                      Assign to Team
                    </label>
                    <select
                      value={formData.teamId}
                      onChange={(e) => {
                        const teamId = Number(e.target.value);
                        setFormData({
                          ...formData,
                          teamId,
                          assignedUserId: null, // reset user if team changes
                        });
                      }}
                      className="mt-1 dark:text-white dark:bg-gray-700 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"

                    >
                      <option value={0}>Select Team</option>
                      {Array.isArray(team) &&
                        team.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name} - {cat.teamLeadName}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="mt-4">
                    {/* Assign to User */}
                    <label className="block text-sm font-medium text-gray-700">
                      Assign to User
                    </label>
                    <select
                      value={formData.assignedUserId}
                      onChange={(e) => {
                        const userId = Number(e.target.value);
                        setFormData({
                          ...formData,
                          assignedUserId: userId,
                          teamId: null, // reset team if user selected
                        });
                      }}
                      className="mt-1 dark:text-white dark:bg-gray-700 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value={0}>Select User</option>
                      {Array.isArray(userData) &&
                        userData.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.firstName} {user.lastName}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Cost
                    </label>
                    <input
                      type="number"
                      value={formData.cost}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cost: Number(e.target.value),
                        })
                      }
                      className="mt-1 block w-full dark:text-white dark:bg-gray-700 border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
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
                      <>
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
                      </>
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

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm transform transition-all duration-300 border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Confirm Delete</h2>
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
                Are you sure you want to delete this note? This action cannot be undone.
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
};

export default VendorJobManagement;

