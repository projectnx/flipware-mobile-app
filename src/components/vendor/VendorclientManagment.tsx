import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Download,
  MoreHorizontal,
  Shield,
  User,
  Users,
  Briefcase,
  FileCheck,
  BookOpen,
  Building2,
  ClipboardCheck,
  Wrench,
  CheckCircle,
  XCircle,
  User2,
  Handshake,
  Package,
  Bell,
  X,
  Upload,
  AlertCircle,
  ExternalLink,
  FileSpreadsheet,
} from "lucide-react";
import boqicon from "../../../public/boqicon.png";
import { apiService, BASE_URL } from "../../services/api";
import { triggerDownload, openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import { SkillLevel } from "../../services/utils";
import { useAuth } from "../../contexts/AuthContext";
import ViewLocationModal from "../Model/MapViewLocationModel";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import { BOQExtractionModal } from "../common/BOQExtractionModal";

const ClientManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [openDoc, setOpenDoc] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<any>(null);
  const [viewBOQModal, setViewBOQModal] = useState(false);
  const [viewBOQData, setViewBOQData] = useState<any>(null);
  const [loadingViewBOQ, setLoadingViewBOQ] = useState(false);
  const [selectedViewBoqDoc, setSelectedViewBoqDoc] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategory] = useState<any[]>([]);
  const [vendor, setVendor] = useState<any>([]);
  const [selectedVendor, setSelectedVendor] = useState<any>([]);
  const [userRole, setUserRole] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [status, setStatus] = useState([]);
  const [skills, setSkills] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [assing, setAssign] = useState(false);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [actionType, setActionType] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [openModal, setOpenModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [openModalAssign, setOpenModalAssign] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedRow, setSelectedRow] = useState(null);
  const [openModalQuetation, setOpenModalQuestation] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [quoteTypes, setQuoteTypes] = useState<any[]>([

  ]);
  const [ratePriceTypes, setRatePriceTypes] = useState<any[]>([

  ]);
  const [formDataQuatation, setFormDataQuatation] = useState<any>({
    cost: "",
    hours: "",
    dueDate: "",
    comment: "",
    ImageAttachment: "",
    BOQAttachment: "",
    quoteType: 1, // 1: Manual, 2: With Material, 3: Without Material
    ratePriceType: 1, // 1: Standard, 2: Per Hour
    hourlyRate: "",
  });
  const [loadingQuatation, setLoadingQuatation] = useState(false);
  const [loadingMaterial, setLoadingMaterial] = useState(false);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [loadingExtect, setLoadingExtect] = useState(false);

  const [showModalAccept, setShowModalAccept] = useState(false);
  const [loadingAccept, setLoadingAccept] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [extractData, setExtractData] = useState<any>(null);
  const [boqSearchQuery, setBoqSearchQuery] = useState("");
  const [boqSelectedSection, setBoqSelectedSection] = useState("all");
  const [error, setError] = useState("");
  const [openBOQModal, setOpenBOQModal] = useState(false);
  const { user, isLoading } = useAuth();
  const localCurrencySymbol = user?.MainCurrencySymbol || "₹"; // India
  const zarCurrencySymbol = "R";

  const conversionRate = Number(user?.currentConversionRate) || 1; // 5.8336

  // 🔄 CR-001: Fetch Quote Types & Rate/Price Types for dropdowns
  useEffect(() => {
    const fetchQuotationDropdowns = async () => {
      try {
        const [qtRes, rptRes] = await Promise.allSettled([
          apiService.getQuoteTypes(),
          apiService.getRatePriceTypes(),
        ]);
        if (qtRes.status === "fulfilled") {
          const data = Array.isArray(qtRes.value) ? qtRes.value : (qtRes.value?.data || []);
          if (Array.isArray(data) && data.length > 0) setQuoteTypes(data);
        }
        if (rptRes.status === "fulfilled") {
          const data = Array.isArray(rptRes.value) ? rptRes.value : (rptRes.value?.data || []);
          if (Array.isArray(data) && data.length > 0) setRatePriceTypes(data);
        }
      } catch (err) {
        console.warn("Could not fetch quotation settingdata, using defaults", err);
      }
    };
    fetchQuotationDropdowns();
  }, []);

  // 🔄 CR-001: Auto-calculate cost when RatePriceType is Per Hour (id = 2)
  useEffect(() => {
    if (Number(formDataQuatation.ratePriceType) === 2) {
      const h = Number(formDataQuatation.hours) || 0;
      const r = Number(formDataQuatation.hourlyRate) || 0;
      const calculated = h > 0 && r > 0 ? (h * r).toFixed(2) : "";
      setFormDataQuatation((prev: any) => {
        if (prev.cost === calculated) return prev;
        return { ...prev, cost: calculated };
      });
    }
  }, [formDataQuatation.ratePriceType, formDataQuatation.hours, formDataQuatation.hourlyRate]);

  const localEstimatedCost = Number(formDataQuatation?.cost) || 0;

  // Convert Local Currency -> ZAR
  const localHourlyRate = Number(formDataQuatation?.hourlyRate) || 0;

  // Convert Local Currency -> ZAR
  const estimatedCostInZar =
    conversionRate > 0
      ? localEstimatedCost / conversionRate
      : 0;

  const hourlyRateInZar =
    conversionRate > 0
      ? localHourlyRate / conversionRate
      : 0;

  // Round to 2 decimal places
  const estimatedCostInZarFormatted = estimatedCostInZar.toFixed(2);
  const hourlyRateInZarFormatted = hourlyRateInZar.toFixed(2);

  console.log(`${localCurrencySymbol}${localEstimatedCost}`);
  console.log(`${zarCurrencySymbol}${estimatedCostInZarFormatted}`);
  const formattedEstimatedCostInZar = estimatedCostInZar.toLocaleString(
    undefined,
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );

  const formattedHourlyRateInZar = hourlyRateInZar.toLocaleString(
    undefined,
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "password123",
    userRoleId: 0,
    userType: 1,
    vendorId: 0,
    serviceCategories: [],
    skills: [], // ✅ Always an array
    status: "",
  });
  const [isMaterialsOpen, setIsMaterialsOpen] = useState(false);
  const [selectedMaterials, setSelectedMaterials] = useState([]);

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
      (typeof rawPath === "string" ? rawPath.split("/").pop() : "boq-document.pdf");

    setSelectedViewBoqDoc({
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
        tenderNumber: doc?.tenderNumber || "-",
        contactPerson: doc?.vendorName || "Assigned Vendor",
        closingDate: "-",
      },
      items: [],
      extractionDetails: {
        fileName: fileName,
        items: [],
        header: {
          tenderNo: doc?.tenderNumber || "-",
          contactName: doc?.vendorName || "Assigned Vendor",
        },
      },
    };

    setViewBOQData(initialExtractData);
    setViewBOQModal(true);
    setLoadingViewBOQ(true);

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
        setViewBOQData({
          ...extractRes,
          fileName: extractRes.fileName || fileName,
          isLoading: false,
        });
      } else {
        setViewBOQData({
          ...initialExtractData,
          ...extractRes,
          fileName: fileName,
          isLoading: false,
          status: "completed",
        });
      }
    } catch (err) {
      console.warn("BOQ extract failed:", err);
      setViewBOQData({
        ...initialExtractData,
        fileName: fileName,
        isLoading: false,
        status: "completed",
      });
    } finally {
      setLoadingViewBOQ(false);
    }
  };

  const [jobAssignedVendorsMap, setJobAssignedVendorsMap] = useState<Record<number, any[]>>({});
  const [loadingJobAssignedMap, setLoadingJobAssignedMap] = useState<Record<number, boolean>>({});

  const fetchAssignedVendorsForJob = async (jobId: any) => {
    if (!jobId) return;
    try {
      setLoadingJobAssignedMap((prev) => ({ ...prev, [jobId]: true }));
      const response = await apiService.getClinetAssignVendor(jobId);
      const data = response?.data || [];
      setJobAssignedVendorsMap((prev) => ({
        ...prev,
        [jobId]: Array.isArray(data) ? data : [],
      }));
    } catch (err) {
      console.error("Failed to load assigned vendors for job:", err);
    } finally {
      setLoadingJobAssignedMap((prev) => ({ ...prev, [jobId]: false }));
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

  const getJobBoqRows = (job: any) => {
    const rows: any[] = [];
    const assigned = jobAssignedVendorsMap[job?.id];
    if (Array.isArray(assigned)) {
      assigned.forEach((v: any) => {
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

    const directBoq = getBoqDocument(job);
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
  const [file, setFile] = useState(null);
  const [materialsData, setMaterials] = useState([]);
  const [fileImage, setFileImage] = useState(null);
  const [previews, setPreviews] = useState({});
  const fileInputRefs = useRef({});

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const selectedFile = files[0];

    if (!selectedFile) return;

    const fileType = selectedFile.type;

    setFormDataQuatation((prev) => ({
      ...prev,
      [name]: selectedFile,
    }));
    if (name === "imageAttachment") {
      // ✅ Image preview
      setPreviews((prev) => ({
        ...prev,
        [name]: URL.createObjectURL(selectedFile),
      }));
    } else if (name === "BOQAttachment") {
      // ✅ Show file name for PDF
      setPreviews((prev) => ({
        ...prev,
        [name]: selectedFile.name,
      }));
    } else {
      alert(
        name === "ImageAttachment"
          ? "Please upload a valid image file."
          : "Please upload a valid PDF file.",
      );
      e.target.value = "";
    }
  };

  const removeFile = (name) => {
    // 1️⃣ Clear file data from state
    setFormDataQuatation((prev) => ({
      ...prev,
      [name]: "",
    }));

    // 2️⃣ Clear preview for that field
    setPreviews((prev) => ({
      ...prev,
      [name]: "",
    }));

    // 3️⃣ Reset file input field safely
    if (fileInputRefs.current && fileInputRefs.current[name]) {
      fileInputRefs.current[name].value = "";
    }
  };

  // Toggle full material object in selectedMaterials
  const toggleMaterial = (id) => {
    setSelectedMaterials((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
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
    GetUserList({
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: column,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
    });
  };

  const handleDownload = async () => {
    try {
      setLoading(true);
      const blob = await apiService.ExportMaterilDoc();

      await triggerDownload(blob, "materials_export.xlsx");
      showSuccess("Materials export downloaded.");
    } catch (error) {
      console.error("Download failed:", error);
      showError("Failed to download materials export.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuotationClick = (job) => {
    setSelectedJob(job);
    setOpenModalQuestation(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setOpenModalQuestation(false);
    setSelectedJob(null);
    setExtractData({});
    setPreviews({});
    setError("");
    setFormDataQuatation({
      quoteType: 1,
      ratePriceType: 1,
      hourlyRate: "",
      cost: "",
      hours: "",
      dueDate: "",
      comment: "",
      ImageAttachment: "",
      BOQAttachment: "",
    });
  };

  const getModalConfig = () => {
    switch (actionType) {
      case "approve":
        return {
          title: "Approve Job",
          icon: <CheckCircle className="text-green-600 w-6 h-6" />,
          message:
            "Are you sure you want to approve this job? Once approved, the job will be marked as Active.",
          btnText: "Approve",
          btnColor: "bg-green-600 hover:bg-green-700",
        };
      case "reject":
        return {
          title: "Reject Job",
          icon: <XCircle className="text-red-600 w-6 h-6" />,
          message:
            "Are you sure you want to reject this job? This job will not move forward in the process.",
          btnText: "Reject",
          btnColor: "bg-red-600 hover:bg-red-700",
        };
      case "delete":
        return {
          title: "Delete Job",
          icon: <Trash2 className="text-gray-600 w-6 h-6" />,
          message:
            "Are you sure you want to delete this job? This action cannot be undone.",
          btnText: "Delete",
          btnColor: "bg-gray-600 hover:bg-gray-700",
        };
      default:
        return null;
    }
  };
  const modalConfig = getModalConfig();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormDataQuatation((prev) => ({ ...prev, [name]: value }));
  };

  const handleExtract = async (file: File | null) => {
    try {
      if (!file) {
        alert("Please upload a valid BOQ file before extraction.");
        return;
      }

      setLoadingExtect(true);
      console.log("Extracting data from file:", file.name);

      // Prepare FormData for binary file upload
      const formData = new FormData();
      formData.append("BOQFile", file);
      formData.append("NumberFormat", "auto");

      // Call API to extract BOQ data (falls back to /api/boq/extract-v2 on error)
      let response: any = null;
      try {
        response = await apiService.BOQExtract(formData);
      } catch (err) {
        console.warn("BOQExtract failed, attempting alternate boqExtraction API...", err);
        try {
          response = await apiService.boqExtraction(formData);
        } catch (v2Err) {
          console.error("Alternate boqExtraction also failed:", v2Err);
        }
      }

      const isSuccess =
        response?.status?.toLowerCase() === "success" ||
        response?.status?.toLowerCase() === "completed" ||
        response?.status?.toLowerCase() === "needs-review" ||
        Array.isArray(response?.items) ||
        Array.isArray(response?.extractionDetails?.items);

      if (isSuccess && response) {
        showSuccess("BOQ data extracted successfully.");
        setExtractData(response);
        setBoqSearchQuery("");
        setBoqSelectedSection("all");
        setOpenBOQModal(true);
      } else {
        showError(response?.message || "Failed to extract BOQ data.");
      }
    } catch (error) {
      console.error("Error extracting BOQ data:", error);
    } finally {
      setLoadingExtect(false);
    }
  };

  const validate = () => {
    if (!formDataQuatation.quoteType) return "Please select a quote type";
    if (!formDataQuatation.ratePriceType) return "Please select a rate / price type";
    if (Number(formDataQuatation.ratePriceType) === 2) {
      if (!formDataQuatation.hourlyRate || Number(formDataQuatation.hourlyRate) <= 0)
        return "Please enter a valid hourly rate";
    }
    if (!formDataQuatation.hours || Number(formDataQuatation.hours) <= 0)
      return "Please enter estimated hours";
    if (!formDataQuatation.cost || Number(formDataQuatation.cost) <= 0)
      return Number(formDataQuatation.ratePriceType) === 2
        ? "Please enter working hours and hourly rate to calculate cost"
        : "Please enter a valid cost";
    if (!formDataQuatation.dueDate) return "Please select a due date";
    if (new Date(formDataQuatation.dueDate) < new Date())
      return "Due date must be in the future";
    return "";
  };
  console.log(selectedJob);

  const sendQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoadingQuatation(true);

      // Convert to FormData
      const formData = new FormData();
      formData.append(
        "jobAssignmentId",
        String(selectedJob?.jobAssignmentId ?? 0),
      );
      formData.append("JobAssignmentId", String(selectedJob?.jobAssignmentId ?? 0));
      formData.append("comments", formDataQuatation.comment || "");
      formData.append("Comments", formDataQuatation.comment || "");
      formData.append(
        "dueDate",
        new Date(formDataQuatation.dueDate).toISOString(),
      );
      formData.append("DueDate", new Date(formDataQuatation.dueDate).toISOString());
      formData.append(
        "estimatedHours",
        String(Number(formDataQuatation.hours) || 0),
      );
      formData.append("EstimatedHours", String(Number(formDataQuatation.hours) || 0));
      formData.append("quoteType", String(formDataQuatation.quoteType || 1));
      formData.append("QuoteType", String(formDataQuatation.quoteType || 1));
      formData.append("ratePriceType", String(formDataQuatation.ratePriceType || 1));
      formData.append("RatePriceType", String(formDataQuatation.ratePriceType || 1));
      formData.append(
        "hourlyRate",
        String(Number(formDataQuatation.ratePriceType) === 2 ? Number(formDataQuatation.hourlyRate) || 0 : 0),
      );
      formData.append(
        "HourlyRate",
        String(Number(formDataQuatation.ratePriceType) === 2 ? Number(formDataQuatation.hourlyRate) || 0 : 0),
      );
      formData.append("cost", String(Number(formDataQuatation.cost) || 0));
      formData.append("Cost", String(Number(formDataQuatation.cost) || 0));
      formData.append("convertedCost", String(estimatedCostInZar || 0));
      formData.append("ConvertedCost", String(estimatedCostInZar || 0));
      formData.append(
        "convertedHourlyRate",
        String(Number(formDataQuatation.ratePriceType) === 2 ? hourlyRateInZar || 0 : 0),
      );
      formData.append(
        "ConvertedHourlyRate",
        String(Number(formDataQuatation.ratePriceType) === 2 ? hourlyRateInZar || 0 : 0),
      );

      // ✅ Single Image Attachment with TS safety
      if (formDataQuatation?.ImageAttachment instanceof File) {
        formData.append("ImageAttachment", formDataQuatation.ImageAttachment);
      }

      if (formDataQuatation?.BOQAttachment instanceof File) {
        formData.append("BOQAttachment", formDataQuatation.BOQAttachment);
      }

      // Send FormData
      await apiService.sendQuatation(formData);

      handleCloseModal();
      showSuccess("Job quotation submitted successfully.");
      handleViewUser(selectedJob);
      setFormDataQuatation({
        quoteType: 1,
        ratePriceType: 1,
        hourlyRate: "",
        cost: "",
        hours: "",
        dueDate: "",
        comment: "",
        ImageAttachment: "",
        BOQAttachment: "",
      });
      setPreviews({});
    } catch (err: any) {
      console.error("Error submitting quotation:", err);
      setError(err?.response?.data?.message || "Failed to submit quotation");
    } finally {
      setLoadingQuatation(false);
      setOpenModalQuestation(false);
    }
  };

  // 🔹 Dynamic field configs for Quotation (CR-001)
  const isPerHour = Number(formDataQuatation.ratePriceType) === 2;

  const quoteTypeOptions = (quoteTypes || []).map((q: any) => ({
    id: q.id,
    name:
      q.name === "WithMaterial"
        ? "With Material"
        : q.name === "WithoutMaterial"
          ? "Without Material"
          : q.name,
  }));

  const ratePriceTypeOptions = (ratePriceTypes || []).map((r: any) => ({
    id: r.id,
    name: r.name === "PerHour" ? "Per Hour" : r.name,
  }));

  const fields: any[] = [
    {
      label: "Quote Type",
      name: "quoteType",
      type: "select",
      options: quoteTypeOptions,
    },
    {
      label: "Rate / Price Type",
      name: "ratePriceType",
      type: "select",
      options: ratePriceTypeOptions,
    },
    ...(isPerHour
      ? [
        {
          label: `Hourly Rate (${localCurrencySymbol})`,
          name: "hourlyRate",
          type: "number",
          placeholder: "Enter hourly rate",
          prefix: localCurrencySymbol,
          suffix: "/hr",
        },
        {
          label: `Hourly Rate (ZAR)`,
          name: "convertedHourlyRate",
          type: "zarCalculated",
          prefix: zarCurrencySymbol,
          suffix: "/hr",
          displayValue: formattedHourlyRateInZar,
        },
      ]
      : []),
    {
      label: "Estimated Hours",
      name: "hours",
      type: "number",
      placeholder: "Enter estimated hours",
      suffix: "hrs",
    },
    {
      label: isPerHour
        ? `Calculated Job Cost (${localCurrencySymbol})`
        : `Estimated Cost (${localCurrencySymbol})`,
      name: "cost",
      type: "number",
      placeholder: isPerHour ? "Auto-calculated (Hours × Rate)" : "Enter cost",
      prefix: localCurrencySymbol,
      readOnly: isPerHour,
      helperText: isPerHour
        ? `⚡ Total Job Cost = ${Number(formDataQuatation.hours) || 0} hrs × ${localCurrencySymbol}${Number(formDataQuatation.hourlyRate) || 0}/hr = ${localCurrencySymbol}${Number(formDataQuatation.cost) || 0} (ZAR: ${zarCurrencySymbol} ${formattedEstimatedCostInZar})`
        : undefined,
    },
    {
      label: "Estimated Cost (ZAR)",
      name: "convertedCost",
      type: "zarCalculated",
      prefix: zarCurrencySymbol,
      displayValue: formattedEstimatedCostInZar,
    },
    {
      label: "Due Date",
      name: "dueDate",
      type: "date",
    },
    {
      label: "Comment",
      name: "comment",
      type: "textarea",
      placeholder: "Enter comment",
    },
    {
      label: "Image Attachment",
      name: "imageAttachment",
      type: "file",
      accept: "image/*",
    },
    {
      label: "BOQ Attachment",
      name: "BOQAttachment",
      type: "file",
      accept: "application/pdf",
    },
  ];
  const handleJobAccept = async () => {
    setLoadingAccept(true);
    const data = {
      jobAssignmentId: selectedJob?.jobAssignmentId,
      comments: comment,
    };
    try {
      const response = await apiService.getJobAssignStatusById(data);
      console.log("Job status fetched:", response);
      setShowModalAccept(false);
      setComment("");
      handleViewUser(selectedJob);
      // ✅ you can add your logic here for handling success
    } catch (error) {
      console.error("Error while accepting job:", error);
      // ✅ optional: show error toast or set error state
    } finally {
      setLoadingAccept(false);
    }
  };

  const handleAddUser = () => {
    setModalType("add");
    setSelectedUser(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      userRoleId: "",
      vendorId: "",
      status: "active",
    });
    setShowModal(true);
  };

  const handleViewUser = async (user: any) => {
    setModalType("view");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getClientById(
        user?.clientId ? user?.clientId : user?.id,
      );
      const data = response?.data ?? user;

      setSelectedUser(data);
      if (Array.isArray(data?.jobs) && data.jobs.length > 0) {
        setSelectedJob(data.jobs[0]);
      }
      if (Array.isArray(data?.jobs)) {
        data.jobs.forEach((j: any) => {
          // if (j?.id) fetchAssignedVendorsForJob(j.id);
        });
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); // start loader

    try {
      if (selectedUser?.id) {
        const response = await apiService.updateUser(
          selectedUser?.id,
          formData,
        );
      } else {
        const response = await apiService.createUser(formData);
      }

      // ✅ success
      setShowModal(false);
      showSuccess("User created successfully!");
      GetUserList();
    } catch (err: any) {
      console.error("Error creating user:", err);
      showError(err?.response?.data?.message || "Failed to create user");
      // toast.error("Failed to create user");
    } finally {
      setLoading(false); // stop loader
    }
  };

  const handleSubmitMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = new FormData();
    form.append("VendorId", selectedJob.vendorId);
    form.append("JobId", selectedJob.id);

    // Append file
    if (file) {
      form.append("File", file); // must match backend field name
    }
    setLoadingUpload(true); // start loader

    try {
      const response = await apiService.UploadMaterilDoc(form);
      // ✅ success
      showSuccess(response?.data || "Material uploaded successfully!");
      setSelectedJob(null);
      setFile(null)
      setIsMaterialsOpen(false);
    } catch (err: any) {
      console.error("Error uploading material:", err);
      showError(err?.response?.data?.message || "Failed to upload material");
    } finally {
      setLoadingUpload(false);
    }
  };

  const handleMaterialAdded = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      vendorId: selectedJob.vendorId,
      jobId: selectedJob?.id,
      materials: selectedMaterials,
    };

    setLoadingAdd(true); // start loader
    try {
      const response = await apiService.MaterilAddedInJob(data);
      setShowModal(false);
      showSuccess("Material Added successfully!");
      GetUserList(); // or refresh material list
      setIsMaterialsOpen(false);
    } catch (err: any) {
      console.error("Error Add material:", err);
      showError(err?.response?.data?.message || "Failed to Add material");
    } finally {
      setLoadingAdd(false);
    }
  };

  const GetUserList = async ({
    UserRoleId,
    Status,
    VendorId,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    UserRoleId?: number | string;
    Status?: number | string;
    VendorId?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setLoading(true);
    try {
      const filters: any = {};

      if (UserRoleId && UserRoleId !== "all") filters.UserRoleId = UserRoleId;
      if (Status && Status !== "all") filters.Status = Status;
      if (VendorId) filters.VendorId = user?.vendorId;
      if (Search) filters.Search = Search.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getClients(filters);

      console.log("User List:", response?.data);
      setUsers(response?.data);
      setTotalCount(response?.data?.totalCount || 0);

      setLoading(false);
      return response;
    } catch (error: any) {
      setLoading(false);
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);

  const GetSkillList = async () => {
    try {
      const response = await apiService.getSkills();
      console.log("User List:", response?.data);
      setSkills(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetMaterialsList = async (job) => {
    setSelectedJob(job);
    setIsMaterialsOpen(true);
    setLoadingMaterial(true);
    try {
      const response = await apiService.getMaterial(job?.categoryId);
      console.log("User List:", response?.data);
      setMaterials(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    } finally {
      setLoadingMaterial(false);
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

  const GetUserRoleList = async () => {
    try {
      const response = await apiService.getUserRoles();
      console.log("User ROle List:", response);
      setUserRole(response);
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
  console.log("selectedVendor", selectedVendor);

  const handleJobReject = async () => {
    try {
      setLoadingModel(true);

      let response;

      const data = {
        jobId: selectedJob?.id,
        vendorId: selectedJob?.vendorId,
        status: 3,
        comments: comment,
      };
      response = await apiService.jobStatusChange(data);

      if (response?.statusCode === 200) {
        showSuccess("Job rejected successfully");
        setOpenModal(false); // ✅ close modal
        setComment("");
        GetUserList();
        setLoadingModel(false);
        setIsOpen(false);
      } else {
        showError("Something went wrong, please try again");
      }
    } catch (error: any) {
      // showError(error?.response?.data?.message || `Failed to ${type} job`);
    } finally {
      setLoadingModel(false);
      setIsOpen(false);
    }
  };

  const handleAction = async (
    id: number,
    type: "approve" | "reject" | "delete",
  ) => {
    try {
      setLoadingModel(true);

      let response;
      if (type === "approve") {
        response = await apiService.getJobApproveById(id, comment);
      } else if (type === "reject") {
        const data = {
          jobId: selectedJob?.id,
          vendorId: selectedJob?.vendorId,
          status: 3,
          comments: comment,
        };
        response = await apiService.jobReject(id, comment);
      } else if (type === "delete") {
        response = await apiService.deleteClientJob(id);
      } else {
        const payload = {
          jobId: id,
          vendorIds: selectedVendor,
        };
        response = await apiService.JobAssignToVendor(payload);
      }

      if (response?.statusCode === 200) {
        showSuccess(
          type === "approve"
            ? "Job approved successfully "
            : type === "reject"
              ? "Job rejected successfully"
              : type === "delete"
                ? "Job deleted successfully"
                : "job assigned to vendor successfully",
        );
        setOpenModal(false); // ✅ close modal
        setOpenModalAssign(false);
        setSelectedVendor([]);
        setComment("");
        GetUserList();
      } else {
        showError("Something went wrong, please try again");
      }
    } catch (error: any) {
      // showError(error?.response?.data?.message || `Failed to ${type} job`);
    } finally {
      setLoadingModel(false);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      console.log("Deleting user:", userId);
      await apiService.deleteUser(userId);

      // ✅ update UI (e.g., refresh list or remove from state)
      // setUsers((prev) => prev.filter((u) => u.id !== userId));
      showSuccess("User deleted successfully!");
      GetUserList();
    } catch (err: any) {
      console.error("Error deleting user:", err);
      // toast.error("Failed to delete user");
      showError("Failed to delete user. Please try again.");
    }
  };

  useEffect(() => {
    GetCategroiesList();
    GetVendorList();
    // GetUserRoleList();
    GetSkillList();
    GetUserStatusList();
  }, []);

  useEffect(() => {
    GetUserList({
      UserRoleId: roleFilter !== "all" ? roleFilter : undefined,
      Status: statusFilter !== "all" ? statusFilter : undefined,
      Search: debouncedSearch || undefined,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
      VendorId: user?.vendorId,
    });
  }, [
    roleFilter,
    statusFilter,
    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Client Management
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage client accounts, permissions, and access levels efficiently.
          </p>
        </div>
        {/* <button
          onClick={handleAddUser}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </button> */}
      </div>

      {/* Stats Cards */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Clients</p>
              <p className="text-2xl font-semibold text-gray-900">1,024</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <UserCheck className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Active Clients
              </p>
              <p className="text-2xl font-semibold text-gray-900">987</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <UserX className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Inactive Users
              </p>
              <p className="text-2xl font-semibold text-gray-900">37</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Admins</p>
              <p className="text-2xl font-semibold text-gray-900">12</p>
            </div>
          </div>
        </div>
      </div> */}
      <ModuleStatsTabs moduleId={6} />
      {/* Filters and Search */}
      {loading ? (
        // Loader
        <TableSkeleton />
      ) : (
        <div className="card mt-4">
          <div className="p-6 border-b border-gray-200">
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
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                >
                  <option value="all">All Roles</option>
                  {userRole?.map((role) => {
                    return (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    );
                  })}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                >
                  <option value="all">All Status</option>
                  {status?.map((role) => {
                    return (
                      <option key={role.id} value={role.id}>
                        {role.name}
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

          {/* Vendor Clients Mobile Cards & Desktop Table */}
          <div className="table-container">
            {users?.items?.length > 0 ? (
              <>
                <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
                  {users?.items?.map((user: any) => (
                    <div key={user.id} className="p-4 space-y-3 bg-white dark:bg-gray-800">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold shrink-0">
                            {user?.firstName?.charAt(0) || ""}
                            {user?.lastName?.charAt(0) || ""}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-xs text-gray-500 truncate flex items-center gap-1">
                              <Mail className="w-3 h-3 shrink-0" />
                              <span className="truncate">{user.email}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleViewUser(user)}
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {user.jobs?.[0]?.statusName === "Pending" && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedRow(user?.jobs[0]?.id);
                                  setActionType("approve");
                                  setOpenModal(true);
                                }}
                                className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"
                                title="Approve"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedRow(user?.jobs[0]?.id);
                                  setActionType("reject");
                                  setOpenModal(true);
                                }}
                                className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                                title="Reject"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {user.jobs?.[0]?.statusName === "Rejected" && (
                            <button
                              onClick={() => {
                                setSelectedRow(user?.jobs[0]?.id);
                                setActionType("delete");
                                setOpenModal(true);
                              }}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          {user.jobs?.[0]?.statusName === "Accepted" && (
                            <button
                              onClick={() => {
                                setAssign(true);
                                setSelectedRow(user?.jobs[0]?.id);
                                setOpenModalAssign(true);
                              }}
                              className="p-1.5 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
                              title="Assign"
                            >
                              <Handshake className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                        <span className="truncate max-w-[60%]">{user.location || "N/A"}</span>
                        <span className="text-gray-500">{user.phone || ""}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                        <div className="rounded-lg bg-blue-50 dark:bg-blue-900/30 py-1.5 px-2">
                          <span className="text-gray-500 block text-[10px]">Total</span>
                          <span className="font-semibold text-blue-700 dark:text-blue-300">{user.totalJobs ?? 0}</span>
                        </div>
                        <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/30 py-1.5 px-2">
                          <span className="text-gray-500 block text-[10px]">Ongoing</span>
                          <span className="font-semibold text-yellow-700 dark:text-yellow-300">{user.ongoingJobs ?? 0}</span>
                        </div>
                        <div className="rounded-lg bg-green-50 dark:bg-green-900/30 py-1.5 px-2">
                          <span className="text-gray-500 block text-[10px]">Done</span>
                          <span className="font-semibold text-green-700 dark:text-green-300">{user.completedJobs ?? 0}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {[
                      { key: "firstName", label: "Client" },
                      { key: "location", label: "Location" },
                      { key: "totalJobs", label: "Jobs" },
                      { key: "ongoingJobs", label: "Ongoing Jobs" },
                      { key: "completedJobs", label: "Completed Jobs" },
                      { key: "phone", label: "Phone" },
                      // { key: "jobsCompleted", label: "Jobs Completed" },
                      // { key: "updatedAt", label: "Last Login" },
                    ].map((col) => (
                      <th
                        key={col.key}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer select-none"
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                        {sortColumn === col.key && (
                          <span className="ml-1">
                            {sortOrder === "asc" ? "▲" : "▼"}
                          </span>
                        )}
                      </th>
                    ))}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {users?.items &&
                    users?.items?.map((user) => (
                      <tr
                        key={user.id}
                        className="hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                              {user?.firstName?.charAt(0) || ""}
                              {user?.lastName?.charAt(0) || ""}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-sm text-gray-500 flex items-center truncate max-w-xs">
                                <Mail className="w-3 h-3 mr-1" />
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-900 max-w-[200px]">
                          <div className="truncate" title={user.location}>
                            {user.location}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                            <span className="text-sm font-medium text-gray-800 dark:text-white">
                              {user.totalJobs}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full"></span>
                            <span className="text-sm font-medium text-gray-800 dark:text-white">
                              {user.ongoingJobs}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                            <span className="text-sm font-medium text-gray-800 dark:text-white">
                              {user.completedJobs}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.phone}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleViewUser(user)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {user.jobs[0]?.statusName === "Pending" && (
                              <>
                                <button
                                  onClick={() => {
                                    console.log(
                                      "Clicked approve for:",
                                      user?.jobs[0]?.id,
                                    );

                                    setSelectedRow(user?.jobs[0]?.id);
                                    setActionType("approve");
                                    setOpenModal(true);
                                  }}
                                  className="text-green-600 hover:text-green-900"
                                  title="Approve"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedRow(user?.jobs[0]?.id);
                                    setActionType("reject");
                                    setOpenModal(true);
                                  }}
                                  className="text-red-600 hover:text-red-900"
                                  title="Reject"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            {user.jobs[0]?.statusName === "Rejected" && (
                              <button
                                onClick={() => {
                                  setSelectedRow(user?.jobs[0]?.id);
                                  setActionType("delete");
                                  setOpenModal(true);
                                }}
                                className="text-red-600 hover:text-red-900"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                            {user.jobs[0]?.statusName === "Accepted" && (
                              <button
                                onClick={() => {
                                  console.log(
                                    "Clicked approve for:",
                                    user?.jobs[0]?.id,
                                  );
                                  setAssign(true);
                                  setSelectedRow(user?.jobs[0]?.id);
                                  setOpenModalAssign(true);
                                }}
                                className="text-yellow-600 hover:text-yellow-900"
                                title="Assign"
                              >
                                <Handshake className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
                </div>
              </>
            ) : (
              // 🔹 Empty State
              <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                <Users className="w-6 h-6 mb-2" />
                <p className="text-sm">No Sttaf found</p>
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
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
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
        </div>
      )}

      {/* User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-2/3 max-h-[90dvh] flex flex-col">
            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "add"
                  ? "Add New Client"
                  : modalType === "edit"
                    ? "Edit Client"
                    : "Client Details"}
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
              {loadingModel && (
                <div className="absolute inset-0 bg-white/40 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl z-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="mt-3 text-gray-700 text-sm font-medium">
                    Loading client details...
                  </p>
                </div>
              )}

              {modalType === "view" ? (
                <div className="">
                  {selectedUser?.jobs?.length > 0 && (
                    <div>
                      {selectedUser.jobs.map((job) => {
                        const isCurrentActive =
                          (selectedJob?.id ?? selectedUser.jobs[0]?.id) === job.id;
                        return (
                          <div
                            key={job.id}
                            onClick={() => setSelectedJob(job)}
                            className={`bg-white shadow-md rounded-2xl border ${selectedUser.jobs.length > 1 && isCurrentActive
                              ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-900"
                              : "border-gray-200"
                              } overflow-hidden mt-4 transition cursor-pointer`}
                          >
                            {/* Header */}
                            <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-b">
                              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                                #{job.jobNumber}
                              </h3>
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${job.jobAssignStatusName === "Pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : job.jobAssignStatusName === "Completed"
                                    ? "bg-green-100 text-green-700"
                                    : job.jobAssignStatusName === "Assigned"
                                      ? "bg-blue-100 text-blue-700"
                                      : job.jobAssignStatusName ===
                                        "Cancelled" ||
                                        job.jobAssignStatusName === "Rejected"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-gray-100 text-gray-700"
                                  }`}
                              >
                                {job.jobAssignStatusName}
                              </span>
                            </div>

                            {/* Content */}
                            <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {/* Client Name */}
                              <div>
                                <p className="text-sm text-gray-500">
                                  Client Name
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.clientName}
                                </p>
                              </div>

                              {/* Title */}
                              <div>
                                <p className="text-sm text-gray-500">Title</p>
                                <p className="font-medium text-gray-900">
                                  {job.title}
                                </p>
                              </div>

                              {/* Category */}
                              <div>
                                <p className="text-sm text-gray-500">Category</p>
                                <p className="font-medium text-gray-900">
                                  {job.categoryName || "N/A"}
                                </p>
                              </div>

                              {/* Priority */}
                              <div>
                                <p className="text-sm text-gray-500">Priority</p>
                                <span
                                  className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${job.priorityName === "High"
                                    ? "bg-red-100 text-red-700"
                                    : job.priorityName === "Medium"
                                      ? "bg-orange-100 text-orange-700"
                                      : "bg-blue-100 text-blue-700"
                                    }`}
                                >
                                  {job.priorityName}
                                </span>
                              </div>

                              {/* Vendor */}

                              {/* Client Email */}
                              <div>
                                <p className="text-sm text-gray-500">
                                  Client Email
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.clientEmail}
                                </p>
                              </div>

                              {/* Client Phone */}
                              <div>
                                <p className="text-sm text-gray-500">
                                  Client Phone
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.clientPhone}
                                </p>
                              </div>

                              {/* Client Location */}
                              <div>
                                <p className="text-sm text-gray-500">
                                  Client Location
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.clientLocation}
                                </p>
                              </div>

                              {/* Job Location */}

                              {/* Estimated Hours */}
                              <div>
                                <p className="text-sm text-gray-500">
                                  Estimated Hours
                                </p>
                                <p className="mt-2 text-lg font-bold text-slate-950">
                                  {job.estimatedHours || "N/A"}
                                </p>
                              </div>

                              {/* Cost */}
                              <div>
                                <p className="text-sm text-gray-500">Cost</p>

                                {/* Main Cost */}
                                <div className="mt-2 text-lg font-bold text-slate-950">
                                  {user?.currencySymbol}{" "}
                                  {job?.cost?.toLocaleString() || 0}
                                </div>

                                {/* Converted Cost */}
                                {job?.convertedCost ? (
                                  <div className="font-medium text-gray-900 mt-1">
                                    {user?.MainCurrencySymbol}{" "}
                                    {job.convertedCost.toLocaleString()}
                                  </div>
                                ) : null}
                              </div>

                              {/* Dates */}
                              <div>
                                <p className="text-sm text-gray-500">
                                  Started At
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.startedAt || "Not Started"}
                                </p>
                              </div>

                              <div>
                                <p className="text-sm text-gray-500">
                                  Completed At
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.completedAt || "Not Completed"}
                                </p>
                              </div>

                              <div>
                                <p className="text-sm text-gray-500">
                                  Created At
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.createdAt
                                    ? new Date(job.createdAt).toLocaleString()
                                    : "N/A"}
                                </p>
                              </div>

                              <div>
                                <p className="text-sm text-gray-500">
                                  Updated At
                                </p>
                                <p className="font-medium text-gray-900">
                                  {job.updatedAt
                                    ? new Date(job.updatedAt).toLocaleString()
                                    : "Not Updated"}
                                </p>
                              </div>

                              <div className="md:col-span-3">
                                {(() => {
                                  const rows = getJobBoqRows(job);
                                  const isLoadingBoq = !!loadingJobAssignedMap[job.id];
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
                                      {isLoadingBoq ? (
                                        <div className="p-4 text-center text-xs text-gray-400">Loading BOQ documents...</div>
                                      ) : rows.length > 0 ? (
                                        <div className="overflow-x-auto">
                                          <table className="w-full text-left text-xs border-collapse">
                                            <thead className="bg-gray-50/80 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-semibold border-b border-gray-200 dark:border-gray-700">
                                              <tr>
                                                <th className="px-3 py-2">Vendor Name</th>
                                                <th className="px-3 py-2">BOQ Attachment Name</th>
                                                <th className="px-3 py-2">Status</th>
                                                <th className="px-3 py-2 text-center">Actions</th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-gray-700 dark:text-gray-200">
                                              {rows.map((r, i) => (
                                                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                                  <td className="px-3 py-2 font-medium">{r.vendorName}</td>
                                                  <td className="px-3 py-2 font-mono text-[11px] truncate max-w-[220px]" title={r.attachmentName}>
                                                    {r.attachmentName}
                                                  </td>
                                                  <td className="px-3 py-2">
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
                                                      {r.status}
                                                    </span>
                                                  </td>
                                                  <td className="px-3 py-2 text-center">
                                                    <div className="inline-flex items-center gap-1.5 justify-center">
                                                      <button
                                                        type="button"
                                                        onClick={() => handleViewBoqDocument(r)}
                                                        title="View BOQ Document"
                                                        className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded border border-blue-200 dark:border-blue-700 transition"
                                                      >
                                                        <Eye className="w-3.5 h-3.5" />
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => handleDownloadBoq(r)}
                                                        title="Download BOQ Document"
                                                        className="p-1 text-emerald-600 hover:text-white hover:bg-emerald-600 rounded border border-emerald-200 dark:border-emerald-700 transition"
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
                                        <div className="p-3 text-center text-xs text-gray-400">Not available</div>
                                      )}
                                    </div>
                                  );
                                })()}
                              </div>
                              <div className="md:col-span-3">
                                <p className="text-sm text-gray-500">
                                  Job Location
                                </p>
                                <div className="flex items-center mt-1">
                                  <MapPin
                                    onClick={() => {
                                      (setIsViewOpen(true),
                                        setSelectedLocation({
                                          latitude: Number(job.latitude),
                                          longitude: Number(job.longitude),
                                          serviceRadius: Number(job.serviceRange),
                                        }));
                                    }}
                                    className="w-4 h-4 mr-1 text-blue-500 cursor-pointer"
                                  />
                                  <p>{job.location}</p>
                                </div>
                              </div>
                            </div>

                            {/* Description */}
                            <div className="px-6 py-4 bg-gray-50 border-t">
                              <p className="text-sm text-gray-500 mb-1">
                                Description
                              </p>
                              <p className="text-gray-800 text-sm dark:text-white">
                                {job.description}
                              </p>
                            </div>

                            {/* Action Bar */}

                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Quotation Modal */}
                  {/* Quotation Modal */}
                  {openModalQuetation && selectedJob && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 ">
                      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden animate-fadeIn max-h-[100vh] flex flex-col ">
                        {/* Header */}
                        <div
                          className="flex justify-between items-center px-6 py-4 border-b 
    bg-gradient-to-r from-blue-50 to-blue-100 
    dark:from-gray-800 dark:to-gray-900 flex-shrink-0"
                        >
                          <h2 className="text-xl font-semibold text-gray-800 dark:text-white ">
                            Quotation for #{selectedJob.jobNumber}
                          </h2>
                          <button
                            onClick={handleCloseModal}
                            className="text-gray-500 hover:text-gray-700 transition text-2xl leading-none"
                          >
                            ✕
                          </button>
                        </div>

                        {/* Body (scrollable form) */}
                        <form
                          onSubmit={sendQuotation}
                          className="p-6 space-y-5 overflow-y-auto flex-1 "
                          id="quotation-form"
                        >
                          {/* Error */}
                          {error && (
                            <div className="bg-red-100 text-red-600 px-3 py-2 rounded-md text-sm">
                              {error}
                            </div>
                          )}

                          {/* Dynamic Fields */}
                          {/* Dynamic Fields */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {fields.map((field) => (
                              <div key={field.name} className="mb-2">
                                {/* Label */}
                                <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-200">
                                  {field.label}
                                </label>

                                {/* 🟢 Select Dropdown */}
                                {field.type === "select" ? (
                                  <div className="relative dark:bg-gray-800">
                                    <select
                                      name={field.name}
                                      value={formDataQuatation[field.name] || ""}
                                      onChange={handleChange}
                                      className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm 
              focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition 
              dark:bg-gray-800 dark:text-gray-100 bg-white"
                                    >
                                      {field.options?.map((opt: any) => (
                                        <option key={opt.id} value={opt.id}>
                                          {opt.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                ) : field.type === "zarCalculated" ? (
                                  <div className="relative dark:bg-gray-800">
                                    {field.prefix && (
                                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        {field.prefix}
                                      </span>
                                    )}
                                    <input
                                      type="text"
                                      name={field.name}
                                      value={field.displayValue !== undefined ? field.displayValue : formattedEstimatedCostInZar}
                                      readOnly
                                      className={`w-full ${field.prefix ? "pl-8" : "pl-3"
                                        } ${field.suffix ? "pr-10" : "pr-3"} py-2 rounded-lg border border-gray-300 bg-gray-50 text-gray-700 shadow-sm 
              cursor-not-allowed dark:bg-gray-700 dark:text-gray-100 font-medium`}
                                    />
                                    {field.suffix && (
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                                        {field.suffix}
                                      </span>
                                    )}
                                  </div>
                                ) : field.type === "textarea" ? (
                                  <textarea
                                    name={field.name}
                                    value={formDataQuatation[field.name] || ""}
                                    onChange={handleChange}
                                    placeholder={field.placeholder}
                                    rows={3}
                                    className="w-full px-3 py-2 rounded-lg border border-gray-300 shadow-sm 
            focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition 
            dark:bg-gray-800 dark:text-gray-100 sm:col-span-2"
                                  />
                                ) : field.type === "file" ? (
                                  // 🟢 File Input + Preview + Extract Button (for BOQ)
                                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2">
                                    {/* File Input */}
                                    <div className="flex-1 w-full flex items-center gap-2">
                                      <input
                                        type="file"
                                        name={field.name}
                                        accept={field.accept}
                                        ref={(el) =>
                                        (fileInputRefs.current[field.name] =
                                          el)
                                        }
                                        onChange={handleFileChange}
                                        className="block w-full text-sm text-gray-700 
                file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 
                file:text-sm file:font-medium file:bg-blue-50 
                file:text-blue-700 hover:file:bg-blue-100 dark:bg-gray-800 
                dark:text-gray-200 dark:file:bg-gray-700 dark:file:text-blue-400"
                                      />

                                      {/* ✅ Extract Button only for BOQAttachment */}
                                      {field.name === "BOQAttachment" &&
                                        previews[field.name] && (
                                          <button
                                            onClick={() =>
                                              handleExtract(
                                                formDataQuatation[field.name],
                                              )
                                            }
                                            disabled={loadingExtect}
                                            className={`px-4 py-2 rounded-md text-white ${loadingExtect
                                              ? "bg-gray-400 cursor-not-allowed"
                                              : "bg-blue-600 hover:bg-blue-700"
                                              }`}
                                          >
                                            {loadingExtect
                                              ? "Checking..."
                                              : "Check BOQ"}
                                          </button>
                                        )}
                                    </div>

                                    {/* Preview Section */}
                                    {previews[field.name] ===
                                      "imageAttachment" && (
                                        <div className="relative w-28 h-28 flex-shrink-0 border border-gray-300 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-700 flex items-center justify-center shadow-sm">
                                          {/* If it's an image preview (blob URL) */}
                                          {previews[field.name].startsWith(
                                            "blob:",
                                          ) ? (
                                            <img
                                              src={previews[field.name]}
                                              alt="Preview"
                                              className="max-w-full max-h-full object-contain"
                                            />
                                          ) : (
                                            // Otherwise, treat as PDF preview (show icon + filename)
                                            <div className="flex flex-col items-center text-center p-2">
                                              <span className="text-4xl">📄</span>
                                              <p className="text-xs text-gray-700 dark:text-gray-300 truncate w-24">
                                                {previews[field.name]}
                                              </p>
                                            </div>
                                          )}

                                          {/* Remove Button */}
                                          <button
                                            type="button"
                                            onClick={() => removeFile(field.name)}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600"
                                          >
                                            <X className="w-4 h-4" />
                                          </button>
                                        </div>
                                      )}
                                  </div>
                                ) : (
                                  // 🟢 Regular Input (text, number, date, etc.)
                                  <div className="relative dark:bg-gray-800">
                                    {field.prefix && (
                                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                        {field.prefix}
                                      </span>
                                    )}
                                    <input
                                      type={field.type}
                                      name={field.name}
                                      value={
                                        formDataQuatation[field.name] || ""
                                      }
                                      onChange={handleChange}
                                      placeholder={field.placeholder}
                                      readOnly={field.readOnly}
                                      className={`w-full ${field.prefix ? "pl-11" : "pl-2"
                                        } ${field.suffix ? "pr-10" : "pr-3"} py-2 rounded-lg border border-gray-300 shadow-sm 
              focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition 
              dark:bg-gray-800 dark:text-gray-100 ${field.readOnly
                                          ? "bg-gray-100 cursor-not-allowed dark:bg-gray-700 font-semibold text-blue-600 dark:text-blue-400"
                                          : ""
                                        }`}
                                    />
                                    {field.suffix && (
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                                        {field.suffix}
                                      </span>
                                    )}
                                    {/* {field.helperText && (
                                      <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-1 font-medium">
                                        {field.helperText}
                                      </p>
                                    )} */}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* 🧾 BOQ Extracted Data Section */}
                          {openBOQModal && extractData && (() => {
                            const boqItems =
                              Array.isArray(extractData.items) && extractData.items.length > 0
                                ? extractData.items
                                : (Array.isArray(extractData.extractionDetails?.items) ? extractData.extractionDetails.items : []);

                            const boqDetails = extractData.extractionDetails || {};
                            const boqHeader = extractData.header || boqDetails.header || {};
                            const detailHeader = boqDetails.header || {};

                            const tenderNo = boqHeader.tenderNumber || detailHeader.tenderNo || "-";
                            const issuedBy = boqHeader.issuedBy || detailHeader.issuedBy || "-";
                            const contactPerson = boqHeader.contactPerson || detailHeader.contactName || "-";
                            const contactPhone = boqHeader.contactNumber || detailHeader.contactPhone || "-";

                            const rawClosing = detailHeader.closingDate || boqHeader.closingDate || "";
                            const closingDate =
                              rawClosing && !rawClosing.startsWith("0001")
                                ? (rawClosing.includes("T") ? rawClosing.split("T")[0] : rawClosing)
                                : "-";

                            const projectTitle = detailHeader.projectTitle || boqHeader.projectTitle || "";
                            const fileName = boqDetails.fileName || extractData.fileName || "";
                            const boqStatus = extractData.status || boqDetails.status || "completed";
                            const isNeedsReview = boqStatus.toLowerCase() === "needs-review" || boqDetails.requiresReview;
                            const totalItemsCount = extractData.totalItems || boqDetails.totalItems || boqItems.length || 0;
                            const pagesInspected = boqDetails.pagesInspected;

                            const uniqueSections: string[] = Array.from(
                              new Set(boqItems.map((item: any) => item.section).filter(Boolean))
                            ) as string[];

                            const filteredItems = boqItems.filter((item: any, idx: number) => {
                              const detailItem = boqDetails.items?.[idx];
                              const itemNo = String(item.itemNumber || detailItem?.itemNumber || "").toLowerCase();
                              const desc = String(item.description || detailItem?.description || "").toLowerCase();
                              const section = String(item.section || detailItem?.section || "").toLowerCase();
                              const category = String(item.category || detailItem?.category || "").toLowerCase();

                              const matchesSearch =
                                !boqSearchQuery ||
                                itemNo.includes(boqSearchQuery.toLowerCase()) ||
                                desc.includes(boqSearchQuery.toLowerCase()) ||
                                section.includes(boqSearchQuery.toLowerCase()) ||
                                category.includes(boqSearchQuery.toLowerCase());

                              const matchesSection =
                                boqSelectedSection === "all" ||
                                (item.section || detailItem?.section) === boqSelectedSection;

                              return matchesSearch && matchesSection;
                            });

                            const grandTotal = boqItems.reduce(
                              (sum: number, i: any) => sum + (Number(i.amount) || 0),
                              0
                            );

                            return (
                              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-fadeIn">
                                <div className="bg-white dark:bg-gray-900 w-full max-w-7xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-gray-200 dark:border-gray-700 transition-all duration-300">
                                  {/* Header */}
                                  <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:via-gray-850 dark:to-gray-900">
                                    <div className="flex items-center gap-3">
                                      <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          strokeWidth={2}
                                          stroke="currentColor"
                                          className="w-5 h-5"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                                          />
                                        </svg>
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-2">
                                          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                            Smart BOQ Builder
                                          </h2>
                                          {isNeedsReview ? (
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1">
                                              <span>⚠️</span> Needs Review
                                            </span>
                                          ) : (
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1">
                                              <span>✓</span> Verified
                                            </span>
                                          )}
                                        </div>
                                        {fileName && (
                                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-md">
                                            📄 {fileName}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setOpenBOQModal(false)}
                                      className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-xl transition"
                                      title="Close"
                                    >
                                      ✕
                                    </button>
                                  </div>

                                  {/* Body */}
                                  <div className="overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar flex-1">
                                    {/* Tender Summary Cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                                      <div className="bg-gradient-to-br from-blue-50/80 to-blue-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-blue-100 dark:border-gray-700">
                                        <span className="text-[11px] font-semibold tracking-wider uppercase text-blue-600 dark:text-blue-400">
                                          Tender Reference
                                        </span>
                                        <p className="text-base font-bold text-gray-900 dark:text-white mt-1 truncate" title={tenderNo}>
                                          {tenderNo}
                                        </p>
                                        {projectTitle && (
                                          <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 truncate" title={projectTitle}>
                                            {projectTitle}
                                          </p>
                                        )}
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                          By: {issuedBy}
                                        </p>
                                      </div>

                                      <div className="bg-gradient-to-br from-indigo-50/80 to-indigo-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-indigo-100 dark:border-gray-700">
                                        <span className="text-[11px] font-semibold tracking-wider uppercase text-indigo-600 dark:text-indigo-400">
                                          Contact Person
                                        </span>
                                        <p className="text-base font-bold text-gray-900 dark:text-white mt-1 truncate" title={contactPerson}>
                                          {contactPerson}
                                        </p>
                                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 flex items-center gap-1">
                                          <span>📞</span> {contactPhone}
                                        </p>
                                      </div>

                                      <div className="bg-gradient-to-br from-amber-50/80 to-amber-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-amber-100 dark:border-gray-700">
                                        <span className="text-[11px] font-semibold tracking-wider uppercase text-amber-600 dark:text-amber-400">
                                          Closing Date & Timeline
                                        </span>
                                        <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                                          {closingDate}
                                        </p>
                                        {pagesInspected ? (
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                            {pagesInspected} Pages Inspected
                                          </p>
                                        ) : (
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                            Format: {boqDetails.sourceFormat?.toUpperCase() || "PDF"}
                                          </p>
                                        )}
                                      </div>

                                      <div className="bg-gradient-to-br from-emerald-50/80 to-emerald-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-emerald-100 dark:border-gray-700">
                                        <span className="text-[11px] font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                                          Items Extracted
                                        </span>
                                        <div className="flex items-baseline gap-2 mt-1">
                                          <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                                            {totalItemsCount}
                                          </span>
                                          <span className="text-xs text-gray-500 dark:text-gray-400">
                                            items {uniqueSections.length > 0 ? `in ${uniqueSections.length} sections` : ""}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Notice / Diagnostics */}
                                    {isNeedsReview && (
                                      <div className="p-3.5 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-start gap-3">
                                        <span className="text-lg">ℹ️</span>
                                        <div className="text-xs text-amber-800 dark:text-amber-200">
                                          <p className="font-semibold">Review Diagnostics</p>
                                          <p className="mt-0.5 text-amber-700 dark:text-amber-300">
                                            {extractData.message || "Extraction completed with diagnostics. Review quantities and descriptions below before finalizing quotation."}
                                          </p>
                                        </div>
                                      </div>
                                    )}

                                    {/* Filters & Search */}
                                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                                      <div className="relative flex-1 max-w-md">
                                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                          🔍
                                        </span>
                                        <input
                                          type="text"
                                          placeholder="Search item #, description, section..."
                                          value={boqSearchQuery}
                                          onChange={(e) => setBoqSearchQuery(e.target.value)}
                                          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        {boqSearchQuery && (
                                          <button
                                            type="button"
                                            onClick={() => setBoqSearchQuery("")}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                          >
                                            ✕
                                          </button>
                                        )}
                                      </div>

                                      {/* Section Filter Pills */}
                                      {uniqueSections.length > 0 && (
                                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                                          <button
                                            type="button"
                                            onClick={() => setBoqSelectedSection("all")}
                                            className={`px-3 py-1 text-xs rounded-lg whitespace-nowrap font-medium transition ${boqSelectedSection === "all"
                                              ? "bg-blue-600 text-white shadow-sm"
                                              : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                                              }`}
                                          >
                                            All ({boqItems.length})
                                          </button>
                                          {uniqueSections.map((sec) => {
                                            const count = boqItems.filter((i: any) => i.section === sec).length;
                                            return (
                                              <button
                                                key={sec}
                                                type="button"
                                                onClick={() => setBoqSelectedSection(sec)}
                                                className={`px-3 py-1 text-xs rounded-lg whitespace-nowrap font-medium transition ${boqSelectedSection === sec
                                                  ? "bg-blue-600 text-white shadow-sm"
                                                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                                                  }`}
                                                title={sec}
                                              >
                                                {sec.length > 25 ? sec.substring(0, 25) + "..." : sec} ({count})
                                              </button>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>

                                    {/* Items Mobile Cards & Desktop Table */}
                                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden">
                                      <div className="block md:hidden max-h-[46vh] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
                                        {filteredItems.length > 0 ? (
                                          filteredItems.map((item: any, index: number) => {
                                            const detailItem = boqDetails.items?.[index];
                                            const itemNo = item.itemNumber || detailItem?.itemNumber || "";
                                            const sec = item.section || detailItem?.section || "";
                                            const unit = item.unit || detailItem?.unit;
                                            const qty = item.quantity != null && Number(item.quantity) > 0 ? item.quantity : (detailItem?.rawQuantity || item.rawQuantity || "—");
                                            const rate = item.rate != null && Number(item.rate) > 0 ? `R ${Number(item.rate).toFixed(2)}` : (detailItem?.rawRate || "—");
                                            const amt = item.amount != null && Number(item.amount) > 0 ? `R ${Number(item.amount).toFixed(2)}` : (detailItem?.rawAmount || "—");
                                            return (
                                              <div key={item.id || index} className="p-3.5 space-y-1.5 text-xs">
                                                <div className="flex items-start justify-between gap-2">
                                                  <span className="font-semibold text-gray-900 dark:text-white leading-snug">
                                                    {itemNo ? `#${itemNo} • ` : `${index + 1}. `}{item.description}
                                                  </span>
                                                  <span className="font-bold text-blue-600 shrink-0">{amt}</span>
                                                </div>
                                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                                                  <span>{sec || "General"}{unit ? ` • ${unit}` : ""}</span>
                                                  <span>Qty: {qty} • Rate: {rate}</span>
                                                </div>
                                              </div>
                                            );
                                          })
                                        ) : (
                                          <div className="px-4 py-8 text-center text-xs text-gray-400">
                                            No matching BOQ items found
                                          </div>
                                        )}
                                      </div>
                                      <div className="hidden md:block overflow-x-auto max-h-[46vh]">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-xs">
                                          <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                                            <tr>
                                              <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300 w-12">#</th>
                                              <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300 w-20">Item #</th>
                                              <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300">Description</th>
                                              <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300 w-36">Section / Category</th>
                                              <th className="px-3 py-2.5 text-center font-semibold text-gray-600 dark:text-gray-300 w-16">Unit</th>
                                              <th className="px-3 py-2.5 text-right font-semibold text-gray-600 dark:text-gray-300 w-16">Qty</th>
                                              <th className="px-3 py-2.5 text-right font-semibold text-gray-600 dark:text-gray-300 w-20">Rate</th>
                                              <th className="px-3 py-2.5 text-right font-semibold text-gray-600 dark:text-gray-300 w-24">Amount</th>
                                              <th className="px-3 py-2.5 text-center font-semibold text-gray-600 dark:text-gray-300 w-16">Page</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                            {filteredItems.length > 0 ? (
                                              filteredItems.map((item: any, index: number) => {
                                                const detailItem = boqDetails.items?.[index];
                                                const warnings = detailItem?.warnings || item.warnings || [];
                                                const itemNo = item.itemNumber || detailItem?.itemNumber || "";
                                                const sec = item.section || detailItem?.section || "";
                                                const cat = item.category || detailItem?.category || "";
                                                const page = item.pageNumber || detailItem?.sources?.[0]?.page;

                                                return (
                                                  <tr
                                                    key={item.id || index}
                                                    className="hover:bg-blue-50/60 dark:hover:bg-gray-800/60 transition-colors"
                                                  >
                                                    <td className="px-3 py-2 text-gray-400 font-mono">
                                                      {index + 1}
                                                    </td>
                                                    <td className="px-3 py-2 font-medium">
                                                      {itemNo ? (
                                                        <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                                                          {itemNo}
                                                        </span>
                                                      ) : (
                                                        <span className="text-gray-400">—</span>
                                                      )}
                                                    </td>
                                                    <td className="px-3 py-2 text-gray-800 dark:text-gray-200 max-w-md">
                                                      <div className="line-clamp-2 leading-relaxed" title={item.description}>
                                                        {item.description}
                                                      </div>
                                                      {warnings.length > 0 && (
                                                        <div className="mt-1 flex flex-wrap gap-1">
                                                          {warnings.map((w: string, wIdx: number) => (
                                                            <span
                                                              key={wIdx}
                                                              className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/60"
                                                            >
                                                              ⚠️ {w}
                                                            </span>
                                                          ))}
                                                        </div>
                                                      )}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                      <div className="flex flex-col gap-0.5">
                                                        {sec && (
                                                          <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 truncate max-w-[140px]" title={sec}>
                                                            {sec}
                                                          </span>
                                                        )}
                                                        {cat && (
                                                          <span className="text-[10px] text-purple-600 dark:text-purple-400 truncate max-w-[140px]" title={cat}>
                                                            📁 {cat}
                                                          </span>
                                                        )}
                                                      </div>
                                                    </td>
                                                    <td className="px-3 py-2 text-center">
                                                      {item.unit || detailItem?.unit ? (
                                                        <span className="px-1.5 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                                          {item.unit || detailItem?.unit}
                                                        </span>
                                                      ) : (
                                                        <span className="text-gray-400">—</span>
                                                      )}
                                                    </td>
                                                    <td className="px-3 py-2 text-right font-medium text-gray-700 dark:text-gray-300">
                                                      {item.quantity != null && Number(item.quantity) > 0
                                                        ? item.quantity
                                                        : (detailItem?.rawQuantity || item.rawQuantity || "—")}
                                                    </td>
                                                    <td className="px-3 py-2 text-right text-gray-600 dark:text-gray-400">
                                                      {item.rate != null && Number(item.rate) > 0
                                                        ? `R ${Number(item.rate).toFixed(2)}`
                                                        : (detailItem?.rawRate || "—")}
                                                    </td>
                                                    <td className="px-3 py-2 text-right font-semibold text-gray-800 dark:text-gray-200">
                                                      {item.amount != null && Number(item.amount) > 0
                                                        ? `R ${Number(item.amount).toFixed(2)}`
                                                        : (detailItem?.rawAmount || "—")}
                                                    </td>
                                                    <td className="px-3 py-2 text-center text-gray-400 font-mono text-[11px]">
                                                      {page ? `p.${page}` : "—"}
                                                    </td>
                                                  </tr>
                                                );
                                              })
                                            ) : (
                                              <tr>
                                                <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                                                  No matching BOQ items found
                                                </td>
                                              </tr>
                                            )}
                                          </tbody>
                                        </table>
                                      </div>

                                      {/* Table Bottom Status Bar */}
                                      <div className="px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/80 flex flex-wrap justify-between items-center text-xs text-gray-600 dark:text-gray-300">
                                        <p>
                                          Showing <span className="font-semibold">{filteredItems.length}</span> of{" "}
                                          <span className="font-semibold">{boqItems.length}</span> items
                                        </p>
                                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                                          Calculated Grand Total: R {grandTotal.toFixed(2)}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Document Totals Structure if present in extraction */}
                                    {boqDetails.totals && boqDetails.totals.length > 0 && (
                                      <div className="bg-slate-50 dark:bg-gray-800/70 p-4 rounded-xl border border-slate-200 dark:border-gray-700 space-y-2.5">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                          <span>📊</span> Document Totals & Tax Breakdown
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                          {boqDetails.totals.map((tot: any, tIdx: number) => (
                                            <div
                                              key={tIdx}
                                              className="flex justify-between items-center bg-white dark:bg-gray-900 px-3 py-2 rounded-lg border border-slate-200/80 dark:border-gray-700 text-xs"
                                            >
                                              <span className="font-medium text-slate-700 dark:text-slate-300 truncate mr-2" title={tot.label}>
                                                {tot.label}
                                              </span>
                                              <span className="font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                                {tot.amount != null ? `R ${Number(tot.amount).toFixed(2)}` : (tot.rawAmount || "—")}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Footer */}
                                  <div className="flex justify-between items-center px-6 py-3.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-shrink-0">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      Total items extracted: {totalItemsCount}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setOpenBOQModal(false)}
                                      className="px-5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
                                    >
                                      Close Details
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </form>

                        {/* Footer */}
                        <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50 flex-shrink-0">
                          <button
                            type="button"
                            onClick={handleCloseModal}
                            className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100 transition dark:bg-gray-700"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            form="quotation-form"
                            disabled={loadingQuatation}
                            className={`px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 shadow-md transition ${loadingQuatation
                              ? "opacity-70 cursor-not-allowed"
                              : ""
                              }`}
                          >
                            {loadingQuatation
                              ? "Submitting..."
                              : "Submit Quotation"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            firstName: e.target.value,
                          })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>
                    {/* Last Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) =>
                          setFormData({ ...formData, lastName: e.target.value })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>
                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>
                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>
                    {/* Role */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Role
                      </label>
                      <select
                        value={formData.userRoleId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            userRoleId: Number(e.target.value),
                          })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select Role</option>
                        {userRole?.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {/* Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <select
                        value={formData.status || "active"}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="all">Select Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                    {/* Categories (multi-select) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Category
                      </label>
                      <select
                        value={formData.serviceCategories || []}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            serviceCategories: Array.from(
                              e.target.selectedOptions,
                              (option) => Number(option.value),
                            ),
                          })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        {" "}
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {/* Vendor */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Vendor
                      </label>
                      <select
                        value={formData.vendorId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            vendorId: Number(e.target.value),
                          })
                        }
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select Vendor</option>
                        {vendor?.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Skills */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Skills
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {skills?.map((skill) => {
                        // Find if this skill is selected; do NOT use fallback object
                        const selected = (formData.skills ?? []).find(
                          (s) => Number(s.id) === Number(skill.id),
                        );
                        return (
                          <div
                            key={skill.id}
                            className="flex flex-col sm:flex-row items-start sm:items-center gap-2 border rounded-lg px-3 py-2"
                          >
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormData((prev) => ({
                                      ...prev,
                                      skills: [
                                        ...(prev.skills || []),
                                        {
                                          id: skill.id,
                                          skillName: skill.name,
                                          level: 0,
                                          levelName: "",
                                        },
                                      ],
                                    }));
                                  } else {
                                    setFormData((prev) => ({
                                      ...prev,
                                      skills: (prev.skills || []).filter(
                                        (s) =>
                                          Number(s.id) !== Number(skill.id),
                                      ),
                                    }));
                                  }
                                }}
                              />
                              <span>{skill.name}</span>
                            </label>

                            {/* Render select ONLY if skill is actually selected */}
                            {selected && (
                              <select
                                value={
                                  selected.level !== undefined &&
                                    selected.level !== null
                                    ? selected.level
                                    : ""
                                }
                                onChange={(e) => {
                                  const updatedSkills = (
                                    formData.skills || []
                                  ).map((s) =>
                                    Number(s.id) === Number(skill.id)
                                      ? {
                                        ...s,
                                        level: Number(e.target.value),
                                        levelName:
                                          Object.keys(SkillLevel).find(
                                            (key) =>
                                              SkillLevel[
                                              key as keyof typeof SkillLevel
                                              ] === Number(e.target.value),
                                          ) || "",
                                      }
                                      : s,
                                  );
                                  setFormData({
                                    ...formData,
                                    skills: updatedSkills,
                                  });
                                }}
                                className="border border-gray-300 rounded-md px-2 py-1 dark:bg-gray-700 dark:text-white"
                              >
                                <option value="">Level</option>
                                {Object.entries(SkillLevel).map(
                                  ([key, value]) => (
                                    <option key={value} value={value}>
                                      {key}
                                    </option>
                                  ),
                                )}
                              </select>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </form>
              )}
            </div>
            {selectedLocation && (
              <ViewLocationModal
                isOpen={isViewOpen}
                onClose={() => setIsViewOpen(false)}
                latitude={Number(selectedLocation.latitude)}
                longitude={Number(selectedLocation.longitude)}
                serviceRadius={Number(selectedLocation.serviceRadius || 20000)}
              />
            )}
            {/* ===== Footer (Fixed) ===== */}
            {modalType === "view" ? (
              (() => {
                const activeJob =
                  (selectedJob && selectedUser?.jobs?.some((j: any) => j.id === selectedJob.id)
                    ? selectedJob
                    : selectedUser?.jobs?.[0]) || selectedJob;

                if (!activeJob) {
                  return (
                    <div className="flex justify-end px-6 py-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 rounded-b-2xl">
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm font-medium text-gray-700 dark:text-gray-200"
                      >
                        Close
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="flex flex-wrap justify-between items-center px-6 py-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 rounded-b-2xl sticky bottom-0 z-10 gap-3 shadow-md">
                    {/* Left side: Job Selector (if multiple) & Action Buttons */}
                    <div className="flex flex-wrap items-center gap-3">
                      {selectedUser?.jobs?.length > 1 && (
                        <div className="flex items-center gap-1.5 mr-2">
                          <span className="text-xs text-gray-500 font-medium">Job:</span>
                          <select
                            value={activeJob?.id}
                            onChange={(e) => {
                              const found = selectedUser.jobs.find(
                                (j: any) => j.id === Number(e.target.value)
                              );
                              if (found) setSelectedJob(found);
                            }}
                            className="text-xs px-2.5 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 dark:text-white font-medium"
                          >
                            {selectedUser.jobs.map((j: any) => (
                              <option key={j.id} value={j.id}>
                                #{j.jobNumber} ({j.jobAssignStatusName})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {Number(activeJob?.status) !== 3 && (
                        <>
                          {activeJob?.isLocked === null && activeJob?.quotationCount !== 3 ? (
                            <div className="flex flex-wrap items-center gap-3">
                              {user?.vendorType === "General" ? (
                                <>
                                  {/* Show Accept if job is NOT accepted */}
                                  {activeJob?.jobAssignStatusName === "Assigned" &&
                                    activeJob?.jobAssignStatusName !== "Accepted" &&
                                    activeJob?.jobAssignStatusName !== "Quoted" &&
                                    activeJob?.isLocked === null && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setShowModalAccept(true);
                                          setSelectedJob(activeJob);
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium text-sm"
                                      >
                                        <CheckCircle className="w-5 h-5" />
                                        Accept
                                      </button>
                                    )}

                                  {/* Show Send for Quotation if job IS accepted */}
                                  {activeJob?.jobAssignStatusName === "Accepted" && (
                                    <button
                                      type="button"
                                      onClick={() => handleQuotationClick(activeJob)}
                                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium text-sm"
                                    >
                                      <CheckCircle className="w-5 h-5" />
                                      Send for Quotation
                                    </button>
                                  )}
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowModalAccept(true);
                                    setSelectedJob(activeJob);
                                  }}
                                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium text-sm"
                                >
                                  <CheckCircle className="w-5 h-5" />
                                  Accept
                                </button>
                              )}
                            </div>
                          ) : (
                            <p className="flex items-center text-gray-800 text-sm dark:text-white">
                              <AlertCircle className="w-5 h-5 mr-1.5 text-yellow-500" />
                              This job is currently locked and cannot be accepted at the moment.
                            </p>
                          )}

                          {/* Materials button */}
                          {activeJob?.status !== 6 && (
                            <button
                              type="button"
                              onClick={() => GetMaterialsList(activeJob)}
                              className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-500 transition shadow-sm font-medium text-sm"
                            >
                              <Package className="w-5 h-5" />
                              Materials
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {/* Right side buttons */}
                    <div className="flex items-center gap-3">
                      {Number(activeJob?.status) !== 3 &&
                        activeJob.jobAssignStatusName === "Assigned" &&
                        activeJob?.isLocked === null &&
                        activeJob?.quotationCount !== 3 && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsOpen(true);
                              setSelectedJob(activeJob);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-sm font-medium text-sm"
                          >
                            <XCircle className="w-5 h-5" />
                            Reject
                          </button>
                        )}

                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm font-medium text-gray-700 dark:text-gray-200"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="flex justify-end gap-3 pt-4 px-4 py-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSubmit}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md"
                >
                  {modalType === "add" ? "Add Client" : "Update Client"}
                </button>
              </div>
            )}
            {isOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3 sm:p-4">
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Reject Job
                  </h2>
                  <p className="text-sm text-gray-500 mt-1 dark:text-white">
                    Please provide a comment for rejection.
                  </p>

                  {/* Comment box */}
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Enter your comment..."
                    className="w-full mt-4 p-3 border border-gray-300 dark:bg-gray-800 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none text-sm"
                    rows={4}
                  />

                  {/* Action buttons */}
                  <div className="mt-4 flex justify-end gap-3">
                    <button
                      onClick={() => setIsOpen(false)}
                      disabled={loadingModel}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 dark:hover:bg-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleJobReject}
                      disabled={!comment.trim() || loadingModel}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                      {loadingModel ? "Rejecting..." : "Confirm Reject"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {openModal && selectedRow !== null && modalConfig && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-5 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              {modalConfig.icon}
              {modalConfig.title}
            </h2>
            <p className="mt-4 text-gray-600">{modalConfig.message}</p>

            {/* ✅ Show input for approve/reject */}
            {(actionType === "approve" || actionType === "reject") && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white">
                  {actionType === "approve"
                    ? "Approval Comment"
                    : "Rejection Reason"}
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    actionType === "approve"
                      ? "Enter approval note..."
                      : "Enter reason for rejection..."
                  }
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  rows={3}
                />
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setOpenModal(false);
                  setComment("");
                }}
                disabled={loadingModel}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={
                  () =>
                    selectedRow &&
                    actionType &&
                    handleAction(selectedRow, actionType, comment) // ✅ pass comment
                }
                disabled={loadingModel}
                className={`px-4 py-2 rounded-lg text-white transition disabled:opacity-50 ${modalConfig.btnColor}`}
              >
                {loadingModel
                  ? `${modalConfig.btnText}...`
                  : modalConfig.btnText}
              </button>
            </div>
          </div>
        </div>
      )}

      {openModalAssign && selectedRow !== null && assing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-5 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto">
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-white">
                Select Vendors
              </label>

              {/* Multi Select */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Vendors
                </label>
                <div className="max-h-40 overflow-y-auto border rounded-lg p-3 space-y-2">
                  {vendor?.map((v) => (
                    <label
                      key={v.id}
                      className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        value={v.id}
                        checked={selectedVendor.includes(v.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendor([...selectedVendor, v.id]); // add vendor
                          } else {
                            setSelectedVendor(
                              selectedVendor.filter((id) => id !== v.id), // remove vendor
                            );
                          }
                        }}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                      />
                      {v.name}{" "}
                      <span className="text-gray-500">
                        ({v.businessAddress})
                      </span>
                    </label>
                  ))}
                </div>

                {/* Preview selected vendors */}
                {selectedVendor.length > 0 && (
                  <div className="mt-3 text-sm text-gray-700">
                    <span className="font-medium block mb-1">
                      Selected Vendors:
                    </span>
                    <ul className="list-disc list-inside space-y-1">
                      {vendor
                        ?.filter((v) => selectedVendor.includes(v.id))
                        .map((v) => (
                          <li key={v.id}>
                            {v.name}{" "}
                            <span className="text-gray-500">
                              ({v.businessAddress})
                            </span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Selected Vendors Preview */}
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setOpenModalAssign(false)}
                disabled={loadingModel}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={
                  () => selectedRow && handleAction(selectedRow) // ✅ pass array
                }
                disabled={loadingModel || selectedVendor?.length === 0}
                className="px-4 py-2 rounded-lg text-white transition disabled:opacity-50 bg-blue-500"
              >
                {loadingModel ? `Assigning...` : "Assign Vendors"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showModalAccept && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                Accept Job
              </h2>
              <button
                onClick={() => setShowModalAccept(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Are you sure you want to{" "}
              <span className="font-semibold text-blue-600">
                accept this job
              </span>
              ? Please provide a comment or message (optional) before
              confirming.
            </p>
            {/* Comment Input */}
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Enter your message about accepting this job..."
              className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 dark:text-white dark:bg-gray-700 "
              rows={4}
            />

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModalAccept(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleJobAccept}
                disabled={loadingAccept}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loadingAccept ? "Accepting..." : "Accept Job"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Materials Modal */}
      {isMaterialsOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-8 animate-fadeIn">
            {/* Header */}
            <div className="flex justify-between items-center border-b pb-4 mb-4">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <Package className="w-6 h-6 text-amber-600" />
                Select Materials
              </h2>
              <button
                onClick={() => setIsMaterialsOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
              </button>
            </div>

            {/* Material List or Loader */}
            {loadingMaterial ? (
              <div className="flex justify-center items-center h-48">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
              </div>
            ) : materialsData?.length > 0 ? (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {materialsData.map((mat) => (
                  <label
                    key={mat.materialId}
                    className="flex items-center gap-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMaterials.includes(mat.id)}
                      onChange={() => toggleMaterial(mat.id)}
                      className="h-5 w-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                    />

                    <span className="text-gray-800 dark:text-gray-200 font-medium">
                      {mat.name}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="flex flex-col justify-center items-center h-48 text-gray-500 dark:text-gray-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 mb-2 opacity-60"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 13h6m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h10a2 2 0 012 2v14a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="text-sm">No materials found</p>
              </div>
            )}

            {/* Submit Selection */}
            {materialsData?.length ? (
              <div className="mt-6">
                <button
                  onClick={handleMaterialAdded}
                  disabled={loadingAdd}
                  className={`w-full px-5 py-3 rounded-lg text-white font-semibold text-base transition shadow ${loadingAdd
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-500"
                    }`}
                >
                  {loadingAdd ? "Submitting..." : "Submit Selected Materials"}
                </button>
              </div>
            ) : (
              ""
            )}

            {/* Divider with OR */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white dark:bg-gray-900 px-4 text-gray-500 dark:text-gray-400 font-medium">
                  OR
                </span>
              </div>
            </div>

            {/* Upload & Download Section */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Download Card */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center hover:shadow-md transition">
                <div className="flex flex-col items-center gap-3">
                  <Download className="w-8 h-8 text-gray-700 dark:text-gray-300" />
                  <p className="text-gray-700 dark:text-gray-200 text-sm font-medium">
                    Need a sample?
                  </p>
                  <button
                    onClick={handleDownload}
                    className="mt-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    Download Sample
                  </button>
                </div>
              </div>
              {/* Upload Card */}
              <div className="border border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-blue-500 transition">
                <label className="flex flex-col items-center gap-3 cursor-pointer">
                  <Upload className="w-8 h-8 text-blue-600" />
                  <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">
                    Upload a File
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                  {file && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Selected: {file.name}
                    </p>
                  )}
                </label>

                {/* Submit Uploaded File */}
                <button
                  onClick={handleSubmitMaterial}
                  disabled={loadingUpload || !file}
                  className={`mt-4 w-full px-4 py-2 rounded-md text-white font-medium transition ${loadingUpload || !file
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-500"
                    }`}
                >
                  {loadingUpload ? "Uploading..." : "Submit File"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Document Preview Modal */}
      {openDoc && currentDoc && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col animate-fadeIn border border-gray-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📄</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Document Preview</h3>
                  <span className="text-sm text-gray-500">{currentDoc?.docType || currentDoc?.fileName}</span>
                </div>
              </div>
              <button
                onClick={() => setOpenDoc(false)}
                className="text-gray-500 hover:bg-gray-100 rounded-full p-2 transition-colors"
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
                onClick={() => void openOrDownloadDocument(currentDoc?.uri, currentDoc?.fileName)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm"
              >
                Open in New Tab
              </button>
              <button
                onClick={() => setOpenDoc(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOQ Extraction Modal */}
      <BOQExtractionModal
        isOpen={viewBOQModal}
        onClose={() => setViewBOQModal(false)}
        data={viewBOQData}
        isLoading={loadingViewBOQ}
        onDownload={() => {
          if (selectedViewBoqDoc) {
            handleDownloadBoq(selectedViewBoqDoc);
          }
        }}
      />
    </div>
  );
};

export default ClientManagement;
