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
  RemoveFormatting,
  X,
  MessageSquare,
  FileText,
  Edit2,
  Trash2,
  AlertCircle,
  Star,
  LucideMapPinned,
  LocateFixed,
  FileDown,
  ExternalLink,
  FileSpreadsheet,
  Hourglass,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  Truck,
} from "lucide-react";
import boqicon from "../../../public/boqicon.png";
import { apiService, BASE_URL } from "../../services/api";
import { triggerDownload, openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import { formatDistanceToNow } from "date-fns";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import LocationPickerModal from "../Model/MaplocationModel";
import CountryCodeSelect from "../CountryCodeSelect";
import LoadingSpinner from "../LoadingSpinner";
import JobCompletionReportModal from "../Model/JobCompletionReportModal";
import { BOQExtractionModal } from "../common/BOQExtractionModal";
import { isJobCompleted } from "../../services/jobCompletionUtils";
import { getUserAddons, isModuleActive } from "../../services/utils";

const JobManagement = () => {
  const { state } = useLocation();

  const [loadingBtn, setLoadingbtn] = useState(false);
  const [searchTerm, setSearchTerm] = useState(state?.query || state?.title || "");
  const [statusFilter, setStatusFilter] = useState(state?.status || "all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [reportPeriods, setReportPeriods] = useState<{ id: number; name: string }[]>([]);
  const [periodFilter, setPeriodFilter] = useState<string | number>("all");
  const [dateFilter, setDateFilter] = useState<string>(new Date().toISOString().split("T")[0]);
  const [startDateFilter, setStartDateFilter] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 13);
    return d.toISOString().split("T")[0];
  });
  const [endDateFilter, setEndDateFilter] = useState<string>(new Date().toISOString().split("T")[0]);
  const [slaFilter, setSlaFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [Add, setShowModalAdd] = useState(false);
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
  const [assignedVendorsBoq, setAssignedVendorsBoq] = useState<any[]>([]);
  const [loadingAssignedVendorsBoq, setLoadingAssignedVendorsBoq] = useState<boolean>(false);
  const [extractData, setExtractData] = useState<any>(null);
  const [openBOQModal, setOpenBOQModal] = useState<boolean>(false);
  const [loadingExtractBoq, setLoadingExtractBoq] = useState<boolean>(false);
  const [selectedBoqDoc, setSelectedBoqDoc] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isloading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [notees, setNotees] = useState("");


  const [loadingNotes, setLoadingNotes] = useState(true);
  const [addingNote, setAddingNote] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [showModalNotes, setShowModalNotes] = useState(false);
  const [notes, setNotes] = useState([]);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [feedback, setFeedback] = useState({})
  const [projects, setProjects] = useState([]);
  const [projectPhase, setprojectPhase] = useState([]);

  // Job Approval Workflow State (for Pending & Unassigned jobs)
  const [workflowJob, setWorkflowJob] = useState<any | null>(null);
  const [showWorkflowModal, setShowWorkflowModal] = useState<boolean>(false);
  const [workflowLoading, setWorkflowLoading] = useState<boolean>(false);
  const [workflowExpandedJob, setWorkflowExpandedJob] = useState<number | null>(null);

  const [showWorkflowAssignModal, setShowWorkflowAssignModal] = useState<boolean>(false);
  const [workflowAssignVendors, setWorkflowAssignVendors] = useState<any[]>([]);
  const [workflowAssignLoading, setWorkflowAssignLoading] = useState<boolean>(false);

  const [openWorkflowConfirmModal, setOpenWorkflowConfirmModal] = useState<boolean>(false);
  const [workflowActionType, setWorkflowActionType] = useState<"approve" | "reject" | null>(null);
  const [workflowComment, setWorkflowComment] = useState<string>("");
  const [workflowRange, setWorkflowRange] = useState<number>(20);
  const [workflowCheckAvailability, setWorkflowCheckAvailability] = useState<boolean>(false);
  const [workflowVendors, setWorkflowVendors] = useState<any[]>([]);
  const [workflowLoadingVendor, setWorkflowLoadingVendor] = useState<boolean>(false);
  const [showWorkflowVendorModal, setShowWorkflowVendorModal] = useState<boolean>(false);
  const [workflowSubmitting, setWorkflowSubmitting] = useState<boolean>(false);
  const notesEndRef = useRef(null);
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();

  const isFieldTechnician = useMemo(() => {
    let roleName = user?.userRoleName || user?.role;
    if (!roleName) {
      try {
        const raw = localStorage.getItem("userData");
        if (raw) {
          const parsed = JSON.parse(raw);
          roleName = parsed?.userRoleName || parsed?.role;
        }
      } catch {
        // ignore
      }
    }
    const normalized = (roleName || "").toLowerCase().replace(/[\s_-]/g, "");
    return normalized === "fieldtechnician" || normalized === "technician";
  }, [user]);

  // SuperAdmin mode check
  const isSuperAdmin = user?.SuperAdminMode || user?.userRoleName === "SuperAdmin";

  // Check if moduleType 13 (SLA) add-on exists for the user
  const hasSLAModule = useMemo(() => {
    if (isSuperAdmin) return true;
    const addons = getUserAddons(user);
    return isModuleActive(addons, 13);
  }, [user, isSuperAdmin]);

  // Check if active moduleType 2 (PMS / Project Management) add-on exists for the user
  const hasProjectModule = useMemo(() => {
    if (isSuperAdmin) return true;
    const addons = getUserAddons(user);
    return isModuleActive(addons, 2);
  }, [user, isSuperAdmin]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<any>({});
  const [categorie, setCategory] = useState<any[]>([]);
  const [prioritie, setPriorities] = useState<any[]>([]);
  const [jobId, setJobId] = useState(null); // <-- Store JobId
  const [modalOpen, setModalOpen] = useState(false);
  const [activeBranch, setActiveBranch] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [tenants, setTenants] = useState([])
  // SLA Tracker state
  const [slaModalOpen, setSlaModalOpen] = useState(false);
  const [selectedJobForSLA, setSelectedJobForSLA] = useState<any>(null);
  const [slaPolicies, setSlaPolicies] = useState<any[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | number>("");
  const [slaPolicyFilterPriority, setSlaPolicyFilterPriority] = useState<string | number>("auto");
  const [loadingPoliciesForModal, setLoadingPoliciesForModal] = useState(false);
  const [startingSLA, setStartingSLA] = useState(false);
  const [slaInstancesMap, setSlaInstancesMap] = useState<Record<number, any>>({});
  const [slaPauseModalOpen, setSlaPauseModalOpen] = useState(false);
  const [jobToPause, setJobToPause] = useState<any>(null);
  const [slaPauseReason, setSlaPauseReason] = useState("");
  const [pausingSLA, setPausingSLA] = useState(false);
  const [resumingJobId, setResumingJobId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    description: "",
    category: "",
    priority: "",
    documents: [],
    jobLocation: "",
    latitude: 0,
    longitude: 0,
    contactCountryCode: "",
    projectId: "",
    projectPhaseId: "",
  });
  const [mapCenter, setMapCenter] = React.useState([
    formData.latitude,
    formData.longitude,
  ]);

  const [vendor, setVendor] = useState({
    latitude: 0, // default (Indore)
    longitude: 0,
    serviceRadius: 20000, // 20 km in meters
  });

  const steps = [
    { id: 1, name: "Personal Info", description: "Basic user details" },
    { id: 2, name: "Job Info", description: "Service request details" },
    { id: 3, name: "Review", description: "Review and submit" },
  ];
  React.useEffect(() => {
    if (selectedLocation?.length) {
      setFormData({
        ...formData,
        latitude: selectedLocation[0],
        longitude: selectedLocation[1],
      });
    }
  }, [selectedLocation]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${formData.latitude}&lon=${formData.longitude}&format=json`,
      )
        .then((res) => res.json())
        .then((data) => {
          setFormData({
            ...formData,
            jobLocation: data.display_name || "Address not found",
          });
          setErrors((prev) => ({ ...prev, jobLocation: "" }));
        })
        .catch(() => console.log("Unable to fetch address"));
    }
  }, [formData.latitude, formData.longitude]);

  const getTenantsList = async () => {
    try {
      const list = await apiService.getTenants();

      setTenants(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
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

  useEffect(() => {
    if (user?.tenantId) {
      getActiveBranchList();
    }
  }, [user?.tenantId]);

  const requestCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData((prev) => ({
            ...prev,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }));
          setErrors((prev) => ({ ...prev, latitude: "", longitude: "" }));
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
  console.log("mapCenter", mapCenter);
  console.log("vendor.serviceRadius", vendor.serviceRadius);

  const GetProjectPhaseList = async () => {
    try {
      const response = await apiService.getPhaseByProjectId(formData.projectId);
      console.log("User List:", response?.data);
      setprojectPhase(response?.data || []);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetCategroiesList = async () => {
    try {
      const response = await apiService.getserviceCategories();
      console.log("User List:", response?.data);
      setCategory(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    GetJobprioritiesList();
    GetCategroiesList();
    // getActiveBranchList();
    getTenantsList();
    if (hasSLAModule) {
      fetchSLAPolicies();
    }
  }, [hasSLAModule]);

  const validateStep = (step: number): boolean => {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,255}\.[a-zA-Z]{2,}$/;

    const phoneRegex = /^\+(?:[1-9]\d{0,3})(?:[\s-]?\d){6,19}$/;
    const newErrors: any = {};
    if (step === 1) {
      if (!formData.firstName) newErrors.firstName = "First Name is required";
      if (!formData.lastName) newErrors.lastName = "Last Name is required";
      if (!formData.email?.trim()) {
        newErrors.email = "Email is required";
      } else if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = "Enter a valid email address";
      }

      // PHONE
      if (!formData.phone?.trim()) {
        newErrors.phone = "Phone number is required";
      } else {
        // Extract only digits
        const digits = formData.phone.replace(/\D/g, "");
        if (digits.length < 10) {
          newErrors.phone = "Phone number must be at least 10 digits";
        }
      }
      if (!formData.location) newErrors.location = "Location is required";
    } else if (step === 2) {
      if (!formData.title) newErrors.title = "Job title is required";
      if (!formData.description) newErrors.description = "Description is required";

      if (!formData.category) newErrors.category = "Category is required";
      if (!formData.priority) newErrors.priority = "Priority is required";
      if (!formData.jobLocation)
        newErrors.jobLocation = "job Location is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {

    if (validateStep(currentStep)) setCurrentStep((prev) => prev + 1);
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    setLoading(true);

    try {

      const payload = {
        "branchId": formData.branchId,
        "firstName": formData.firstName,
        "lastName": formData.lastName,
        "email": formData.email,
        "phone": `${formData?.contactCountryCode || ""}${formData?.phone?.trim() || ""}`,
        "location": formData.location,
        "tenantId": Number(user?.tenantId)
      }
      // Call API
      const data = await apiService.createClinetRequest(payload);

      if (data?.isSuccess) {
        handleCreateJObSubmit(data?.data?.id)

      }
      // navigate("/");
    } catch (error) {
      setLoading(false);
      setErrors({ general: "An error occurred. Please try again." });
    }
  };

  const handleCreateJObSubmit = async (id) => {
    if (!validateStep(currentStep)) return;
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Simple fields

      formDataToSend.append("Location", formData.location || "");
      formDataToSend.append("BranchId", formData.branchId || null);
      formDataToSend.append("TenantId", user?.tenantId || "");
      formDataToSend.append("ClientId", id || "");
      // Job fields (all required keys)
      formDataToSend.append("Title", formData.title || "");
      formDataToSend.append("Description", formData.description || "");
      formDataToSend.append("Location", formData.jobLocation || "");
      formDataToSend.append("Latitude", formData.latitude || "");
      formDataToSend.append("Longitude", formData.longitude || "");
      formDataToSend.append("Priority", formData.priority || "");
      formDataToSend.append("CategoryId", formData.category || "");
      formDataToSend.append("ProjectId", formData.projectId || "");
      formDataToSend.append("projectphaseId", formData.projectPhaseId || "");


      // Attachments (multiple)
      if (formData.documents && formData.documents.length > 0) {
        formData.documents.forEach((file) => {
          formDataToSend.append("Attachments", file);
        });
      }



      // Call API
      const data = await apiService.createJobRequest(formDataToSend);

      setJobId(data?.message);
      setShowModal(true);
      setLoading(false);
      showSuccess(data?.message || "Service request submitted successfully");
      // navigate("/");
    } catch (error) {
      setLoading(false);
      setErrors({ general: "An error occurred. Please try again." });
    }
  };


  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login", { replace: true });
    }
  }, [isLoading, user, navigate]);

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
    setFeedback({})
    setShowModal(false)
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
    if (isFieldTechnician) {
      setAssignedVendorsBoq([]);
      return [];
    }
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
    if (isFieldTechnician) {
      return [];
    }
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
  }, [assignedVendorsBoq, selectedJob, jobDoc, isFieldTechnician]);

  const handleViewBoqDocument = async (doc: any) => {
    if (!doc || isFieldTechnician) return;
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
        contactPerson: doc?.vendorName || selectedJob?.customerName || "-",
        closingDate: selectedJob?.dueDate || "-",
      },
      items: [],
      extractionDetails: {
        fileName: fileName,
        items: [],
        header: {
          tenderNo: selectedJob?.jobNumber || selectedJob?.id || "-",
          contactName: doc?.vendorName || selectedJob?.customerName || "-",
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
    if (!doc || isFieldTechnician) return;

    const rawPath =
      doc.filePath || doc.uri || (typeof doc === "string" ? doc : "");

    if (!rawPath) return;

    const url =
      rawPath.startsWith("http://") ||
        rawPath.startsWith("https://") ||
        rawPath.startsWith("blob:")
        ? rawPath
        : `${BASE_URL}/${rawPath.replace(/^\/+/, "")}`;

    const fileName =
      doc.fileName ||
      doc.attachmentName ||
      rawPath.split("/").pop() ||
      "BOQ_Document.pdf";

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      await triggerDownload(blob, fileName);
    } catch (error) {
      console.error("BOQ download failed:", error);
      void openOrDownloadDocument(url, fileName);
    }
  };



  // Check if job is pending and has no assigned user
  const isJobPendingAndUnassigned = (job: any) => {
    const status = String(job?.statusName || "").toLowerCase();
    const isPending =
      status === "pending" ||
      job?.status === 1 ||
      job?.status === "1";
    const isUnassigned =
      (!job?.assignedUserName ||
        job?.assignedUserName === "Not yet" ||
        job?.assignedUserName.trim() === "") &&
      !job?.assignedUserId &&
      !job?.assignedUser;
    return isPending && isUnassigned;
  };

  const getWorkflowBoqDocument = (job: any) => {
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

  const getWorkflowBoqRows = (job: any) => {
    if (!job) return [];
    const rows: any[] = [];
    if (Array.isArray(workflowAssignVendors)) {
      workflowAssignVendors.forEach((v: any) => {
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

    const directBoq = getWorkflowBoqDocument(job);
    if (directBoq && !rows.some((r) => r.filePath === directBoq.filePath)) {
      rows.push({
        vendorName: job?.vendorName || "Job Attachment",
        attachmentName: directBoq.fileName || "BOQ Document",
        filePath: directBoq.filePath,
        status: job?.statusName || "Available",
        docType: "BOQ Document",
      });
    }

    return rows;
  };

  const handleOpenJobWorkflow = async (job: any) => {
    setWorkflowJob(job);
    setWorkflowExpandedJob(job?.id || null);
    setShowWorkflowModal(true);
    setWorkflowLoading(true);
    try {
      const res = await apiService.getJobById(job.id);
      if (res?.data) {
        setWorkflowJob(res.data);
      }
    } catch (err) {
      console.error("Error fetching job details for workflow:", err);
    } finally {
      setWorkflowLoading(false);
    }

    try {
      const vRes = await apiService.getClinetAssignVendor(job.id);
      setWorkflowAssignVendors(Array.isArray(vRes?.data) ? vRes.data : []);
    } catch { }
  };

  const handleWorkflowAssignVendorList = async (jobId: any) => {
    setWorkflowAssignLoading(true);
    setShowWorkflowAssignModal(true);
    try {
      const res = await apiService.getClinetAssignVendor(jobId);
      setWorkflowAssignVendors(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching assigned vendors:", err);
      setWorkflowAssignVendors([]);
    } finally {
      setWorkflowAssignLoading(false);
    }
  };

  const handleCheckNearByVendor = async (rangeValue?: number) => {
    if (!workflowJob) return;
    try {
      setWorkflowLoadingVendor(true);
      const targetRange = rangeValue ?? workflowRange;
      const filter: any = {
        CategoryId: workflowJob?.categoryId || workflowJob?.category,
        Latitude: workflowJob?.latitude,
        Longitude: workflowJob?.longitude,
        ServiceRange: targetRange,
      };
      const response = await apiService.getNearByVendor(filter);
      setWorkflowVendors(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Error checking nearby vendors:", error);
      setWorkflowVendors([]);
    } finally {
      setWorkflowLoadingVendor(false);
    }
  };

  useEffect(() => {
    if (workflowJob && openWorkflowConfirmModal && workflowActionType === "approve") {
      handleCheckNearByVendor();
    }
  }, [workflowJob, openWorkflowConfirmModal, workflowActionType]);

  const handleConfirmWorkflowAction = async () => {
    if (!workflowJob || !workflowActionType) return;
    try {
      setWorkflowSubmitting(true);
      const jobId = workflowJob.id;
      const isCustomerJob = Boolean(workflowJob.customerId && !workflowJob.clientId);

      let response;
      if (workflowActionType === "approve") {
        const payload = {
          jobId: jobId,
          comments: workflowComment,
          serviceRange: workflowRange,
        };
        response = isCustomerJob
          ? await apiService.getCustomerJobApproveById(jobId, payload)
          : await apiService.getJobApproveById(jobId, payload);
      } else if (workflowActionType === "reject") {
        const payload = {
          jobId: jobId,
          comments: workflowComment,
        };
        response = isCustomerJob
          ? await apiService.getCustomerJobRejectById(jobId, payload)
          : await apiService.getJobRejectById(jobId, payload);
      }

      if (response?.statusCode === 200 || response?.isSuccess) {
        showSuccess(
          workflowActionType === "approve"
            ? "Job approved successfully"
            : "Job rejected successfully"
        );
        setOpenWorkflowConfirmModal(false);
        setShowWorkflowModal(false);
        setWorkflowComment("");
        setWorkflowRange(20);
        setWorkflowCheckAvailability(false);
        GetJobList({
          Status: statusFilter,
          Priority: priorityFilter,
          Period: periodFilter,
          Date: dateFilter,
          StartDate: startDateFilter,
          EndDate: endDateFilter,
          Search: debouncedSearch,
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
        });
      } else {
        showError(response?.message || "Something went wrong, please try again");
      }
    } catch (error: any) {
      console.error("Workflow action error:", error);
      showError(error?.message || `Failed to ${workflowActionType} job`);
    } finally {
      setWorkflowSubmitting(false);
    }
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

  const sortJobsByLatest = (items: any[] = []) =>
    [...items].sort((a, b) => {
      const getTime = (job: any) => {
        const dateValue = job?.createdAt || job?.updatedAt || job?.createdOn || job?.id;
        const parsed = Date.parse(String(dateValue));
        return Number.isNaN(parsed) ? Number(job?.id || 0) : parsed;
      };
      return getTime(b) - getTime(a);
    });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);

  const handleViewJob = (job: any) => {
    handleRating(job);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files)); // store multiple files
    }
  };
  const GetProjectList = async () => {
    try {
      const response = await apiService.getActiveProject();
      console.log("User List:", response?.data);
      setProjects(response?.data);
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
    VendorId,
    TeamId,
    UserId,
    Period,
    Date: filterDate,
    StartDate,
    EndDate,
    Search,
    PageNumber,
    PageSize,
    SortColumn,
    SortOrder,
  }: {
    Status?: string;
    Priority?: string;
    VendorId?: string;
    TeamId?: string;
    UserId?: string;
    Period?: number | string;
    Date?: string;
    StartDate?: string;
    EndDate?: string;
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
      if (TeamId && TeamId !== "all") filters.TeamId = TeamId;

      const activePeriod = Period !== undefined ? Period : periodFilter;
      const numPeriod = Number(activePeriod);
      if (activePeriod && activePeriod !== "all" && !isNaN(numPeriod) && numPeriod > 0) {
        filters.Period = numPeriod;
        if (numPeriod === 1) {
          const d = filterDate || dateFilter;
          if (d) filters.Date = d;
        } else if (numPeriod === 4) {
          const s = StartDate || startDateFilter;
          const e = EndDate || endDateFilter;
          if (s) filters.StartDate = s;
          if (e) filters.EndDate = e;
        }
      }

      const activeSearch = Search !== undefined ? Search : debouncedSearch;
      if (activeSearch?.trim()) filters.Search = activeSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;
      if (user?.userTypeName == "VendorStaff") {
        filters.UserId = user?.id;
      } else if (UserId) {
        filters.UserId = UserId;
      }

      const response = await apiService.getJobs(filters);
      const items = response?.data?.items || (Array.isArray(response?.data) ? response?.data : []);

      setJobs(sortJobsByLatest(items));
      setTotalCount(response?.data?.totalCount || items.length || 0);
      setLoading(false);
      if (hasSLAModule) {
        fetchSLAInstances();
      }

      return response;
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
      setLoading(false);

      return null;
    }
  };

  const fetchSLAInstances = async () => {
    try {
      const res = await apiService.getSLAInstances({ PageSize: 500 });
      const items = res?.data?.items || (Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []));
      const map: Record<number, any> = {};
      items.forEach((inst: any) => {
        const eid = Number(inst.entityId);
        if (!isNaN(eid) && eid > 0 && String(inst.entityType || "").toLowerCase() === "job" && inst.status !== 3 && inst.status !== 5) {
          map[eid] = inst;
        }
      });
      setSlaInstancesMap(map);
    } catch (err) {
      console.error("Failed to load SLA instances for jobs", err);
    }
  };

  const resolveJobPriorityId = (job: any): number => {
    if (!job) return 1;
    if (typeof job.priority === "number" && job.priority >= 1 && job.priority <= 4) return job.priority;
    if (typeof job.priorityId === "number" && job.priorityId >= 1 && job.priorityId <= 4) return job.priorityId;
    const str = String(job.priority || job.priorityName || "").toLowerCase().trim();
    if (str === "4" || str.includes("crit") || str.includes("urgent")) return 4;
    if (str === "3" || str.includes("high")) return 3;
    if (str === "2" || str.includes("med")) return 2;
    if (str === "1" || str.includes("low")) return 1;
    return 1;
  };

  const fetchSLAPoliciesForPriority = async (priorityId?: number | string) => {
    try {
      setLoadingPoliciesForModal(true);
      if (priorityId && priorityId !== "all") {
        const res = await apiService.getSLAPoliciesByPriority(Number(priorityId));
        const list = Array.isArray(res?.data) ? res.data : (res?.data?.items || res || []);
        if (Array.isArray(list) && list.length > 0) {
          setSlaPolicies(list);
          setSelectedPolicyId(list[0]?.id || "");
          return;
        }
      }
      // Fallback to all active policies if none match priority or 'all' selected
      const fallbackRes = await apiService.getActiveSLAPolicies();
      const fallbackList = Array.isArray(fallbackRes?.data) ? fallbackRes.data : (fallbackRes?.data?.items || fallbackRes || []);
      const policiesList = Array.isArray(fallbackList) ? fallbackList : [];
      setSlaPolicies(policiesList);
      if (policiesList.length > 0) {
        if (priorityId && priorityId !== "all") {
          const match = policiesList.find((p: any) => Number(p.priority) === Number(priorityId));
          setSelectedPolicyId(match ? match.id : (policiesList[0]?.id || ""));
        } else {
          setSelectedPolicyId(policiesList[0]?.id || "");
        }
      }
    } catch (err) {
      console.error("Failed to load SLA policies by priority", err);
    } finally {
      setLoadingPoliciesForModal(false);
    }
  };

  const fetchSLAPolicies = async () => {
    try {
      const res = await apiService.getActiveSLAPolicies();
      const list = Array.isArray(res?.data) ? res.data : (res?.data?.items || res || []);
      setSlaPolicies(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load SLA policies", err);
    }
  };

  const getSLAPolicyDisplayName = (policyId?: number | string) => {
    if (!policyId) return "";
    const found = (slaPolicies || []).find((p: any) => Number(p.id) === Number(policyId));
    return found?.name || found?.code || `Policy #${policyId}`;
  };

  const handleOpenSLAModal = (job: any) => {
    setSelectedJobForSLA(job);
    setSelectedPolicyId("");
    const jobPrio = resolveJobPriorityId(job);
    setSlaPolicyFilterPriority(jobPrio);
    setSlaModalOpen(true);
    if (slaPolicies.length === 0) {
      fetchSLAPolicies();
    }
    fetchSLAPoliciesForPriority(jobPrio);
  };

  const handleStartSLAForJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPolicyId || !selectedJobForSLA) {
      showError("Please select an SLA policy");
      return;
    }
    try {
      setStartingSLA(true);
      const payload = {
        slaPolicyId: Number(selectedPolicyId),
        entityType: "Job",
        entityId: Number(selectedJobForSLA.id),
        startedAt: new Date().toISOString(),
      };
      await apiService.startSLAInstance(payload);
      showSuccess(`SLA Tracker started successfully for Job #${selectedJobForSLA.id}!`);
      setSlaModalOpen(false);
      setSelectedJobForSLA(null);
      // Instantly refresh SLA map to show active tracker and hide the start SLA button
      fetchSLAInstances();
    } catch (err: any) {
      showError(err?.message || "Failed to start SLA Tracker");
    } finally {
      setStartingSLA(false);
    }
  };

  const handleOpenPauseModal = (job: any) => {
    setJobToPause(job);
    setSlaPauseReason("");
    setSlaPauseModalOpen(true);
  };

  const handleConfirmPauseSLA = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeSLA = jobToPause && slaInstancesMap[jobToPause.id];
    if (!activeSLA) return;
    try {
      setPausingSLA(true);
      await apiService.pauseSLAInstance({
        slaInstanceId: activeSLA.id,
        reason: slaPauseReason.trim() || undefined,
      });
      showSuccess(`SLA clock paused for Job #${jobToPause.id}`);
      setSlaPauseModalOpen(false);
      setJobToPause(null);
      fetchSLAInstances();
    } catch (err: any) {
      showError(err?.message || "Failed to pause SLA clock");
    } finally {
      setPausingSLA(false);
    }
  };

  const handleResumeSLAForJob = async (job: any) => {
    const activeSLA = slaInstancesMap[job.id];
    if (!activeSLA) return;
    try {
      setResumingJobId(job.id);
      await apiService.resumeSLAInstance(activeSLA.id);
      showSuccess(`SLA clock resumed for Job #${job.id}`);
      fetchSLAInstances();
    } catch (err: any) {
      showError(err?.message || "Failed to resume SLA clock");
    } finally {
      setResumingJobId(null);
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



  const handleUpdateProgress = (jobId: number, progress: number) => {
    console.log(`Updating job ${jobId} progress to ${progress}%`);
  };


  const handleRating = async (user: any) => {

    try {
      if (user?.isRated === false || user?.isRated === null) {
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
    } catch (error) {
      console.error("Failed to fetch feedback:", error);

    }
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
      if (response?.data) {
        setSelectedJob(response.data);
      }

      await Promise.all([
        GetJobDocumentDetail(id),
        !isFieldTechnician ? fetchJobAssignedVendorsBoq(id) : Promise.resolve([]),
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

  const GetReportPeriodsList = async () => {
    try {
      const response = await apiService.getJobReportPeriods();
      const list = Array.isArray(response) ? response : (Array.isArray(response?.data) ? response.data : []);
      if (list.length > 0) {
        setReportPeriods(list);
      }
    } catch (error) {
      console.error("Error fetching report periods:", error);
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
    GetReportPeriodsList();
  }, []);


  useEffect(() => {
    if (Add && hasProjectModule) {
      GetProjectList();
    }
  }, [Add, hasProjectModule]);

  useEffect(() => {
    if (formData?.projectId && hasProjectModule) {
      GetProjectPhaseList();
    }
  }, [formData.projectId, hasProjectModule]);

  useEffect(() => {
    if (formData?.vendorId) {
      GetUserbyVendorId(formData?.vendorId);
      GetTeambyVendorId(formData?.vendorId);
    }
  }, [formData?.vendorId]);



  useEffect(() => {
    GetJobList({
      Status: statusFilter,
      Priority: priorityFilter,
      Period: periodFilter,
      Date: dateFilter,
      StartDate: startDateFilter,
      EndDate: endDateFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  }, [
    statusFilter,
    priorityFilter,
    periodFilter,
    dateFilter,
    startDateFilter,
    endDateFilter,
    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);



  const handleSort = (column: string) => {
    const newOrder = sortColumn === column ? (sortOrder === "asc" ? "desc" : "asc") : "asc";
    if (sortColumn === column) {
      setSortOrder(newOrder);
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }

    // refetch data with updated sorting
    GetJobList({
      Status: statusFilter,
      Priority: priorityFilter,
      Period: periodFilter,
      Date: dateFilter,
      StartDate: startDateFilter,
      EndDate: endDateFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: column,
      SortOrder: newOrder,
    });
  };




  useEffect(() => {
    if (status == "6") {
      setProgress(100);
    } else if (status == "") {
      setProgress(0);
    }
  }, [status]);
  return (
    <div className="">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Job Management</h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Track job details, progress status, and client updates
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isFieldTechnician && (
            <Link
              to="/admin/bulk-import"
              className="border border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-3 py-2 rounded-lg flex items-center font-medium text-xs sm:text-sm transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 mr-1.5" />
              Bulk Import
            </Link>
          )}
          {!user?.SuperAdminMode && !isFieldTechnician ? (
            <button
              onClick={handleAddJob}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg flex items-center text-xs sm:text-sm font-medium"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create Job
            </button>
          ) : null}
        </div>
      </div>


      <ModuleStatsTabs moduleId={5} />

      {/* Filters and Search */}
      {loading ? (
        // 🔹 Loader State
        <TableSkeleton rows={7} columns={7} />
      ) : (
        <div className="card mt-4 !p-0 overflow-hidden dark:bg-gray-800 dark:border-gray-700">
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="w-full sm:flex-1 sm:max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search jobs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-2 dark:text-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 items-center">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm sm:min-w-[120px]"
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
                  className="w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm sm:min-w-[120px]"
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
                {/* Period Filter */}
                <select
                  value={periodFilter}
                  onChange={(e) => {
                    const val = e.target.value === "all" ? "all" : Number(e.target.value);
                    setPeriodFilter(val as any);
                    setPageNumber(1);
                  }}
                  className="w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm sm:min-w-[130px]"
                >
                  <option value="all">All Dates</option>
                  {reportPeriods.map((period) => (
                    <option key={period.id} value={period.id}>
                      {period.name}
                    </option>
                  ))}
                </select>

                {/* Period = 1: Single Date Picker */}
                {Number(periodFilter) === 1 && (
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => {
                      setDateFilter(e.target.value);
                      setPageNumber(1);
                    }}
                    className="col-span-2 sm:col-span-1 w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm"
                  />
                )}

                {/* Period = 4: Start Date & End Date */}
                {Number(periodFilter) === 4 && (
                  <div className="col-span-2 flex items-center gap-1.5 w-full sm:w-auto">
                    <input
                      type="date"
                      value={startDateFilter}
                      onChange={(e) => {
                        setStartDateFilter(e.target.value);
                        setPageNumber(1);
                      }}
                      className="flex-1 min-w-0 px-2.5 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm"
                    />
                    <span className="text-gray-400 text-xs">to</span>
                    <input
                      type="date"
                      value={endDateFilter}
                      onChange={(e) => {
                        setEndDateFilter(e.target.value);
                        setPageNumber(1);
                      }}
                      className="flex-1 min-w-0 px-2.5 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm"
                    />
                  </div>
                )}
                {/* SLA Filter */}
                {hasSLAModule && (
                  <select
                    value={slaFilter}
                    onChange={(e) => setSlaFilter(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-xs sm:text-sm sm:min-w-[135px]"
                  >
                    <option value="all">All SLA (All Jobs)</option>
                    <option value="with_sla">⏱️ Active SLA Only</option>
                    <option value="no_sla">Without SLA</option>
                  </select>
                )}
                <button className="w-full sm:w-auto justify-center px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200 text-gray-700 rounded-xl sm:rounded-lg font-medium transition-colors text-xs sm:text-sm flex items-center">
                  <Download className="w-4 h-4 mr-1.5" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Jobs Table */}
          {(() => {
            const displayedJobs = (jobs || []).filter((job) => {
              if (!hasSLAModule || slaFilter === "all") return true;
              const hasActiveSLA = Boolean(job?.id && slaInstancesMap[Number(job.id)]);
              const isClosed = ["completed", "cancelled", "rejected"].includes(job?.statusName?.toLowerCase() || "");
              if (slaFilter === "with_sla") return hasActiveSLA && !isClosed;
              if (slaFilter === "no_sla") return !hasActiveSLA || isClosed;
              return true;
            });

            return (
              <>
                {/* Native Mobile Card List */}
                <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-700">
                  {displayedJobs?.length > 0 ? (
                    displayedJobs.map((job) => {
                      const activeSLA = (job?.id && slaInstancesMap[Number(job.id)]) || null;
                      const isJobClosed = ["completed", "cancelled", "rejected"].includes(job?.statusName?.toLowerCase() || "");
                      return (
                        <div
                          key={job.id}
                          className="p-4 space-y-3 bg-white dark:bg-gray-800"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                                {job.title}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                #{job.id} {job.category ? `• ${job.category}` : ""}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                              {getStatusBadge(job.statusName)}
                              {getPriorityBadge(job.priorityName)}
                            </div>
                          </div>

                          <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                              <span className="truncate">{job.location || "N/A"}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-gray-500 dark:text-gray-400">
                                {job.assignedUserName || job?.teamName || "Unassigned"}
                              </span>
                              {job.dueDate && (
                                <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {new Date(job.dueDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>

                          {job.progress ? (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                                <div
                                  className="bg-green-600 h-1.5 rounded-full"
                                  style={{ width: `${job.progress || 0}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">
                                {job.progress}%
                              </span>
                            </div>
                          ) : null}

                          {hasSLAModule && activeSLA && !isJobClosed && (
                            <div className="flex items-center justify-between text-xs bg-gray-50 dark:bg-gray-900/50 px-3 py-2 rounded-xl">
                              <span className="font-medium text-gray-700 dark:text-gray-300 truncate max-w-[160px]">
                                {activeSLA.slaPolicyName || getSLAPolicyDisplayName(activeSLA.slaPolicyId) || `Policy #${activeSLA.slaPolicyId}`}
                              </span>
                              {activeSLA.status === 2 ? (
                                <button
                                  onClick={() => handleResumeSLAForJob(job)}
                                  disabled={resumingJobId === job.id}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800"
                                >
                                  <Play className="w-3 h-3" />
                                  {resumingJobId === job.id ? "Resuming..." : "Resume SLA"}
                                </button>
                              ) : (
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${activeSLA.status === 4 || activeSLA.resolutionBreached ? "bg-red-100 text-red-700" : "bg-indigo-100 text-indigo-700"}`}>
                                  {activeSLA.status === 4 || activeSLA.resolutionBreached ? "SLA Breached" : "SLA Active"}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Touch-friendly Mobile Actions */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              onClick={() => handleViewJob(job)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold active:scale-95 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </button>
                            {isJobPendingAndUnassigned(job) && (
                              <button
                                onClick={() => handleOpenJobWorkflow(job)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold active:scale-95 transition"
                              >
                                <ClipboardList className="w-3.5 h-3.5" />
                                Details
                              </button>
                            )}
                            {isJobCompleted(job) && (
                              <button
                                onClick={() => handleOpenCompletionReport(job)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold active:scale-95 transition"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                Report
                              </button>
                            )}
                            {!user?.SuperAdminMode && (
                              <>
                                <button
                                  onClick={() => handleAddJobDocument(job, "document")}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-semibold active:scale-95 transition"
                                >
                                  <Paperclip className="w-3.5 h-3.5" />
                                  Docs
                                </button>
                                <button
                                  onClick={() => {
                                    setShowModalNotes(true);
                                    setSelectedJob(job);
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-semibold active:scale-95 transition"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  Notes
                                </button>
                                <button
                                  onClick={() => {
                                    setIsOpen(true);
                                    setSelectedJob(job);
                                    setStatus(job?.status);
                                    setProgress(job?.progress === null ? 0 : job?.progress);
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-semibold active:scale-95 transition"
                                >
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  Status
                                </button>
                              </>
                            )}
                            {hasSLAModule && !activeSLA && (job?.statusName?.toLowerCase() === "pending" || job?.status == 1 || job?.status == "1") && (
                              <button
                                onClick={() => handleOpenSLAModal(job)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold active:scale-95 transition"
                              >
                                <Hourglass className="w-3.5 h-3.5" />
                                Start SLA
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                      <Users className="w-6 h-6 mb-2" />
                      <p className="text-sm">No jobs found</p>
                    </div>
                  )}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block table-container">
                {displayedJobs?.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {[
                          { key: "title", label: "Job " },
                          { key: "location", label: "Location" },
                          { key: "priorityName", label: "Priority" },
                          { key: "statusName", label: "Status" },
                          ...(hasSLAModule ? [{ key: "sla", label: "SLA Tracker" }] : []),
                          { key: "assignedTo", label: "Assigned To" },
                          { key: "progress", label: "Progress" },
                          { key: "dueDate", label: "Due Date" },
                        ].map((col) => (
                          <th
                            key={col.key}
                            onClick={() => handleSort(col.key)}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none"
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
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {displayedJobs.map((job) => {
                        const activeSLA = (job?.id && slaInstancesMap[Number(job.id)]) || null;
                        const isJobClosed = ["completed", "cancelled", "rejected"].includes(job?.statusName?.toLowerCase() || "");
                        return (
                          <tr
                            key={job.id}
                            className="hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <td className="px-6 py-4">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {job.title}
                                  </span>

                                </div>
                                <div className="text-xs text-gray-500 truncate max-w-xs">
                                  #{job.id} • {job.category}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center text-sm text-gray-900 max-w-xs">
                                <MapPin className="w-4 h-4 mt-0.5 sm:mt-0 text-gray-400 shrink-0" />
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
                            {/* SLA Tracker Cell */}
                            {hasSLAModule && (
                              <td className="px-6 py-4 whitespace-nowrap">
                                {activeSLA && !isJobClosed ? (
                                  <div className="space-y-1">
                                    {activeSLA.status === 2 ? (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleResumeSLAForJob(job);
                                        }}
                                        disabled={resumingJobId === job.id}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-900/40 dark:hover:bg-amber-900/60 dark:text-amber-300 border border-amber-300 transition cursor-pointer"
                                        title="SLA is Paused. Click to resume tracker"
                                      >
                                        <Play className="w-3 h-3 text-amber-700 fill-amber-700" />
                                        <span>{resumingJobId === job.id ? "Resuming..." : "Paused (Resume)"}</span>
                                      </button>
                                    ) : (
                                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${activeSLA.status === 4 || activeSLA.resolutionBreached
                                        ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border border-red-200"
                                        : "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-200"
                                        }`}>
                                        <Clock className="w-3 h-3" />
                                        {activeSLA.status === 4 || activeSLA.resolutionBreached ? "Breached" : "Active"}
                                      </span>
                                    )}
                                    <div
                                      className="text-[11px] font-medium text-gray-700 dark:text-gray-300 truncate max-w-[150px]"
                                      title={activeSLA.slaPolicyName || getSLAPolicyDisplayName(activeSLA.slaPolicyId)}
                                    >
                                      {activeSLA.slaPolicyName || getSLAPolicyDisplayName(activeSLA.slaPolicyId) || activeSLA.slaPolicyCode || `Policy #${activeSLA.slaPolicyId}`}
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-xs text-gray-400 italic">Not Tracked</span>
                                )}
                              </td>
                            )}
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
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
                              {job.progress ? <div className="flex items-center">
                                <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                  <div
                                    className="bg-green-600 h-2 rounded-full"
                                    style={{
                                      width: `${job.progress ? job.progress : 0}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-xs text-gray-600">
                                  {job.progress}%
                                </span>
                              </div> : <div className="text-xs text-gray-500">
                                Not yet
                              </div>}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center text-sm text-gray-900">
                                {job.dueDate ?
                                  <>
                                    <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                                    {new Date(job.dueDate).toLocaleDateString()}</> : "N/A"}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <div className="relative group inline-flex items-center">
                                  <button
                                    onClick={() => handleViewJob(job)}
                                    className="text-blue-600 hover:text-blue-900 p-0.5 rounded hover:bg-blue-50 transition"
                                    title="View Job"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-0.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap pointer-events-none z-30">
                                    View Job
                                  </span>
                                </div>
                                {isJobPendingAndUnassigned(job) && (
                                  <div className="relative group inline-flex items-center">
                                    <button
                                      onClick={() => handleOpenJobWorkflow(job)}
                                      className="text-blue-600 hover:text-blue-900 p-0.5 rounded hover:bg-blue-50 transition"
                                      title="Job Details"
                                    >
                                      <ClipboardList className="w-4 h-4" />
                                    </button>
                                    <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-0.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap pointer-events-none z-30">
                                      Job Details
                                    </span>
                                  </div>
                                )}
                                {isJobCompleted(job) && (
                                  <button
                                    onClick={() => handleOpenCompletionReport(job)}
                                    className="text-emerald-600 hover:text-emerald-800 transition-colors p-0.5 rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                                    title="Export Job Completion Report"
                                  >
                                    <FileDown className="w-4 h-4 text-emerald-600" />
                                  </button>
                                )}
                                {!user?.SuperAdminMode ? <>
                                  <button
                                    onClick={() =>
                                      handleAddJobDocument(job, "document")
                                    }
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

                                  <button
                                    onClick={() => {
                                      setIsOpen(true);
                                      setSelectedJob(job);
                                      setStatus(job?.status);
                                      setProgress(
                                        job?.progress === null ? 0 : job?.progress,
                                      );
                                    }}
                                    className="text-blue-500 hover:text-blue-900"
                                    title="Status"
                                  >
                                    <AlertCircle className="w-4 h-4" />
                                  </button></> : ""}
                                {hasSLAModule && !activeSLA && (job?.statusName?.toLowerCase() === "pending" || job?.status == 1 || job?.status == "1") && (
                                  <button
                                    onClick={() => handleOpenSLAModal(job)}
                                    className="text-indigo-600 hover:text-indigo-900 transition-colors p-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
                                    title="Start SLA Tracker"
                                  >
                                    <Hourglass className="w-4 h-4 text-indigo-600" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  // 🔹 Empty State
                  <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                    <Users className="w-6 h-6 mb-2" />
                    <p className="text-sm">No jobs found</p>
                  </div>
                )}
                </div>
              </>
            );
          })()}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6">
            {/* Left side: Showing entries */}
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

            {/* Right side: Pagination Controls */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={pageNumber === 1}
                className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50"
              >
                Prev
              </button>

              {/* Page numbers */}
              {Array.from(
                { length: Math.ceil(totalCount / pageSize) },
                (_, i) => i + 1,
              )
                .slice(
                  Math.max(0, pageNumber - 3), // show few pages before current
                  pageNumber + 2, // show few pages after current
                )
                .map((num) => (
                  <button
                    key={num}
                    onClick={() => setPageNumber(num)}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${pageNumber === num
                      ? "bg-blue-600 text-white"
                      : "bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
                      }`}
                  >
                    {num}
                  </button>
                ))}

              <button
                onClick={() =>
                  setPageNumber((prev) =>
                    prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev,
                  )
                }
                disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-500 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50"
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
                className="sm:ml-3 px-3 py-2 border rounded-md text-sm dark:text-white dark:bg-gray-700 dark:border-gray-600"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md sm:w-96 p-5 sm:p-6 space-y-6 transform transition-all duration-200 scale-100">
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
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Progress: <span className="font-semibold">{progress}%</span>
              </label>

              {/* Progress Bar */}
              <div className="w-full h-3 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
                <div
                  className={`
        h-3 rounded-full transition-all duration-300
        ${status === ""
                      ? "bg-red-500"
                      : status == "5"
                        ? "bg-yellow-400"
                        : status == "6"
                          ? "bg-green-500"
                          : "bg-blue-500"
                    }
      `}
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              {/* Progress Slider */}
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={progress}
                disabled={status === "6"}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full mt-4 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Notes
              </label>
              <textarea
                className="
                w-full
                rounded-2xl
                border border-gray-200 dark:border-gray-800
                bg-white dark:bg-gray-900
                text-gray-800 dark:text-white
                px-4 py-3
                placeholder:text-gray-400
                focus:ring-2 focus:ring-blue-500
                resize-none
                transition
              "
                rows={4}
                placeholder="Add your notes here..."
                value={notees}
                onChange={(e) => setNotees(e.target.value)}
              />
            </div>
            {/* Notes Textbox */}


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
                className={`px-4 py-2 rounded-lg text-white transition ${loadingBtn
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col">
            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "view"
                  ? "Job Details"
                  : modalType === "edit"
                    ? "Update Job"
                    : "Documents"}
              </h3>
              <div className="flex items-center gap-2">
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
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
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
                              <strong>Assigned Vendor:</strong>{" "}
                              {assignedVendorsBoq && assignedVendorsBoq.length > 0 ? (
                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                  {assignedVendorsBoq
                                    .map((v: any) => v.vendorName || v.name)
                                    .filter(Boolean)
                                    .join(", ")}
                                </span>
                              ) : selectedJob.vendorName ? (
                                <span className="font-medium text-gray-900 dark:text-gray-100">{selectedJob.vendorName}</span>
                              ) : (
                                <span className="text-gray-400 italic">Not assigned</span>
                              )}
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


{/* Assigned Vendors (Matching ClientManagement exact UI) */}
                {modalType === "view" && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-5 space-y-3">
                    {/* Header */}
                    <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-3">
                      <h2 className="text-base font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        Assigned Vendors
                        {assignedVendorsBoq?.length > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                            {assignedVendorsBoq.length}
                          </span>
                        )}
                      </h2>
                      <div className="relative group inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => handleWorkflowAssignVendorList(selectedJob?.id)}
                          className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 transition shadow-xs"
                          title="Assign Vendor"
                        >
                          <Users className="w-4 h-4 text-gray-700" />
                        </button>
                        <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-0.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap pointer-events-none z-30">
                          Assign Vendor
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Review vendors assigned to this job. Each card shows vendor details and current status.
                    </p>

                    {/* Vendor List */}
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500 transition-all duration-200">
                      {loadingAssignedVendorsBoq ? (
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-full max-w-full space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm animate-pulse"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                                  <div className="space-y-2">
                                    <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                    <div className="h-2 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                  </div>
                                </div>
                                <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : assignedVendorsBoq && assignedVendorsBoq.length > 0 ? (
                        assignedVendorsBoq.map((vendor: any) => (
                          <div
                            key={vendor.id}
                            className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 dark:bg-gray-750 hover:bg-white dark:hover:bg-gray-700"
                          >
                            {/* Left Section */}
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-300 font-semibold shrink-0">
                                {vendor?.vendorName?.charAt(0)?.toUpperCase() || "V"}
                              </div>
                              <div>
                                <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                  {vendor.vendorName}
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {vendor.vendorEmail}
                                </p>
                              </div>
                            </div>

                            {/* Right Section */}
                            <div className="flex items-center gap-3">
                              {vendor.boqAttachment && (
                                <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg border border-blue-200 dark:border-blue-800">
                                  <img src={boqicon} alt="BOQ" className="w-3.5 h-3.5 object-contain" />
                                  <span
                                    className="text-[11px] font-mono text-gray-700 dark:text-gray-300 max-w-[130px] truncate"
                                    title={typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ"}
                                  >
                                    {typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleViewBoqDocument({
                                        filePath: vendor.boqAttachment,
                                        fileName: typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ Document",
                                        docType: "BOQ Document",
                                      })
                                    }
                                    className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded transition"
                                    title="View BOQ Document"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  vendor.status === "Accepted"
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                    : vendor.status === "Assigned"
                                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                                    : vendor.status === "Cancelled"
                                    ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                                    : vendor.status === "Completed"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                    : vendor.status === "InProgress"
                                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                                    : vendor.status === "Locked"
                                    ? "bg-gray-300 text-gray-700 dark:bg-gray-600 dark:text-gray-200"
                                    : vendor.status === "OnHold"
                                    ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
                                    : vendor.status === "Pending"
                                    ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
                                    : vendor.status === "Rejected"
                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                                    : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                }`}
                              >
                                {vendor.status}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : selectedJob.vendorName ? (
                        <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-750">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-300 font-semibold shrink-0">
                              {selectedJob.vendorName?.charAt(0)?.toUpperCase() || "V"}
                            </div>
                            <div>
                              <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                {selectedJob.vendorName}
                              </h3>
                              {selectedJob.vendorEmail && (
                                <p className="text-xs text-gray-500 dark:text-gray-400">{selectedJob.vendorEmail}</p>
                              )}
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                            Assigned
                          </span>
                        </div>
                      ) : (
                        <div className="text-center text-gray-500 text-sm py-8">
                          No vendors assigned yet.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* BOQ Documents Table Format */}
                {modalType === "view" && !isFieldTechnician && (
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
                    <>
                      {/* Rating Details */}
                      {feedback?.avgRating ? <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-3 text-lg flex items-center gap-2">
                          ⭐ Vendor Rating
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                          {/* On Time */}
                          <div className="bg-white p-4 rounded-lg border border-gray-100">
                            <h5 className="text-sm font-semibold text-gray-800 mb-2">
                              On Time
                            </h5>

                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < (feedback?.onTimeRate || 0)
                                    ? "text-yellow-500 fill-yellow-500"
                                    : "text-gray-300"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Costing */}
                          <div className="bg-white p-4 rounded-lg border border-gray-100">
                            <h5 className="text-sm font-semibold text-gray-800 mb-2">
                              Costing
                            </h5>

                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < (feedback?.costingRate || 0)
                                    ? "text-yellow-500 fill-yellow-500"
                                    : "text-gray-300"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Professionalism */}
                          <div className="bg-white p-4 rounded-lg border border-gray-100">
                            <h5 className="text-sm font-semibold text-gray-800 mb-2">
                              Professionalism
                            </h5>

                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < (feedback?.professionalismRate || 0)
                                    ? "text-yellow-500 fill-yellow-500"
                                    : "text-gray-300"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>

                        </div>

                        {/* Comments */}
                        {feedback?.comments && (
                          <div className="mt-4 bg-white p-4 rounded-lg border border-gray-100">
                            <h5 className="text-sm font-semibold text-gray-800 mb-2">
                              Comment
                            </h5>
                            <p className="text-gray-700 text-sm">
                              {feedback?.comments}
                            </p>
                          </div>
                        )}
                      </div> : ''}
                    </>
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
                onClick={() => closeModal()}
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
            <div className="fixed inset-0 flex items-center justify-center z-[60]">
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
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300">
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
                    className="text-black hover:bg-white/20 rounded-full p-2 transition-colors"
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
                        currentDoc?.uri,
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
            isOpen={openBOQModal && !isFieldTechnician}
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

      {Add && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-2 sm:p-4">
          <div
            className="
      bg-white
      rounded-2xl
      shadow-2xl
      w-full
      max-w-6xl
      h-[95vh]
      sm:h-[90vh]
      flex
      flex-col
      overflow-hidden
    "
          >
            {/* ===== Header (Fixed) ===== */}
            <div className="sticky top-0 z-20 bg-white border-b border-gray-200 rounded-t-2xl px-4 sm:px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-semibold">
                {modalType === "add"
                  ? "Create New Job"
                  : modalType === "edit"
                    ? "Edit Job"
                    : "Job Details"}
              </h3>

              <button
                onClick={() => setShowModalAdd(false)}
                className="text-2xl text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            {/* ===== Body (Scrollable) ===== */}
            <div className="flex-1 overflow-y-auto">
              <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {showModal && (
                  <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
                      <h2 className="text-xl font-semibold mb-4">
                        Job Request Submitted
                      </h2>

                      <p className="text-lg font-bold text-blue-600">{jobId}</p>

                      {/* 🔹 Note Section */}
                      <div className="mt-4 border-t pt-3">
                        <p className="text-sm text-gray-600">
                          <strong>Note:</strong> Please keep this Job ID safe. You’ll
                          need it to check the job status or for future communication.
                        </p>
                      </div>

                      <div className="mt-6 flex justify-center gap-4">
                        <button
                          onClick={() => navigate("/")}
                          className="px-4 py-2 bg-green-600 text-white rounded"
                        >
                          Go Home
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <LocationPickerModal
                  isOpen={modalOpen}
                  onClose={() => setModalOpen(false)}
                  onSelect={(pos) => {
                    setSelectedLocation(pos);
                    setModalOpen(false);
                    setErrors((prev) => ({ ...prev, latitude: "", longitude: "" }));
                  }}
                  serviceRadius={20000}
                />

                <div className="mb-8">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 overflow-x-auto lg:overflow-visible">
                    {steps.map((step, index) => (
                      <div
                        key={step.id}
                        className="flex flex-row lg:flex-col items-center lg:flex-1 relative min-w-fit"
                      >
                        {/* Step Circle */}
                        <div className="flex flex-col items-center z-10">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${step.id < currentStep
                              ? " bg-green-600 text-white dark:text-white dark:bg-green-600"
                              : step.id === currentStep
                                ? "bg-blue-600 text-white dark:bg-blue-600"
                                : " dark:bg-gray-700 dark:text-gray-300"
                              }`}
                          >
                            {step.id < currentStep ? (
                              <CheckCircle className="w-6 h-6" />
                            ) : (
                              step.id
                            )}
                          </div>
                          <div className="mt-2 text-center">
                            <p
                              className={`text-sm font-medium ${step.id <= currentStep
                                ? "text-gray-900"
                                : "text-gray-500"
                                }`}
                            >
                              {step.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {step.description}
                            </p>
                          </div>
                        </div>

                        {/* Connector Line */}
                        {index < steps.length - 1 && (
                          <>
                            {/* Horizontal line for desktop */}
                            <div
                              className="hidden lg:block flex-1 h-0.5 bg-gray-200 lg:mx-4"
                              style={{
                                backgroundColor:
                                  step.id < currentStep ? "#22c55e" : "#e5e7eb",
                              }}
                            ></div>

                            {/* Vertical line for mobile */}
                            <div
                              className="lg:hidden absolute left-5 top-12 h-6 w-0.5 bg-gray-200"
                              style={{
                                backgroundColor:
                                  step.id < currentStep ? "#22c55e" : "#e5e7eb",
                              }}
                            ></div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Card */}
                <div className="bg-white shadow rounded-lg border border-gray-200 overflow-hidden">
                  <div className="px-6 py-8">
                    {errors.general && (
                      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
                        <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                        <p className="text-sm text-red-600">{errors.general}</p>
                      </div>
                    )}

                    {currentStep === 1 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-6">
                        {["firstName", "lastName", "email", "phone", "location"].map(
                          (field) => (
                            <div key={field}>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                {field ? field.charAt(0).toUpperCase() + field.slice(1) : ""} *
                              </label>

                              {field === "phone" ? (
                                <div className="flex">
                                  {/* Country Code */}
                                  <CountryCodeSelect
                                    value={formData?.contactCountryCode || "+91"}
                                    onChange={(val) =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        contactCountryCode: val,
                                      }))
                                    }
                                    className={`border rounded-l-md ${errors[field]
                                      ? "border-red-300"
                                      : "border-gray-300"
                                      }`}
                                  />

                                  {/* Phone */}
                                  <input
                                    type="text"
                                    name={field}
                                    value={formData[field as keyof FormData]}
                                    onChange={handleInputChange}
                                    className={`flex-1 p-2 border-t border-b border-r rounded-r-md dark:bg-gray-800 ${errors[field]
                                      ? "border-red-300"
                                      : "border-gray-300"
                                      }`}
                                    placeholder="Enter phone"
                                  />
                                </div>
                              ) : (
                                <input
                                  type={field === "email" ? "email" : "text"}
                                  name={field}
                                  value={formData[field as keyof FormData]}
                                  onChange={handleInputChange}
                                  className={`w-full border dark:bg-gray-800 rounded-md p-2 ${errors[field]
                                    ? "border-red-300"
                                    : "border-gray-300"
                                    }`}
                                  placeholder={`Enter ${field}`}
                                />
                              )}

                              {errors[field] && (
                                <p className="mt-1 text-sm text-red-600">
                                  {errors[field]}
                                </p>
                              )}
                            </div>
                          ),
                        )}



                        {/* ✅ Nearest Branch */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nearest Branch
                          </label>

                          <select
                            name="branchId"
                            value={formData.branchId}
                            onChange={handleInputChange}
                            className={`w-full border dark:bg-gray-800 rounded-md p-2 ${errors.branchId ? "border-red-300" : "border-gray-300"
                              }`}
                          >
                            <option value="">Select branch</option>
                            {activeBranch?.map((e: any) => (
                              <option key={e.id} value={e.id}>
                                {e.name}
                              </option>
                            ))}
                          </select>

                          {errors.branchId && (
                            <p className="mt-1 text-sm text-red-600">
                              {errors.branchId}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <>
                        {" "}
                        <div className="p-6 overflow-y-auto  flex-1">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Project & Project Phase (Only if Project module addon is active) */}
                            {hasProjectModule && (
                              <>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Project *
                                  </label>
                                  <select
                                    name="projectId"
                                    value={formData.projectId}
                                    onChange={handleInputChange}
                                    className={`form-input w-full border rounded-md p-2 ${errors.projectId
                                      ? "border-red-300"
                                      : "border-gray-300"
                                      }`}
                                  >
                                    <option value="">Select project</option>
                                    {projects.map((cat) => (
                                      <option key={cat?.id} value={cat?.id}>
                                        {cat?.projectName}
                                      </option>
                                    ))}
                                  </select>
                                  {errors.projectId && (
                                    <p className="mt-1 text-sm text-red-600">
                                      {errors.projectId}
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Project Phase *
                                  </label>
                                  <select
                                    name="projectPhaseId"
                                    value={formData.projectPhaseId}
                                    onChange={handleInputChange}
                                    className={`form-input w-full border rounded-md p-2 ${errors.projectPhaseId
                                      ? "border-red-300"
                                      : "border-gray-300"
                                      }`}
                                  >
                                    <option value="">Select phase</option>
                                    {projectPhase?.map((cat) => (
                                      <option key={cat?.id} value={cat?.id}>
                                        {cat?.phaseName}
                                      </option>
                                    ))}
                                  </select>
                                  {errors.projectPhaseId && (
                                    <p className="mt-1 text-sm text-red-600">
                                      {errors.projectPhaseId}
                                    </p>
                                  )}
                                </div>
                              </>
                            )}
                            {/* Job Title */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Job Title *
                              </label>
                              <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                className={`form-input w-full border rounded-md p-2 ${errors.title ? "border-red-300" : "border-gray-300"
                                  }`}
                                placeholder="Enter job title"
                              />
                              {errors.title && (
                                <p className="mt-1 text-sm text-red-600">
                                  {errors.title}
                                </p>
                              )}
                            </div>
                            {/* Category */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category *
                              </label>
                              <select
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                className={`form-input w-full border rounded-md p-2 ${errors.category
                                  ? "border-red-300"
                                  : "border-gray-300"
                                  }`}
                              >
                                <option value="">Select category</option>
                                {categorie.map((cat) => (
                                  <option key={cat?.id} value={cat?.id}>
                                    {cat?.name}
                                  </option>
                                ))}
                              </select>
                              {errors.category && (
                                <p className="mt-1 text-sm text-red-600">
                                  {errors.category}
                                </p>
                              )}
                            </div>
                            {/* Priority */}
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
                                className={`form-input ${errors.latitude
                                  ? "border-red-300"
                                  : "border-gray-300"
                                  }`}
                                placeholder="+27 11 123 4567"
                              />
                              {errors.latitude && (
                                <p className="mt-1 text-sm text-red-600">
                                  {errors.latitude}
                                </p>
                              )}
                            </div>{" "}
                            <div className="relative">
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Longitude <span className="text-red-500">*</span>
                              </label>
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                {/* Input with right icon */}
                                <input
                                  type="number"
                                  step="0.000001"
                                  name="longitude"
                                  disabled
                                  value={formData.longitude}
                                  className={`form-input w-full pr-10 ${errors.longitude ? "border-red-300" : "border-gray-300"}`}
                                  placeholder="+27 11 123 4567"
                                />

                                {/* Error message */}
                                {errors.longitude && (
                                  <p className="mt-1 text-sm text-red-600">
                                    {errors.longitude}
                                  </p>
                                )}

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
                              <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                                Location <span className="text-red-500">*</span>
                              </label>
                              <textarea
                                name="businessAddress"
                                value={formData.jobLocation}
                                onChange={handleInputChange}
                                rows={2}
                                className={`form-input ${errors.jobLocation
                                  ? "border-red-300"
                                  : "border-gray-300"
                                  }`}
                                placeholder="Complete business address"
                              />
                              {errors.jobLocation && (
                                <p className="mt-1 text-sm text-red-600">
                                  {errors.jobLocation}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={requestCurrentLocation}
                              className="absolute top-3 right-3 z-[9999] bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
                            >
                              <LocateFixed className="h-5 w-5 text-blue-600" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Priority *
                              </label>
                              <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleInputChange}
                                className={`form-input w-full border rounded-md p-2 ${errors.priority
                                  ? "border-red-300"
                                  : "border-gray-300"
                                  }`}
                              >
                                <option value="">Select priority</option>
                                {prioritie
                                  ?.sort((a, b) => a.id - b.id) // sort by id
                                  ?.map((p) => (
                                    <option key={p?.id} value={p?.id}>
                                      {p?.name}
                                    </option>
                                  ))}
                              </select>
                              {errors.priority && (
                                <p className="mt-1 text-sm text-red-600">
                                  {errors.priority}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 mt-6">
                              Description *
                            </label>
                            <textarea
                              name="description"
                              value={formData.description}
                              onChange={handleInputChange}
                              rows={2}
                              className={`form-input w-full border rounded-md p-2 ${errors.description
                                ? "border-red-300"
                                : "border-gray-300"
                                }`}
                              placeholder="Enter job description"
                            />
                            {errors.description && (
                              <p className="mt-1 text-sm text-red-600">
                                {errors.description}
                              </p>
                            )}
                          </div>

                          {/* Document Attachments */}
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Attach Documents (optional)
                            </label>

                            {/* Upload area */}
                            <div
                              className="w-full border-2 border-dashed dark:hover:bg-gray-700 border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
                              onClick={() =>
                                document.getElementById("fileUpload")?.click()
                              }
                            >
                              <input
                                id="fileUpload"
                                type="file"
                                multiple
                                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                className="hidden"
                                onChange={(e) => {
                                  const files = Array.from(e.target.files);
                                  setFormData((prev) => ({
                                    ...prev,
                                    documents: [...(prev.documents || []), ...files],
                                  }));
                                }}
                              />
                              <p className="text-gray-600 text-sm">
                                <span className="font-medium text-blue-600">
                                  Click to upload
                                </span>{" "}
                                or drag & drop
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                PDF, DOC, Images (Max 5MB each)
                              </p>
                            </div>

                            {/* Preview selected files */}
                            {formData.documents && formData.documents.length > 0 && (
                              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">                          {formData?.documents?.map((doc, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2 mt-4 bg-gray-50 hover:bg-gray-100 transition"
                                >
                                  <div className="flex items-center gap-3">
                                    {/* File Icon (use emoji fallback to avoid conflict with File constructor) */}
                                    <span className="w-6 h-6 text-gray-400 inline-flex items-center justify-center">📄</span>
                                    <span className="text-gray-800 dark:text-gray-100 text-sm font-medium truncate max-w-[120px] sm:max-w-[180px] md:max-w-[220px]">
                                      {doc.name || `Document ${idx + 1}`}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        documents: prev.documents.filter(
                                          (_, i) => i !== idx,
                                        ),
                                      }))
                                    }
                                    className="text-red-500 hover:text-red-600 text-sm font-medium"
                                  >
                                    Remove
                                  </button>
                                </li>
                              ))}
                              </ul>
                            )}

                            {errors.documents && (
                              <p className="mt-1 text-sm text-red-600">
                                {errors.documents}
                              </p>
                            )}
                          </div>
                        </div>
                      </>
                    )}

                    {currentStep === 3 && (
                      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
                        <h2 className="text-3xl font-bold text-gray-800 text-center">
                          Review Your Request
                        </h2>

                        {/* Personal Information Card */}
                        <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200">
                          <h3 className="text-2xl font-semibold text-gray-700 mb-6">
                            Personal Information
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div>
                              <p className="text-gray-400 text-sm">First Name</p>
                              <p className="font-medium text-gray-900">
                                {formData.firstName}
                              </p>
                            </div>

                            <div>
                              <p className="text-gray-400 text-sm">Last Name</p>
                              <p className="font-medium text-gray-900">
                                {formData.lastName}
                              </p>
                            </div>

                            <div>
                              <p className="text-gray-400 text-sm">Email</p>
                              <p className="font-medium text-gray-900">
                                {formData.email}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Phone</p>
                              <p className="font-medium text-gray-900">
                                {formData.phone}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Location</p>
                              <p className="font-medium text-gray-900">
                                {formData.location}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Organization</p>
                              <p className="font-medium text-gray-900">
                                {tenants?.find(e => String(e?.id) === String(user?.tenantId))?.orgName || ""}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200">
                          <h3 className="text-2xl font-semibold text-gray-700 mb-6">
                            Job Information
                          </h3>

                          {/* Job Info Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div>
                              <p className="text-gray-400 text-sm">Job Title</p>
                              <p className="font-medium text-gray-900">
                                {formData.title}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Description</p>
                              <p className="font-medium text-gray-900">
                                {formData.description}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Job Location</p>
                              <p className="font-medium text-gray-900">
                                {formData.jobLocation}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Latitude</p>
                              <p className="font-medium text-gray-900">
                                {formData.latitude}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Longitude</p>
                              <p className="font-medium text-gray-900">
                                {formData.longitude}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Category</p>
                              <p className="font-medium text-gray-900">
                                {
                                  categorie?.find(
                                    (cat) => cat.id === Number(formData.category),
                                  )?.name
                                }
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Nearest Branch</p>
                              <p className="font-medium text-gray-900">
                                {activeBranch?.find(e => String(e?.id) === String(formData.branchId))?.name || ""}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-sm">Priority</p>
                              <span
                                className={`inline-block   rounded-full  font-medium ${formData.priority === "3"
                                  ? "text-orange-500"
                                  : formData.priority === "2"
                                    ? "text-yellow-500"
                                    : formData.priority === "1"
                                      ? "text-green-500"
                                      : "text-red-500"
                                  }`}
                              >
                                {
                                  prioritie?.find(
                                    (cat) => cat.id === Number(formData.priority),
                                  )?.name
                                }
                              </span>
                            </div>
                          </div>

                          {/* Documents List */}
                          {formData.documents?.length > 0 && (
                            <div className="mt-6">
                              <p className="text-gray-400 text-sm">Attached</p>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 mt-3 gap-4 max-w-2xl">
                                {formData.documents.map((doc, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 hover:bg-gray-100 transition"
                                  >
                                    <div className="flex items-center gap-3">
                                      {/* File Icon */}
                                      <Paperclip className="w-6 h-6 text-gray-400" />
                                      <span className="text-gray-800 dark:text-gray-100 text-sm font-medium truncate max-w-[120px] sm:max-w-[180px] md:max-w-[220px]">
                                        {doc.name || `Document ${idx + 1}`}
                                      </span>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Navigation */}
                  <div
                    className="
        sticky
        bottom-0
        bg-white
        border-t
        px-4
        sm:px-6
        py-4
        flex
        flex-col
        sm:flex-row
        gap-3
        justify-between
        items-stretch
        sm:items-center
        z-20
    "
                  >             <button
                    type="button"
                    onClick={handlePrevious}
                    disabled={currentStep === 1}
                    className="w-full sm:w-auto btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      Previous
                    </button>

                    {currentStep < 3 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="w-full sm:w-auto btn-primary"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}

                        className="
        w-full
        sm:w-auto
        bg-green-500
        hover:bg-green-600
        text-white
        px-6
        py-2
        rounded-lg
        flex
        justify-center
        items-center
        gap-2
        disabled:opacity-50
    "
                      >
                        {loading ? "Submitting..." : "Submit Request"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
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
                          {note?.addedByUserName?.charAt(0)?.toUpperCase() || ""}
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
                              className="w-60 h-24 text-sm text-gray-800 dark:text-gray-100 bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition"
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
                            <p className="text-sm leading-relaxed whitespace-pre-wrap w-60">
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
                              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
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

      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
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

      {/* Start SLA Modal */}
      {hasSLAModule && slaModalOpen && selectedJobForSLA && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Start SLA Tracker
                  </h3>
                  <p className="text-xs text-gray-500">Attach and initiate an SLA policy timer</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSlaModalOpen(false);
                  setSelectedJobForSLA(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Target Job Info Card */}
            <div className="p-6 space-y-4">
              <div className="p-3.5 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-xl">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Target Job
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200">
                    {selectedJobForSLA.statusName || "Pending"}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">
                  #{selectedJobForSLA.id} - {selectedJobForSLA.title}
                </h4>
                {selectedJobForSLA.priorityName && (
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Priority: <span className="font-medium text-gray-900 dark:text-gray-200">{selectedJobForSLA.priorityName}</span>
                  </p>
                )}
              </div>

              {/* Form */}
              <form onSubmit={handleStartSLAForJob} className="space-y-4">
                {/* Filter policies by Job Priority */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Filter Policy by Priority
                    </label>
                    <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      Job Priority: {selectedJobForSLA.priorityName || "Standard"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 p-1 bg-gray-100 dark:bg-gray-700/60 rounded-xl text-xs">
                    {[
                      { label: "All", value: "all" },
                      { label: "Low (P1)", value: 1 },
                      { label: "Med (P2)", value: 2 },
                      { label: "High (P3)", value: 3 },
                      { label: "Crit (P4)", value: 4 },
                    ].map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setSlaPolicyFilterPriority(item.value);
                          fetchSLAPoliciesForPriority(item.value);
                        }}
                        className={`py-1.5 text-center rounded-lg font-medium transition ${slaPolicyFilterPriority === item.value
                          ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm"
                          : "text-gray-600 dark:text-gray-300 hover:text-gray-900"
                          }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Policy Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Select SLA Policy *
                  </label>
                  <select
                    value={selectedPolicyId}
                    onChange={(e) => setSelectedPolicyId(e.target.value)}
                    required
                    disabled={loadingPoliciesForModal}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                  >
                    <option value="">
                      {loadingPoliciesForModal
                        ? "Loading policies for priority..."
                        : "-- Choose an SLA Policy --"}
                    </option>
                    {slaPolicies.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} - {p.name}
                        {p.responseTimeMinutes
                          ? ` (Resp: ${p.responseTimeMinutes}m, Res: ${p.resolutionTimeMinutes}m)`
                          : ""}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-gray-500 mt-1.5 flex items-center justify-between">
                    <span>
                      {loadingPoliciesForModal
                        ? "Querying /api/slapolicy/by-priority..."
                        : `${slaPolicies.length} policy option(s) available`}
                    </span>
                    {slaPolicies.length > 0 && selectedPolicyId && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        ✓ Ready to track
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => {
                      setSlaModalOpen(false);
                      setSelectedJobForSLA(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={startingSLA || !selectedPolicyId}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md disabled:opacity-50 transition"
                  >
                    {startingSLA ? "Starting..." : "Start Clock"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Pause SLA Modal */}
      {hasSLAModule && slaPauseModalOpen && jobToPause && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-amber-50/50 dark:bg-amber-950/20">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400">
                  <Pause className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Pause SLA Clock
                  </h3>
                  <p className="text-xs text-gray-500">Temporarily stop the resolution timer</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSlaPauseModalOpen(false);
                  setJobToPause(null);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 rounded-xl">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">
                  Job #{jobToPause.id}
                </div>
                <div className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">
                  {jobToPause.title}
                </div>
              </div>

              <form onSubmit={handleConfirmPauseSLA} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Reason for Pausing (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Waiting for client confirmation, parts unavailable..."
                    value={slaPauseReason}
                    onChange={(e) => setSlaPauseReason(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-amber-500"
                  />
                  <p className="text-[11px] text-gray-500 mt-1">
                    The SLA timer will freeze and not count against resolution time until resumed.
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => {
                      setSlaPauseModalOpen(false);
                      setJobToPause(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pausingSLA}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-md disabled:opacity-50 transition"
                  >
                    {pausingSLA ? "Pausing..." : "Pause Clock"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ================= WORKFLOW / JOB DETAIL MODAL (MATCHING ClientManagement) ================= */}
      {showWorkflowModal && workflowJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-600" />
                Job Detail
              </h3>
              <button
                onClick={() => setShowWorkflowModal(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {workflowLoading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="mt-3 text-gray-700 text-sm font-medium">Loading job details...</p>
                </div>
              ) : (
                <div className="bg-white shadow-md rounded-xl p-5 border relative">
                  {/* Top Section */}
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                      {/* Job Number */}
                      <div>
                        <p className="text-xs text-gray-500">Job Number</p>
                        <p className="font-semibold text-sm">{workflowJob.jobNumber || `#${workflowJob.id}`}</p>
                      </div>

                      {/* Title */}
                      <div>
                        <p className="text-xs text-gray-500">Title</p>
                        <p className="text-sm font-medium text-gray-800">{workflowJob.title || "N/A"}</p>
                      </div>

                      {/* Client / Customer */}
                      <div>
                        <p className="text-xs text-gray-500">Client</p>
                        <p className="text-sm">{workflowJob.clientName || workflowJob.customerName || "N/A"}</p>
                      </div>

                      {/* Status */}
                      <div>
                        <p className="text-xs text-gray-500">Status</p>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          {workflowJob.statusName || "Pending"}
                        </span>
                      </div>

                      {/* Assign Vendor */}
                      <div className="flex flex-col justify-center">
                        <p className="text-xs text-gray-500 mb-1">
                          Assign Vendor
                        </p>
                        <div className="flex items-center">
                          <div className="relative group inline-flex items-center">
                            <button
                              type="button"
                              className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 transition shadow-xs"
                              title="Assign Vendor"
                              onClick={() =>
                                handleWorkflowAssignVendorList(workflowJob?.id)
                              }
                            >
                              <Users className="w-4 h-4 text-gray-700" />
                            </button>
                            <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-0.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap pointer-events-none z-30">
                              Assign Vendor
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Accept / Reject Buttons */}
                    <div className="flex gap-2.5 items-center shrink-0">
                      <button
                        onClick={() => {
                          setWorkflowActionType("approve");
                          setOpenWorkflowConfirmModal(true);
                        }}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition shadow-sm flex items-center gap-1.5"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Accept
                      </button>

                      <button
                        onClick={() => {
                          setWorkflowActionType("reject");
                          setOpenWorkflowConfirmModal(true);
                        }}
                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition shadow-sm flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>

                  {/* Expand / Collapse Details */}
                  <div
                    onClick={() =>
                      setWorkflowExpandedJob(workflowExpandedJob ? null : workflowJob.id)
                    }
                    className="flex items-center justify-end mt-3 text-blue-600 cursor-pointer text-sm font-medium hover:underline"
                  >
                    {workflowExpandedJob ? (
                      <span className="flex items-center gap-1">
                        Hide Details <ChevronUp size={16} />
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        View Details <ChevronDown size={16} />
                      </span>
                    )}
                  </div>

                  {/* Expanded Section */}
                  {workflowExpandedJob && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Category</p>
                        <p className="font-medium text-gray-800">
                          {workflowJob.categoryName || workflowJob.category || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Priority</p>
                        <p className="font-medium text-gray-800">
                          {workflowJob.priorityName || "Medium"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Client Email</p>
                        <p className="text-gray-800">
                          {workflowJob.clientEmail || workflowJob.customerEmail || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Client Phone</p>
                        <p className="text-gray-800">
                          {workflowJob.clientPhone || workflowJob.customerPhone || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Client Location</p>
                        <p className="text-gray-800">
                          {workflowJob.location || workflowJob.clientLocation || "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Estimated Hours</p>
                        <p className="text-gray-800">{workflowJob.estimatedHours || "N/A"}</p>
                      </div>

                      {/* Assigned Vendors Section (Matching ClientManagement exact UI) */}
                      <div className="md:col-span-3">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 space-y-3">
                          <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2">
                            <h2 className="text-sm font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                              <Users className="w-4 h-4 text-blue-600" />
                              Assigned Vendors
                              {workflowAssignVendors?.length > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                  {workflowAssignVendors.length}
                                </span>
                              )}
                            </h2>
                            <div className="relative group inline-flex items-center">
                              <button
                                type="button"
                                onClick={() => handleWorkflowAssignVendorList(workflowJob?.id)}
                                className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 hover:bg-blue-100 transition shadow-xs"
                                title="Assign Vendor"
                              >
                                <Users className="w-3.5 h-3.5 text-gray-700" />
                              </button>
                              <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-0.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap pointer-events-none z-30">
                                Assign Vendor
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Review vendors assigned to this job. Each card shows vendor details and current status.
                          </p>

                          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                            {workflowAssignLoading ? (
                              <div className="flex flex-col items-center justify-center">
                                <div className="w-full max-w-full space-y-3">
                                  {[1, 2].map((i) => (
                                    <div
                                      key={i}
                                      className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm animate-pulse"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                                        <div className="space-y-2">
                                          <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                          <div className="h-2 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                        </div>
                                      </div>
                                      <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : workflowAssignVendors && workflowAssignVendors.length > 0 ? (
                              workflowAssignVendors.map((vendor: any) => (
                                <div
                                  key={vendor.id}
                                  className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 dark:bg-gray-750 hover:bg-white dark:hover:bg-gray-700"
                                >
                                  {/* Left Section */}
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-300 font-semibold shrink-0">
                                      {vendor?.vendorName?.charAt(0)?.toUpperCase() || "V"}
                                    </div>
                                    <div>
                                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                        {vendor.vendorName}
                                      </h3>
                                      <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {vendor.vendorEmail}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Right Section */}
                                  <div className="flex items-center gap-3">
                                    {vendor.boqAttachment && (
                                      <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <img src={boqicon} alt="BOQ" className="w-3.5 h-3.5 object-contain" />
                                        <span
                                          className="text-[11px] font-mono text-gray-700 dark:text-gray-300 max-w-[130px] truncate"
                                          title={typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ"}
                                        >
                                          {typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ"}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleViewBoqDocument({
                                              filePath: vendor.boqAttachment,
                                              fileName: typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ Document",
                                              docType: "BOQ Document",
                                            })
                                          }
                                          className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded transition"
                                          title="View BOQ Document"
                                        >
                                          <Eye className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        vendor.status === "Accepted"
                                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                          : vendor.status === "Assigned"
                                          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                                          : vendor.status === "Cancelled"
                                          ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                                          : vendor.status === "Completed"
                                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                          : vendor.status === "InProgress"
                                          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                                          : vendor.status === "Locked"
                                          ? "bg-gray-300 text-gray-700 dark:bg-gray-600 dark:text-gray-200"
                                          : vendor.status === "OnHold"
                                          ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
                                          : vendor.status === "Pending"
                                          ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
                                          : vendor.status === "Rejected"
                                          ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                                          : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                      }`}
                                    >
                                      {vendor.status}
                                    </span>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center text-gray-500 text-sm py-8">
                                No vendors assigned yet.
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* BOQ Documents Table */}
                      <div className="md:col-span-3 mt-2">
                        {(() => {
                          const rows = getWorkflowBoqRows(workflowJob);
                          return (
                            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm mt-1">
                              <div className="px-3.5 py-2.5 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 flex items-center justify-center p-1">
                                    <img src={boqicon} alt="BOQ" className="w-full h-full object-contain" />
                                  </div>
                                  <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                                    BOQ Documents
                                  </span>
                                </div>
                                {rows.length > 0 ? (
                                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 rounded-full">
                                    {rows.length} Available
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 rounded-full">
                                    Not available
                                  </span>
                                )}
                              </div>
                              {rows.length > 0 ? (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-xs border-collapse">
                                    <thead className="bg-gray-50/80 text-gray-600 font-semibold border-b border-gray-200">
                                      <tr>
                                        <th className="px-3 py-2">Vendor Name</th>
                                        <th className="px-3 py-2">BOQ Attachment Name</th>
                                        <th className="px-3 py-2">Status</th>
                                        <th className="px-3 py-2 text-center">Actions</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-gray-700">
                                      {rows.map((r: any, i: number) => (
                                        <tr key={i} className="hover:bg-gray-50">
                                          <td className="px-3 py-2">{r.vendorName}</td>
                                          <td className="px-3 py-2 font-mono text-[11px] truncate max-w-[200px]" title={r.attachmentName}>
                                            {r.attachmentName}
                                          </td>
                                          <td className="px-3 py-2">
                                            <span className="px-2 py-0.5 text-[10px] rounded-full bg-blue-50 text-blue-700 font-medium">
                                              {r.status}
                                            </span>
                                          </td>
                                          <td className="px-3 py-2 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                              <button
                                                type="button"
                                                onClick={() => handleViewBoqDocument(r)}
                                                className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                                                title="View BOQ Document"
                                              >
                                                <Eye className="w-3.5 h-3.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => handleDownloadBoq(r)}
                                                className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition"
                                                title="Download BOQ Document"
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
                                <div className="p-4 text-center text-xs text-gray-400">
                                  No BOQ documents attached.
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= WORKFLOW ACTION CONFIRMATION MODAL (Accept / Reject) ================= */}
      {openWorkflowConfirmModal && workflowJob && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center gap-2">
              {workflowActionType === "approve" ? (
                <>
                  <CheckCircle className="text-green-600 w-6 h-6 shrink-0" />
                  <h2 className="text-xl font-semibold text-gray-800">Accept Job</h2>
                </>
              ) : (
                <>
                  <XCircle className="text-red-600 w-6 h-6 shrink-0" />
                  <h2 className="text-xl font-semibold text-gray-800">Reject Job</h2>
                </>
              )}
            </div>

            {/* Body */}
            <div className="px-6 py-4 overflow-y-auto flex-1">
              <p className="text-gray-600 text-sm">
                {workflowActionType === "approve"
                  ? "Are you sure you want to Accept this job? Once approved, the job will be marked as Active and notified to vendors."
                  : "Are you sure you want to reject this job? This job will not move forward in the process."}
              </p>

              {/* Input for comment */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {workflowActionType === "approve" ? "Approval Comment" : "Rejection Reason"}
                </label>
                <textarea
                  value={workflowComment}
                  onChange={(e) => setWorkflowComment(e.target.value)}
                  placeholder={
                    workflowActionType === "approve"
                      ? "Enter approval note..."
                      : "Enter reason for rejection..."
                  }
                  className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  rows={3}
                />
              </div>

              {/* Vendor range & availability (approve only) */}
              {workflowActionType === "approve" && (
                <div className="mt-4">
                  {workflowVendors && workflowVendors.length > 0 ? (
                    <>
                      <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                        <div className="flex items-start gap-2 text-gray-700">
                          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                          <div className="flex-1 text-xs">
                            <p>
                              There are{" "}
                              <span className="font-semibold text-gray-900">{workflowVendors.length}</span>{" "}
                              vendors within the service range{" "}
                              <span className="font-semibold text-gray-900">{workflowRange} km</span>.
                              Once you accept, the job will be notified to these vendors for quotation.
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowWorkflowVendorModal(true)}
                              className="mt-2 inline-block text-xs text-blue-600 font-medium hover:underline"
                            >
                              View Vendor List ({workflowVendors.length})
                            </button>
                            <br />
                            <button
                              type="button"
                              onClick={() => setWorkflowCheckAvailability(true)}
                              className="mt-1 inline-block text-xs text-blue-600 font-medium hover:underline"
                            >
                              To change service range click here.
                            </button>
                          </div>
                        </div>
                      </div>

                      {workflowCheckAvailability && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Service Range (km)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={workflowRange}
                            onChange={(e) => setWorkflowRange(Number(e.target.value))}
                            className="w-full accent-blue-600"
                          />
                          <p className="text-xs text-gray-600 mt-1">
                            Selected Range: <span className="font-semibold">{workflowRange} km</span>
                          </p>
                          <button
                            type="button"
                            onClick={() => handleCheckNearByVendor(workflowRange)}
                            disabled={workflowLoadingVendor}
                            className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium shadow-sm hover:bg-blue-700 transition disabled:opacity-50"
                          >
                            {workflowLoadingVendor ? "Checking..." : "Check Availability"}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                        <div className="flex items-start gap-2 text-gray-700">
                          <XCircle className="h-5 w-5 text-gray-500 mt-0.5 shrink-0" />
                          <div className="flex-1 text-xs">
                            <p>
                              There are no vendors within the service range{" "}
                              <span className="font-semibold">{workflowRange} km</span>.
                              You can check by increasing the service range.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Service Range (km)
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={workflowRange}
                          onChange={(e) => setWorkflowRange(Number(e.target.value))}
                          className="w-full accent-blue-600"
                        />
                        <p className="text-xs text-gray-600 mt-1">
                          Selected Range: <span className="font-semibold">{workflowRange} km</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCheckNearByVendor(workflowRange)}
                          disabled={workflowLoadingVendor}
                          className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium shadow-sm hover:bg-blue-700 transition disabled:opacity-50"
                        >
                          {workflowLoadingVendor ? "Checking..." : "Check Availability"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setOpenWorkflowConfirmModal(false);
                  setWorkflowComment("");
                  setWorkflowRange(20);
                  setWorkflowCheckAvailability(false);
                }}
                disabled={workflowSubmitting}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 text-sm font-medium transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmWorkflowAction}
                disabled={workflowSubmitting}
                className={`px-4 py-2 rounded-lg text-white text-sm font-medium transition disabled:opacity-50 ${workflowActionType === "approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
                  }`}
              >
                {workflowSubmitting
                  ? "Processing..."
                  : workflowActionType === "approve"
                    ? "Submit"
                    : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= WORKFLOW AVAILABLE VENDORS MODAL ================= */}
      {showWorkflowVendorModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center px-6 py-4 border-b flex-shrink-0">
              <h3 className="text-lg font-semibold text-gray-800">Available Nearby Vendors</h3>
              <button
                type="button"
                onClick={() => setShowWorkflowVendorModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-3">
              {workflowVendors && workflowVendors.length > 0 ? (
                workflowVendors.map((vendor: any) => (
                  <div
                    key={vendor.id}
                    className="p-3 border border-gray-200 rounded-xl hover:shadow-sm transition bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold shrink-0">
                        {vendor.name?.charAt(0)?.toUpperCase() || "V"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-800 truncate">{vendor.name}</p>
                        <p className="text-xs text-gray-500 truncate">{vendor.email}</p>
                        {vendor.phone && <p className="text-xs text-gray-500">{vendor.phone}</p>}
                        {vendor.businessAddress && (
                          <p className="text-xs text-gray-400 truncate mt-0.5">{vendor.businessAddress}</p>
                        )}
                      </div>
                      {vendor.distance !== undefined && vendor.distance !== null && (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 shrink-0">
                          {typeof vendor.distance === "number" ? vendor.distance.toFixed(1) : vendor.distance} km
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 text-sm py-8">No vendors available.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= WORKFLOW ASSIGNED VENDORS MODAL ================= */}
      {showWorkflowAssignModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-6 relative">
            <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Assigned Vendors
              </h2>
              <button
                type="button"
                onClick={() => setShowWorkflowAssignModal(false)}
                className="text-gray-500 hover:text-gray-700 transition text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Review vendors assigned to this job. Each card shows vendor details and current status.
            </p>

            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
              {workflowAssignLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
                </div>
              ) : workflowAssignVendors && workflowAssignVendors.length > 0 ? (
                workflowAssignVendors.map((vendor: any) => (
                  <div
                    key={vendor.id}
                    className="flex items-center justify-between p-4 border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition bg-gray-50 hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                        {vendor?.vendorName?.charAt(0)?.toUpperCase() || "V"}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-800">{vendor.vendorName}</h3>
                        <p className="text-xs text-gray-500">{vendor.vendorEmail}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {vendor.boqAttachment && (
                        <div className="flex items-center gap-1.5 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200">
                          <img src={boqicon} alt="BOQ" className="w-3.5 h-3.5 object-contain" />
                          <span
                            className="text-[11px] font-mono text-gray-700 max-w-[130px] truncate"
                            title={typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ"}
                          >
                            {typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleViewBoqDocument({
                                filePath: vendor.boqAttachment,
                                fileName: typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ Document",
                                docType: "BOQ Document",
                              })
                            }
                            className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded transition"
                            title="View BOQ Document"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${vendor.status === "Accepted"
                          ? "bg-green-100 text-green-700"
                          : vendor.status === "Assigned"
                            ? "bg-blue-100 text-blue-700"
                            : vendor.status === "Cancelled"
                              ? "bg-red-100 text-red-700"
                              : vendor.status === "Completed"
                                ? "bg-emerald-100 text-emerald-700"
                                : vendor.status === "InProgress"
                                  ? "bg-indigo-100 text-indigo-700"
                                  : vendor.status === "Rejected"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-gray-100 text-gray-700"
                          }`}
                      >
                        {vendor.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 text-sm py-8">No vendors assigned yet.</div>
              )}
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

export default JobManagement;
