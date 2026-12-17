import React, { useEffect, useState } from "react";
import {
  Search,
  Eye,
  Trash2,
  Mail,
  MapPin,
  Download,
  Users,
  Briefcase,
  CheckCircle,
  XCircle,
  Handshake,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
  LucideBriefcase,
  ClipboardList,
} from "lucide-react";
import boqicon from "../../../public/boqicon.png";
import { apiService, BASE_URL } from "../../services/api";
import { triggerDownload, openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import ViewLocationModal from "../Model/MapViewLocationModel";
import ModuleStatsTabs from "../../pages/ModulePage";
import { useAuth } from "../../contexts/AuthContext";
import { BOQExtractionModal } from "../common/BOQExtractionModal";
import TableSkeleton from "../../services/TableSkeleton";

const ClientManagement = () => {
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter] = useState("all");
  const [statusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "update" | "view">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [openDoc, setOpenDoc] = useState(false);
  const [currentDoc] = useState<any>(null);
  const [extractData, setExtractData] = useState<any>(null);
  const [openBOQModal, setOpenBOQModal] = useState<boolean>(false);
  const [loadingExtractBoq, setLoadingExtractBoq] = useState<boolean>(false);
  const [selectedBoqDoc, setSelectedBoqDoc] = useState<any>(null);
  const [users, setUsers] = useState<any>({ items: [] });
  const [, setCategory] = useState<any[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<any>([]);
  const [, setUserRole] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [loadingModel, setLoadingModel] = useState(false);
  const [, setStatus] = useState<any[]>([]);
  const [, setSkills] = useState<any[]>([]);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [checkAvaibility, setCheckAvaibility] = useState(false);
  const [actionType, setActionType] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [openModal, setOpenModal] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [assignVendors, setAssignVendors] = useState<any[]>([]);
  const [range, setRange] = useState(20);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loadingVendor, setLoadingVendor] = useState(false);
  const [assingLoding, setAssignLoading] = useState(true);
  const [formData, setFormData] = useState<any>({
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
  const [expandedJob, setExpandedJob] = useState<any>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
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

  const toggleExpand = (id: any) => {
    const next = expandedJob === id ? null : id;
    setExpandedJob(next);
    if (next && !jobAssignedVendorsMap[next]) {
      fetchAssignedVendorsForJob(next);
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
    GetUserList({
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: column,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
    });
  };

  const getModalConfig = () => {
    switch (actionType) {
      case "approve":
        return {
          title: "Accept Job",
          icon: <CheckCircle className="text-green-600 w-6 h-6" />,
          message:
            "Are you sure you want to Accept this job? Once approved, the job will be marked as Active.",
          btnText: "Submit",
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

  const _handleAddUser = () => {
    setModalType("add");
    setSelectedUser(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      userRoleId: 0,
      vendorId: 0,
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
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleViewJob = async (user: any) => {
    setModalType("update");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getClientJobById(
        user?.clientId ? user?.clientId : user?.id,
      );
      const data = response?.data ?? user;

      setSelectedUser(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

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

  const handleClinetAssingVendorList = async (jobId: any) => {
    setAssignLoading(true);
    setShowAssignModal(true);
    try {
      // fetch latest user details
      const response = await apiService.getClinetAssignVendor(jobId);
      const data = response?.data;

      setAssignVendors(data);
      setAssignLoading(false);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      setAssignLoading(false);
    }
  };

  const handleCheckNearByVendor = async (rangeValue?: number) => {
    try {
      setLoadingVendor(true);
      const filter = {
        CategoryId: selectedRow?.categoryId,
        Latitude: selectedRow?.latitude, // replace with selectedRow.latitude
        Longitude: selectedRow?.longitude, // replace with selectedRow.longitude
        ServiceRange: rangeValue ?? range,
      };

      const response = await apiService.getNearByVendor(filter);
      setVendors(Array.isArray(response?.data) ? response.data : []);
      console.log("✅ Nearby vendors:", response);
    } catch (error) {
      console.error("❌ Error fetching vendors:", error);
    } finally {
      setLoadingVendor(false);
    }
  };

  useEffect(() => {
    if (selectedRow && openModal && actionType === "approve") {
      handleCheckNearByVendor();
    }
  }, [selectedRow, openModal, actionType]);

  const _handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); // start loader

    try {
      if (selectedUser?.id) {
        await apiService.updateUser(
          selectedUser?.id,
          formData,
        );
      } else {
        await apiService.createUser(formData);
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
      if (VendorId) filters.VendorId = VendorId;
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
    } catch (error: any) {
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
    } catch (error: any) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const _GetUserRoleList = async () => {
    try {
      const response = await apiService.getUserRoles();
      console.log("User ROle List:", response);
      setUserRole(response);
      return response;
    } catch (error: any) {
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
    } catch (error: any) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  console.log("selectedVendor", selectedVendor);

  const handleAction = async (
    id: any,
    type: "approve" | "reject" | "delete",
    options?: any,
  ) => {
    try {
      setLoadingModel(true);

      const jobId = id?.id || id;
      const finalComment = options?.comment ?? comment;
      const finalRange = options?.range ?? range;

      let response;
      if (type === "approve") {
        const payload = {
          jobId: jobId,
          comments: finalComment,
          serviceRange: finalRange,
        };
        response = await apiService.getJobApproveById(jobId, payload);
      } else if (type === "reject") {
        const payload = {
          jobId: jobId,
          comments: finalComment,
        };
        response = await apiService.getJobRejectById(jobId, payload);
      } else if (type === "delete") {
        response = await apiService.deleteClientJob(jobId);
      } else {
        const payload = {
          jobId: jobId,
          vendorIds: selectedVendor,
          serviceRange: finalRange,
        };
        response = await apiService.JobAssignToVendor(payload);
      }

      if (response?.statusCode === 200) {
        handleViewJob(response?.data);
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
        setSelectedVendor([]);
        setComment("");
        type === "delete" ? GetUserList() : "";
      } else {
        showError("Something went wrong, please try again");
      }
    } catch (error: any) {
      // showError(error?.response?.data?.message || `Failed to ${type} job`);
    } finally {
      setLoadingModel(false);
    }
  };

  const _handleDeleteUser = async (userId: number) => {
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
    // GetVendorList();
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

  void _handleAddUser;
  void _handleSubmit;
  void _GetUserRoleList;
  void _handleDeleteUser;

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
              <p className="text-sm font-medium text-gray-600">Active Clients</p>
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
        <TableSkeleton rows={7} cols={7} />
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
            </div>
          </div>

          {/* Clients Mobile Cards & Desktop Table */}
          <div className="table-container">
            {users?.items?.length > 0 ? (
              <>
                <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
                  {users?.items?.map((userData: any) => (
                    <div key={userData.id} className="p-4 space-y-3 bg-white dark:bg-gray-800">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold shrink-0">
                            {userData?.firstName?.charAt(0) || ""}
                            {userData?.lastName?.charAt(0) || ""}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {userData.firstName} {userData.lastName}
                            </div>
                            <div className="text-xs text-gray-500 truncate flex items-center gap-1">
                              <Mail className="w-3 h-3 shrink-0" />
                              <span className="truncate">{userData.email}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleViewUser(userData)}
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                            title="View Client"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {!user?.SuperAdminMode && (
                            <>
                              <button
                                onClick={() => handleViewJob(userData)}
                                className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                                title="Job Details"
                              >
                                <ClipboardList className="w-4 h-4" />
                              </button>
                              {userData.jobs?.[0]?.statusName === "Rejected" && (
                                <button
                                  onClick={() => {
                                    setSelectedRow(userData?.jobs[0]?.id);
                                    setActionType("delete");
                                    setOpenModal(true);
                                  }}
                                  className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                              {userData.jobs?.[0]?.statusName === "Accepted" && (
                                <button
                                  onClick={() => {
                                    setSelectedRow(userData?.jobs[0]?.id);
                                    setActionType("approve");
                                    setOpenModal(true);
                                  }}
                                  className="p-1.5 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
                                  title="Assign"
                                >
                                  <Handshake className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                        <span className="truncate max-w-[60%]">{userData.location || "N/A"}</span>
                        <span className="text-gray-500">{userData.phone || ""}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                        <div className="rounded-lg bg-blue-50 dark:bg-blue-900/30 py-1.5 px-2">
                          <span className="text-gray-500 block text-[10px]">Total</span>
                          <span className="font-semibold text-blue-700 dark:text-blue-300">{userData.totalJobs ?? 0}</span>
                        </div>
                        <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/30 py-1.5 px-2">
                          <span className="text-gray-500 block text-[10px]">Ongoing</span>
                          <span className="font-semibold text-yellow-700 dark:text-yellow-300">{userData.ongoingJobs ?? 0}</span>
                        </div>
                        <div className="rounded-lg bg-green-50 dark:bg-green-900/30 py-1.5 px-2">
                          <span className="text-gray-500 block text-[10px]">Done</span>
                          <span className="font-semibold text-green-700 dark:text-green-300">{userData.completedJobs ?? 0}</span>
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
                    users?.items?.map((userData: any) => (
                      <tr
                        key={userData.id}
                        className="hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                              {userData?.firstName?.charAt(0) || ""}
                              {userData?.lastName?.charAt(0) || ""}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {userData.firstName} {userData.lastName}
                              </div>
                              <div className="text-sm text-gray-500 flex items-center truncate max-w-xs">
                                <Mail className="w-3 h-3 mr-1" />
                                {userData.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-900 max-w-[200px]">
                          <div className="truncate" title={userData.location}>
                            {userData.location}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                            <span className="text-sm font-medium text-gray-800 dark:text-white">
                              {userData.totalJobs}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full"></span>
                            <span className="text-sm font-medium text-gray-800 dark:text-white">
                              {userData.ongoingJobs}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                            <span className="text-sm font-medium text-gray-800 dark:text-white">
                              {userData.completedJobs}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {userData.phone}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleViewUser(userData)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {!user?.SuperAdminMode ? <>
                              <div className="relative group inline-flex items-center">
                                <button
                                  onClick={() => handleViewJob(userData)}
                                  className="text-blue-600 hover:text-blue-900 p-0.5 rounded hover:bg-blue-50 transition"
                                  title="Job Details"
                                >
                                  <ClipboardList className="w-4 h-4" />
                                </button>
                                <span className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-0.5 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap pointer-events-none z-30">
                                  Job Details
                                </span>
                              </div>


                              {userData.jobs[0]?.statusName === "Rejected" && (
                                <button
                                  onClick={() => {
                                    setSelectedRow(userData?.jobs[0]?.id);
                                    setActionType("delete");
                                    setOpenModal(true);
                                  }}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                              {userData.jobs?.[0]?.statusName === "Accepted" && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "Clicked approve for:",
                                      userData?.jobs?.[0]?.id,
                                    );
                                    setSelectedRow(userData?.jobs?.[0]?.id);
                                    setActionType("approve");
                                    setOpenModal(true);
                                  }}
                                  className="text-yellow-600 hover:text-yellow-900"
                                  title="Assign"
                                >
                                  <Handshake className="w-4 h-4" />
                                </button>
                              )}
                            </> : ""}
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
                <p className="text-sm">No Client found </p>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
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

      {/* User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col">
            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "add"
                  ? "Add New Client"
                  : modalType === "update"
                    ? "Job Detail"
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
                    {modalType === "add"
                      ? "Add New Client"
                      : modalType === "update"
                        ? "Loading Job Detail"
                        : " Loading Client Details"}
                  </p>
                </div>
              )}

              {modalType === "view" ? (
                <div className="space-y-6">
                  {selectedUser?.jobs?.length > 0 &&
                    selectedUser.jobs.map((job: any) => (
                      <div
                        key={job.id}
                        className="bg-white shadow-md rounded-xl p-4 border relative"
                      >
                        {/* --- Top Section (Summary + View Details Button on Right) --- */}
                        <div className="flex justify-between items-start w-full">
                          {/* LEFT SECTION (Job Summary Grid) */}
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                            {/* Job Number */}
                            <div>
                              <p className="text-xs text-gray-500">
                                Job Number
                              </p>
                              <p className="font-semibold">{job.jobNumber}</p>
                            </div>

                            {/* Title */}
                            <div>
                              <p className="text-xs text-gray-500">Title</p>
                              <p className="text-sm">{job.title}</p>
                            </div>

                            {/* Client */}
                            <div>
                              <p className="text-xs text-gray-500">Client</p>
                              <p className="text-sm">{job.clientName}</p>
                            </div>

                            {/* Status */}
                            <div>
                              <p className="text-xs text-gray-500">Status</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${job.statusName === "Pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : job.statusName === "Completed"
                                    ? "bg-green-100 text-green-800"
                                    : job.statusName === "Assigned"
                                      ? "bg-blue-100 text-blue-800"
                                      : job.statusName === "Cancelled" ||
                                        job.statusName === "Rejected"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-gray-100 text-gray-800"
                                  }`}
                              >
                                {job.statusName}
                              </span>
                            </div>

                            {/* Assign Vendor Button */}
                            <div className="flex flex-col justify-center">
                              <p className="text-xs text-gray-500 mb-1">
                                Assign Vendor
                              </p>
                              <div className="flex items-center">
                                <button
                                  type="button"
                                  className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 transition"
                                  title="Assign Vendor"
                                  onClick={() =>
                                    handleClinetAssingVendorList(job?.id)
                                  }
                                >
                                  <Users className="w-4 h-4 text-gray-700" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* RIGHT SECTION – FIXED VIEW DETAILS BUTTON */}
                          <div
                            onClick={() => toggleExpand(job.id)}
                            className="flex items-center text-blue-600 cursor-pointer text-sm ml-4 mt-1"
                          >
                            {expandedJob === job.id ? (
                              <span className="flex items-center gap-1">
                                Hide Details <ChevronUp size={16} />
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                View Details <ChevronDown size={16} />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* --- Assign Vendor Modal --- */}
                        {showAssignModal && (
                          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-6 relative animate-fadeIn">
                              {/* Header */}
                              <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
                                <h2 className="text-xl dark:text-white font-semibold text-gray-800 flex items-center gap-2">
                                  <Users className="w-5 h-5 text-blue-600" />
                                  Assigned Vendors
                                </h2>
                                <button
                                  onClick={() => setShowAssignModal(false)}
                                  className="text-gray-500 hover:text-gray-700 transition"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Description */}
                              <p className="text-sm text-gray-600 mb-4">
                                Review vendors assigned to this job. Each card
                                shows vendor details and current status.
                              </p>

                              {/* Vendor List */}
                              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500 transition-all duration-200">
                                {assingLoding ? (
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
                                ) : assignVendors &&
                                  assignVendors.length > 0 ? (
                                  assignVendors.map((vendor: any) => (
                                    <div
                                      key={vendor.id}
                                      className="flex items-center justify-between p-4 border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 hover:bg-white"
                                    >
                                      {/* Left Section */}
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                          {vendor?.vendorName
                                            ?.charAt(0)
                                            ?.toUpperCase() || ""}
                                        </div>
                                        <div>
                                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                            {vendor.vendorName}
                                          </h3>
                                          <p className="text-xs text-gray-500">
                                            {vendor.vendorEmail}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Right Section */}
                                      <div className="flex items-center gap-3">
                                        <span
                                          className={`px-3 py-1 rounded-full text-xs font-medium ${vendor.status === "Accepted"
                                            ? "bg-green-100 text-green-700"
                                            : vendor.status === "Assigned"
                                              ? "bg-blue-100 text-blue-700"
                                              : vendor.status === "Cancelled"
                                                ? "bg-red-100 text-red-700"
                                                : vendor.status ===
                                                  "Completed"
                                                  ? "bg-emerald-100 text-emerald-700"
                                                  : vendor.status ===
                                                    "InProgress"
                                                    ? "bg-indigo-100 text-indigo-700"
                                                    : vendor.status ===
                                                      "Locked"
                                                      ? "bg-gray-300 text-gray-700"
                                                      : vendor.status ===
                                                        "OnHold"
                                                        ? "bg-yellow-100 text-yellow-700"
                                                        : vendor.status ===
                                                          "Pending"
                                                          ? "bg-orange-100 text-orange-700"
                                                          : vendor.status ===
                                                            "Rejected"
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
                                  <div className="text-center text-gray-500 text-sm py-8">
                                    No vendors assigned yet.
                                  </div>
                                )}
                              </div>

                              {/* Footer */}
                            </div>
                          </div>
                        )}

                        {/* --- Expanded Section (Details) --- */}
                        {expandedJob === job.id && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                            <div>
                              <p className="text-xs text-gray-500">Category</p>
                              <p>{job.categoryName || "N/A"}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Priority</p>
                              <p>{job.priorityName}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Client Email
                              </p>
                              <p>{job.clientEmail}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">
                                Client Phone
                              </p>
                              <p>{job.clientPhone}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">
                                Client Location
                              </p>
                              <p>{job.clientLocation}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Estimated Hours
                              </p>
                              <p>{job.estimatedHours || "N/A"}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500 font-medium">
                                BOQ Document
                              </p>
                              {(() => {
                                const boq = getBoqDocument(job);
                                return boq ? (
                                  <div className="flex items-center gap-2 mt-1">
                                    <button
                                      type="button"
                                      onClick={() => handleViewBoqDocument(boq)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-sm transition"
                                      title="View BOQ Document"
                                    >
                                      <img
                                        src={boqicon}
                                        alt="BOQ"
                                        className="w-3.5 h-3.5 object-contain"
                                      />
                                      <span>View BOQ</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadOrOpenBoq(boq)}
                                      className="p-1 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded"
                                      title="Open in new tab"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-xs text-gray-400 italic mt-1 block">
                                    Not available
                                  </span>
                                );
                              })()}
                            </div>

                            <div className="md:col-span-3">
                              <p className="text-xs text-gray-500">
                                Job Location
                              </p>
                              <div className="flex items-center mt-1">
                                <MapPin
                                  onClick={() => {
                                    setIsViewOpen(true);
                                    setSelectedLocation({
                                      latitude: Number(job.latitude),
                                      longitude: Number(job.longitude),
                                      serviceRadius: Number(job.serviceRange),
                                    });
                                  }}
                                  className="w-4 h-4 mr-1 text-blue-500 cursor-pointer"
                                />
                                <p>{job.location}</p>
                              </div>
                            </div>

                            <div className="md:col-span-3">
                              <p className="text-xs text-gray-500">
                                Description
                              </p>
                              <p>{job.description}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {selectedUser?.length > 0 &&
                    selectedUser.map((job: any) => (
                      <div
                        key={job.id}
                        className="bg-white shadow-md rounded-xl p-4 border relative"
                      >
                        {/* --- Top Section (Summary) --- */}
                        <div className="flex justify-between items-start">
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                            {/* Job Number */}
                            <div>
                              <p className="text-xs text-gray-500">
                                Job Number
                              </p>
                              <p className="font-semibold">{job.jobNumber}</p>
                            </div>

                            {/* Title */}
                            <div>
                              <p className="text-xs text-gray-500">Title</p>
                              <p className="text-sm">{job.title}</p>
                            </div>

                            {/* Client */}
                            <div>
                              <p className="text-xs text-gray-500">Client</p>
                              <p className="text-sm">{job.clientName}</p>
                            </div>

                            {/* Status */}
                            <div>
                              <p className="text-xs text-gray-500">Status</p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium 
                  ${job.statusName === "Pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : job.statusName === "Completed"
                                      ? "bg-green-100 text-green-800"
                                      : job.statusName === "Assigned"
                                        ? "bg-blue-100 text-blue-800"
                                        : job.statusName === "Cancelled" ||
                                          job.statusName === "Rejected"
                                          ? "bg-red-100 text-red-800"
                                          : "bg-gray-100 text-gray-800"
                                  }`}
                              >
                                {job.statusName}
                              </span>
                            </div>

                            {/* Assign Vendor */}
                            <div className="flex flex-col justify-center">
                              <p className="text-xs text-gray-500 mb-1">
                                Assign Vendor
                              </p>
                              <button
                                type="button"
                                className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 transition"
                                title="Assign Vendor"
                                onClick={() =>
                                  handleClinetAssingVendorList(job.id)
                                }
                              >
                                <Users className="w-4 h-4 text-gray-700" />
                              </button>
                            </div>

                            {/* Assign Vendors Modal */}
                            {/* {showAssignModal && (
                              <AssignVendorModal
                                onClose={() => setShowAssignModal(false)}
                                assingLoding={assingLoding}
                                assignVendors={assignVendors}
                              />
                            )} */}
                          </div>

                          {/* Accept / Reject Buttons */}
                          {job.statusName === "Pending" && (
                            <div className="flex gap-3">
                              <button
                                onClick={() => {
                                  setSelectedRow(job);
                                  setActionType("approve");
                                  setOpenModal(true);
                                }}
                                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm"
                              >
                                Accept
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedRow(job.id);
                                  setActionType("reject");
                                  setOpenModal(true);
                                }}
                                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Expand/Collapse */}
                        <div
                          onClick={() => toggleExpand(job.id)}
                          className="flex items-center justify-end mt-2 text-blue-600 cursor-pointer text-sm"
                        >
                          {expandedJob === job.id ? (
                            <span className="flex items-center gap-1">
                              Hide Details <ChevronUp size={16} />
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              View Details <ChevronDown size={16} />
                            </span>
                          )}
                        </div>
                        {showAssignModal && (
                          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-6 relative animate-fadeIn">
                              {/* Header */}
                              <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
                                <h2 className="text-xl dark:text-white font-semibold text-gray-800 flex items-center gap-2">
                                  <Users className="w-5 h-5 text-blue-600" />
                                  Assigned Vendors
                                </h2>
                                <button
                                  onClick={() => setShowAssignModal(false)}
                                  className="text-gray-500 hover:text-gray-700 transition"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Description */}
                              <p className="text-sm text-gray-600 mb-4">
                                Review vendors assigned to this job. Each card
                                shows vendor details and current status.
                              </p>

                              {/* Vendor List */}
                              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500 transition-all duration-200">
                                {assingLoding ? (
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
                                ) : assignVendors &&
                                  assignVendors.length > 0 ? (
                                  assignVendors.map((vendor: any) => (
                                    <div
                                      key={vendor.id}
                                      className="flex items-center justify-between p-4 border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 hover:bg-white"
                                    >
                                      {/* Left Section */}
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                          {vendor?.vendorName
                                            ?.charAt(0)
                                            ?.toUpperCase() || ""}
                                        </div>
                                        <div>
                                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                            {vendor.vendorName}
                                          </h3>
                                          <p className="text-xs text-gray-500">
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
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleDownloadBoq({
                                                  filePath: vendor.boqAttachment,
                                                  fileName: typeof vendor.boqAttachment === "string" ? vendor.boqAttachment.split("/").pop() : "BOQ Document",
                                                })
                                              }
                                              className="p-1 text-emerald-600 hover:text-white hover:bg-emerald-600 rounded transition"
                                              title="Download BOQ Document"
                                            >
                                              <Download className="w-3.5 h-3.5" />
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
                                                : vendor.status ===
                                                  "Completed"
                                                  ? "bg-emerald-100 text-emerald-700"
                                                  : vendor.status ===
                                                    "InProgress"
                                                    ? "bg-indigo-100 text-indigo-700"
                                                    : vendor.status ===
                                                      "Locked"
                                                      ? "bg-gray-300 text-gray-700"
                                                      : vendor.status ===
                                                        "OnHold"
                                                        ? "bg-yellow-100 text-yellow-700"
                                                        : vendor.status ===
                                                          "Pending"
                                                          ? "bg-orange-100 text-orange-700"
                                                          : vendor.status ===
                                                            "Rejected"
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
                                  <div className="text-center text-gray-500 text-sm py-8">
                                    No vendors assigned yet.
                                  </div>
                                )}
                              </div>

                              {/* Footer */}
                            </div>
                          </div>
                        )}
                        {/* --- Expanded Section --- */}
                        {expandedJob === job.id && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                            <div>
                              <p className="text-xs text-gray-500">Category</p>
                              <p>{job.categoryName || "N/A"}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">Priority</p>
                              <p>{job.priorityName || "N/A"}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Client Email
                              </p>
                              <p>{job.clientEmail}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Client Phone
                              </p>
                              <p>{job.clientPhone}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Client Location
                              </p>
                              <p>{job.clientLocation}</p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Estimated Hours
                              </p>
                              <p>{job.estimatedHours || "N/A"}</p>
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
                              <p className="text-xs text-gray-500">
                                Job Location
                              </p>
                              <div className="flex items-center mt-1">
                                <MapPin
                                  onClick={() => {
                                    setIsViewOpen(true);
                                    setSelectedLocation({
                                      latitude: Number(job.latitude),
                                      longitude: Number(job.longitude),
                                      serviceRadius: Number(job.serviceRange),
                                    });
                                  }}
                                  className="w-4 h-4 mr-1 text-blue-500 cursor-pointer"
                                />
                                <p>{job.location}</p>
                              </div>
                            </div>

                            <div className="md:col-span-3">
                              <p className="text-xs text-gray-500">
                                Description
                              </p>
                              <p>{job.description}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* ===== Footer (Fixed) ===== */}
          </div>
        </div>
      )}
      {openModal && selectedRow !== null && modalConfig && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2 dark:text-white">
                {modalConfig.icon}
                {modalConfig.title}
              </h2>
            </div>

            {/* Scrollable Body */}
            <div className="px-6 py-4 overflow-y-auto flex-1">
              <p className="text-gray-600">{modalConfig.message}</p>

              {/* ✅ Input for approve/reject */}
              {(actionType === "approve" || actionType === "reject") && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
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
                    className="w-full border border-gray-300 dark:bg-gray-700 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                    rows={3}
                  />
                </div>
              )}

              {/* ✅ Vendor assignment (approve only) */}
              {actionType === "approve" && (
                <div className="mt-4">
                  {vendors && vendors?.length > 0 && (
                    <>
                      <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-3">
                        <div className="flex items-start gap-2 text-gray-700">
                          <CheckCircle className="h-5 w-5 text-gray-500 mt-0.5" />
                          <div className="flex-1 text-sm">
                            <p>
                              There are{" "}
                              <span className="font-medium">
                                {vendors?.length}
                              </span>{" "}
                              vendors within the service range{" "}
                              <span className="font-medium">{range} km</span>.
                              Once you accept, the job will be notified to these
                              vendors for quotation.
                            </p>
                            <button
                              onClick={() => setShowVendorModal(true)}
                              className="mt-2 inline-block text-sm text-blue-600 hover:underline"
                            >
                              View Vendor List
                            </button>
                            <br />
                            <button
                              onClick={() => setCheckAvaibility(true)}
                              className="mt-2 inline-block text-sm text-blue-600 hover:underline"
                            >
                              To change service range click here.
                            </button>
                          </div>
                        </div>
                      </div>

                      {checkAvaibility && (
                        <>
                          <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                            Service Range (km)
                          </label>

                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={range}
                            onChange={(e) => setRange(Number(e.target.value))}
                            className="w-full accent-blue-600"
                          />

                          <p className="text-sm text-gray-600 mt-1">
                            Selected Range:{" "}
                            <span className="font-semibold">{range} km</span>
                          </p>

                          <button
                            onClick={() => handleCheckNearByVendor(range)}
                            disabled={loadingVendor}
                            className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition disabled:opacity-50"
                          >
                            {loadingVendor
                              ? "Checking..."
                              : "Check Availability"}
                          </button>
                        </>
                      )}
                    </>
                  )}

                  {/* ❌ No Vendors Found */}
                  {vendors && vendors.length === 0 && (
                    <>
                      <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-3">
                        <div className="flex items-start gap-2 text-gray-700">
                          <XCircle className="h-5 w-5 text-gray-500 mt-0.5" />
                          <div className="flex-1 text-sm">
                            <p>
                              There are no vendors within the service range{" "}
                              <span className="font-medium">{range} km</span>.
                              You can check by increasing the service range.
                            </p>
                          </div>
                        </div>
                      </div>

                      <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                        Service Range (km)
                      </label>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={range}
                        onChange={(e) => setRange(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />

                      <p className="text-sm text-gray-600 mt-1">
                        Selected Range:{" "}
                        <span className="font-semibold">{range} km</span>
                      </p>

                      <button
                        onClick={() => handleCheckNearByVendor(range)}
                        disabled={loadingVendor}
                        className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 transition disabled:opacity-50"
                      >
                        {loadingVendor ? "Checking..." : "Check Availability"}
                      </button>
                    </>
                  )}

                  {/* Vendor List Modal */}
                  {showVendorModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                      <div className="bg-white dark:bg-gray-700 rounded-2xl shadow-lg w-full max-w-lg max-h-[85vh] flex flex-col animate-fadeIn">
                        {/* Header */}
                        <div className="flex justify-between items-center px-6 py-4 dark:bg-gray-700 border-b  flex-shrink-0">
                          <h3 className="text-lg font-semibold text-gray-800 dark:text-white dark:bg-gray-700">
                            Available Vendors
                          </h3>
                          <button
                            onClick={() => setShowVendorModal(false)}
                            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-900 transition text-2xl leading-none"
                          >
                            ✕
                          </button>
                        </div>

                        {/* Scrollable Vendor List */}
                        <div className="p-4 overflow-y-auto flex-1">
                          <ul className="divide-y divide-gray-100 e">
                            {vendors && vendors.map((vendor: any) => (
                              <li
                                key={vendor.id}
                                className="flex items-center justify-between px-2 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition "
                              >
                                {/* Left - Vendor Info */}
                                <div className="flex items-center gap-2 ">
                                  <div className="h-8 w-8  flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-100 dark:text-white text-gray-600 text-sm font-semibold  ">
                                    {vendor?.name?.charAt(0)?.toUpperCase() || ""}
                                  </div>
                                  <div>
                                    <p className="font-medium text-gray-800 dark:text-white">
                                      {vendor.name}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-300">
                                      {vendor?.serviceRange} km from job
                                      location
                                    </p>
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end flex-shrink-0">
                          <button
                            onClick={() => setShowVendorModal(false)}
                            className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition dark:bg-gray-700 dark:hover:bg-gray-800"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t flex justify-end gap-3">
              <button
                onClick={() => {
                  setOpenModal(false);
                  setComment("");
                  setRange(20);
                  setCheckAvaibility(false);
                }}
                disabled={loadingModel}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-800  "
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  selectedRow &&
                  actionType &&
                  handleAction(selectedRow, actionType, { comment, range })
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

      {selectedLocation && (
        <ViewLocationModal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          latitude={Number(selectedLocation.latitude)}
          longitude={Number(selectedLocation.longitude)}
          serviceRadius={Number(selectedLocation.serviceRadius || 20000)}
        />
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
  );
};

export default ClientManagement;
