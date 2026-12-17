import React, { useEffect, useState } from "react";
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
  ChevronDown,
  ChevronUp,
  DollarSign,
  Clock,
  Check,
  FileText,
  Star,
  FileSpreadsheet,
  AlertTriangle,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import { SkillLevel } from "../../services/utils";
import ViewLocationModal from "../Model/MapViewLocationModel";
import boqicon from "../../../public/boqicon.png";
import { useAuth } from "../../contexts/AuthContext";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import { useNavigate } from "react-router-dom";
const QuotationsManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [slectedQuotation, setSelectedQuotation] = useState<any>(null);
  const [quotations, SetQuotations] = useState<any[]>([]);
  const [categories, setCategory] = useState<any[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<any>([]);
  const [userRole, setUserRole] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAllocate, setLaodingAllocate] = useState(false);
  const { user } = useAuth();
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
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [checkAvaibility, setCheckAvaibility] = useState(false);
  const [actionType, setActionType] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [openModal, setOpenModal] = useState(false);
  const [openModalAssign, setOpenModalAssign] = useState(false);
  const [openModalWarning, setOpenModalWarning] = useState(false);
  const [matetialData, setMaterialData] = useState([]);
  const [approveMaterial, setApproveMaterial] = useState(false);
  const [openMaterialListModal, setOpenMaterialListModal] = useState(false);

  const [waringMessage, setwaringMessage] = useState("");
  const navigate = useNavigate();
  const [comment, setComment] = useState("");
  const [selectedRow, setSelectedRow] = useState(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [jobstatus, setJobStatus] = useState([]);
  const [selectedJOb, setSelectedJOb] = useState([]);
  const [range, setRange] = useState(20);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [vendors, setVendors] = useState();
  const [loadingVendor, setLoadingVendor] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [laodingAllocateView, setLaodingAllocateView] = useState(null);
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
  const [expandedJob, setExpandedJob] = useState(null);
  const [formDataCatalog, setFormDataCatalog] = useState({
    code: "",
    name: "",
    description: "",
  });
  const toggleExpand = (id) => {
    setExpandedJob(expandedJob === id ? null : id);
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
    GetQuotationsList({
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: column,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
    });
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

  const handleAddUser = () => {
    setModalType("add");
    setSelectedQuotation(null);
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

  const withRange = slectedQuotation?.map((q, idx) => ({
    ...q,
    range: idx === 0 ? "Low" : idx === 1 ? "Medium" : "High",
    highlight: idx === 0, // best deal (lowest price)
  }));

  const handleQuotationView = async (user: any) => {
    setModalType("view");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getQuotationsDetailById(user?.jobId);
      const data = response?.data ?? user;

      setSelectedQuotation(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    } finally {
      setLoadingModel(false); // ✅ stop loader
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

  const CheckApprovelStatuByVendorId = async (user: any) => {
    setLaodingAllocateView(user.jobAssignmentId);
    try {
      // API call
      const response = await apiService.CheckApprovelStatus(
        user?.vendorId,
        user?.jobId,
      );
      if (response?.data) {
        if (response?.data?.tempMaterials?.length === 0 &&
          response?.data?.materials?.length === 0) {
          await handleAllotVendor(user)

          setwaringMessage(response?.data?.statusMessage);
          setMaterialData(response?.data);

        } else {
          setOpenModalWarning(true);
          setwaringMessage(response?.data?.statusMessage);
          setMaterialData(response?.data);
          setLaodingAllocateView(null);

        }
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // showError("Error loading user details. Please try again.");
    }
  };

  const handleAllotVendor = async (user: any) => {
    setLaodingAllocate(true);

    const data = {
      jobId: user?.jobId,
      vendorId: user?.vendorId,
      status: 1,
      isMaterialApproved: approveMaterial,
      comments: comment,
    };

    try {
      // API call
      const response = await apiService.AllotVendor(data);
      if (response?.statusCode === 200) {
        showSuccess("Vendor allotted successfully!"); // ✅ success message
        handleQuotationView(selectedRow);
        setOpenModalWarning(false);

      } else {
        showError(response?.message || "Failed to allot vendor.");
        setIsModalOpen(false);
        setOpenModalWarning(false);
      }
      GetQuotationsList();
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // showError("Error loading user details. Please try again.");
      setIsModalOpen(false);
    } finally {
      setIsModalOpen(false);
      setLaodingAllocate(false);
      setShowModal(false);
      GetQuotationsList();
      setLaodingAllocateView(null);

    }
  };

  console.log("handleCheckNearByVendor", selectedRow);
  const handleCheckNearByVendor = async () => {
    try {
      setLoadingVendor(true);
      const filter = {
        CategoryId: selectedRow?.categoryId,
        Latitude: selectedRow?.latitude, // replace with selectedRow.latitude
        Longitude: selectedRow?.longitude, // replace with selectedRow.longitude
        ServiceRange: range,
      };

      const response = await apiService.getNearByVendor(filter);
      setVendors(response?.data);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); // start loader

    try {
      if (slectedQuotation?.id) {
        const response = await apiService.updateUser(
          slectedQuotation?.id,
          formData,
        );
      } else {
        const response = await apiService.createUser(formData);
      }

      // ✅ success
      setShowModal(false);
      showSuccess("User created successfully!");
      GetQuotationsList();
    } catch (err: any) {
      console.error("Error creating user:", err);
      showError(err?.response?.data?.message || "Failed to create user");
      // toast.error("Failed to create user");
    } finally {
      setLoading(false); // stop loader
    }
  };

  const GetQuotationsList = async ({
    CategoryId,
    Status,
    VendorId,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    CategoryId?: number | string;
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

      if (CategoryId && CategoryId !== "all") filters.CategoryId = CategoryId;
      if (Status && Status !== "all") filters.Status = Status;
      if (VendorId) filters.VendorId = VendorId;
      if (Search) filters.Search = Search.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getQuotations(filters);

      console.log("User List:", response?.data);
      SetQuotations(response?.data?.items);
      setTotalCount(response?.data?.totalCount || 0);

      setLoading(false);
      return response;
    } catch (error: any) {
      setLoading(false);
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  const isMaterialWarning =
    matetialData?.tempMaterials?.length === 0 &&
    matetialData?.materials?.length > 0;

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


  //   try {
  //     const response = await apiService.getVendors();
  //     console.log("User List:", response?.data);
  //     setVendor(response?.data?.items);
  //     return response;
  //   } catch (error) {
  //     console.error("Error fetching user list:", error.message || error);
  //     return null;
  //   }
  // };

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

  const handleAction = async (
    id: number,
    type: "approve" | "reject" | "delete",
  ) => {
    try {
      setLoadingModel(true);

      let response;
      if (type === "approve") {
        const payload = {
          jobId: id?.id,
          comments: comment,
          serviceRange: range,
        };
        response = await apiService.getJobApproveById(id?.id, payload);
      } else if (type === "reject") {
        const payload = {
          jobId: id?.id,
          comments: comment,
        };
        response = await apiService.getJobRejectById(id, payload);
      } else if (type === "delete") {
        response = await apiService.deleteClientJob(id);
      } else {
        const payload = {
          jobId: id,
          vendorIds: selectedVendor,
          serviceRange: range,
        };
        response = await apiService.JobAssignToVendor(payload);
      }

      if (response?.statusCode === 200) {
        handleQuotationView(response?.data);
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
        type === "delete" ? GetQuotationsList() : "";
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
      // SetQuotations((prev) => prev.filter((u) => u.id !== userId));
      showSuccess("User deleted successfully!");
      GetQuotationsList();
    } catch (err: any) {
      console.error("Error deleting user:", err);
      // toast.error("Failed to delete user");
      showError("Failed to delete user. Please try again.");
    }
  };

  useEffect(() => {
    GetCategroiesList();
    GetSkillList();
    GetUserStatusList();
    GetJobStatusList();
  }, []);

  useEffect(() => {
    GetQuotationsList({
      CategoryId: roleFilter !== "all" ? roleFilter : undefined,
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

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quotation Management
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Create, track, and manage customer quotations with pricing and
            approval workflows.
          </p>
        </div>

      </div>


      <ModuleStatsTabs moduleId={7} />
      {/* Filters and Search */}
      {loading ? (
        // 🔹 Loader State
        <TableSkeleton rows={7} columns={7} />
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
                  <option value="">Select category</option>
                  {categories?.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>

                <button className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors text-sm flex items-center">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Quotations Mobile Cards & Desktop Table */}
          <div className="table-container">
            {quotations?.length > 0 ? (
              <>
                <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
                  {quotations?.map((job) => (
                    <div key={job.jobId} className="p-4 space-y-2.5 bg-white dark:bg-gray-800">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold shrink-0">
                            {job.clientName?.charAt(0) || "C"}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {job.jobName || "Untitled Job"}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                              {job.clientName} • #{job.jobNumber}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            handleQuotationView(job);
                            setSelectedRow(job);
                          }}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 shrink-0"
                          title="View quotations"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-gray-600 dark:text-gray-300">
                          {job.categoryName || "General"} • Quotes: <strong>{job.quotationCount ?? 0}</strong>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              job.priorityName === "High"
                                ? "bg-red-100 text-red-700"
                                : job.priorityName === "Medium"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : job.priorityName === "Low"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {job.priorityName || "N/A"}
                          </span>
                          {getStatusBadge(job.jobStatus)}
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
                      { key: "clientName", label: "Client Name" },
                      { key: "jobNumber", label: "Job Number" },
                      { key: "jobName", label: "Job Name" },
                      { key: "categoryName", label: "Category" },
                      { key: "priorityName", label: "Priority" },
                      { key: "status", label: "Status" },
                      { key: "quotationCount", label: "Quotations" },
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
                  {quotations?.map((job) => (
                    <tr
                      key={job.jobId}
                      className="hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      {/* Client Name */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                            {job.clientName?.charAt(0)}
                          </div>
                          <div className="ml-2">{job.clientName}</div>
                        </div>
                      </td>
                      {/* Job Number */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {job.jobNumber}
                      </td>

                      {/* Job Name */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {job.jobName}
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {job.categoryName}
                      </td>

                      {/* Priority */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium
      ${job.priorityName === "High"
                              ? "bg-red-100 text-red-700"
                              : job.priorityName === "Medium"
                                ? "bg-yellow-100 text-yellow-700"
                                : job.priorityName === "Low"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                            }`}
                        >
                          {job.priorityName || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getStatusBadge(job.jobStatus)}
                      </td>
                      {/* Quotations */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {job.quotationCount}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              handleQuotationView(job);
                              setSelectedRow(job);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {/* Add more action buttons if needed */}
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
                <p className="text-sm">No Quotatio found </p>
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
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl sticky top-0 bg-white dark:bg-gray-900 z-10">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                {modalType === "add"
                  ? "Add New Quotation"
                  : modalType === "edit"
                    ? "Edit Quotation"
                    : "        Compare Quotations"}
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
                    Loading quotation details...
                  </p>
                </div>
              )}

              {modalType === "view" ? (
                <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
                  {withRange?.map((q) => (
                    <div
                      key={q.jobAssignmentId}
                      className={`relative rounded-2xl shadow-lg border p-6 flex flex-col transition hover:scale-[1.03] hover:shadow-xl
        ${q.range === "Low"
                          ? "border-green-500 bg-white dark:bg-gray-800"
                          : q.range === "Medium"
                            ? "border-blue-500 bg-white dark:bg-gray-800"
                            : "border-orange-500 bg-white dark:bg-gray-800"
                        }
        ${q.status === 6 ? "opacity-60 pointer-events-none" : ""}
      `}
                    >
                      {/* Highlight Badge */}
                      {q.range === "Low" &&
                        q.status !== 6 &&
                        q.status !== 5 && (
                          <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                            Best Option
                          </span>
                        )}

                      {/* Approved / Rejected Badge */}
                      {q.status === 5 && (
                        <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-700 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                          Approved
                        </span>
                      )}
                      {q.status === 6 && (
                        <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                          Rejected
                        </span>
                      )}

                      {/* Range Tag */}
                      <span
                        className={`px-4 py-1 text-sm rounded-full self-center mb-3 
          ${q.range === "Low"
                            ? "bg-green-100 text-green-700"
                            : q.range === "Medium"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                      >
                        {q.range} Quotation
                      </span>

                      {/* 🏷️ CR-001: Quote Type & Rate Price Type Badges */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3">
                        {(q.quoteTypeName || q.quoteType) && (
                          <span
                            className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-700 border border-purple-200"
                            title="Quote Type"
                          >
                            {q.quoteTypeName ||
                              (Number(q.quoteType) === 2
                                ? "With Material"
                                : Number(q.quoteType) === 3
                                  ? "Without Material"
                                  : "Manual")}
                          </span>
                        )}
                        {(q.ratePriceTypeName || q.ratePriceType) && (
                          <span
                            className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${q.ratePriceTypeName === "PerHour" || Number(q.ratePriceType) === 2
                                ? "bg-blue-100 text-blue-700 border-blue-200"
                                : "bg-gray-100 text-gray-700 border-gray-200"
                              }`}
                            title="Rate / Price Type"
                          >
                            {q.ratePriceTypeName === "PerHour" || Number(q.ratePriceType) === 2
                              ? "Per Hour"
                              : "Standard"}
                          </span>
                        )}
                      </div>

                      {/* Vendor */}
                      <h3 className="text-lg font-bold text-gray-800 text-center mb-1 dark:text-white">
                        {q.vendorName}
                      </h3>

                      {/* Price */}
                      <div className="text-center mb-6 space-y-1">
                        {/* Label */}
                        <p className="text-gray-500 text-sm">Estimated Cost</p>

                        {/* Main Cost */}
                        <p
                          className={`text-3xl font-extrabold flex items-center justify-center
            ${q.range === "Low"
                              ? "text-green-600"
                              : q.range === "Medium"
                                ? "text-blue-600"
                                : "text-orange-600"
                            }
        `}
                        >
                          {user?.currencySymbol} {q.cost?.toLocaleString()}
                        </p>

                        {/* ⚡ Per Hour Pricing Breakdown */}
                        {(q.ratePriceTypeName === "PerHour" ||
                          Number(q.ratePriceType) === 2 ||
                          Number(q.hourlyRate) > 0) && (
                            <p className="text-xs text-blue-600 font-medium">
                              {user?.currencySymbol}
                              {q.hourlyRate}/hr × {q.estimatedHours} hrs
                            </p>
                          )}

                        {/* Converted Cost */}
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {user?.MainCurrencySymbol !== user?.currencySymbol
                            ? `${user?.MainCurrencySymbol} ${q?.convertedCost?.toLocaleString()}`
                            : ""}
                        </p>
                      </div>

                      {/* Details */}
                      <ul className="space-y-3 text-sm flex-1">
                        <li className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span>{q.estimatedHours} hrs</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-gray-500" />
                          <span>
                            Due:{" "}
                            {new Date(q.dueDate).toLocaleDateString("en-GB")}
                          </span>
                        </li>

                        {/* Image Attachment */}

                        <li className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-700 font-medium whitespace-nowrap flex items-center gap-1">
                            BOQ:
                          </span>

                          {q.boqAttachment ? (
                            <div className="relative group">
                              <button
                                type="button"
                                onClick={() =>
                                  void openOrDownloadDocument(
                                    q.boqAttachment.startsWith("http")
                                      ? q.boqAttachment
                                      : `${BASE_URL}/${q.boqAttachment}`,
                                    q.boqAttachment.split("/").pop()
                                  )
                                }
                                className="flex items-center justify-center w-7 h-7 bg-gray-100 hover:bg-blue-200 rounded-lg shadow-sm transition"
                                title="View BOQ Document"
                              >
                                <img
                                  src={boqicon}
                                  alt="BOQ"
                                  className="w-5 h-5"
                                />
                              </button>

                              {/* Tooltip */}
                              <span className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-500 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                                Bill of Quotation
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 italic">
                              Not available
                            </span>
                          )}
                        </li>

                        <li className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span>
                            Vendor Score: {(q.score * 100).toFixed(0)}%
                          </span>
                        </li>
                      </ul>

                      {/* Score Progress */}
                      <div className="mt-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 
              ${q.range === "Low"
                                ? "bg-green-500"
                                : q.range === "Medium"
                                  ? "bg-blue-500"
                                  : "bg-orange-500"
                              }`}
                            style={{ width: `${q.score * 100}%` }}
                          />
                        </div>
                      </div>
                      {!user?.SuperAdminMode ? <>
                        {/* CTA (hide if approved/rejected) */}
                        {q.status !== 5 && q.status !== 6 && (
                          <div className="mt-6">
                            <button
                              onClick={() => {
                                setSelectedJOb(q);

                                CheckApprovelStatuByVendorId(q);
                              }}
                              disabled={laodingAllocateView === q.jobAssignmentId}

                              className={` w-full py-2 rounded-lg font-medium shadow-sm transition
    bg-green-600 text-white
    hover:bg-green-700
    focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
    disabled:bg-green-600
    disabled:text-white/70
    disabled:cursor-not-allowed
    disabled:shadow-none
    disabled:hover:bg-green-300
              ${q.range === "Low"
                                  ? "bg-green-600 text-white hover:bg-green-700"
                                  : q.range === "Medium"
                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                    : "bg-orange-600 text-white hover:bg-orange-700"
                                }`}
                            >
                              {laodingAllocateView === q.jobAssignmentId
                                ? "Processing..."
                                : "Allocate Job"}
                            </button>
                          </div>
                        )}</> : ""}
                    </div>
                  ))}
                </div>
              ) : (
                ""
              )}
            </div>

            {/* ===== Footer (Fixed) ===== */}
            {modalType !== "view" && (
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
                  {modalType === "add" ? "Add Quotation" : "Update Quotation"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {openModal && selectedRow !== null && modalConfig && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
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
                            {vendors.map((vendor) => (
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



      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 dark:text-white">
              Job Allocation Comment
            </h2>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Enter your comment..."
              className="w-full border rounded-lg p-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
              rows={4}
            />

            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={loadingAllocate}
                className="px-4 py-2 rounded-lg border dark:hover:bg-gray-800 border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setSelectedJOb(selectedJOb);

                  CheckApprovelStatuByVendorId(selectedJOb);
                }}
                disabled={loadingAllocate}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loadingAllocate ? (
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
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : (
                  "Allocate"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {openModalWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* HEADER */}
            <div
              className={`relative flex items-center gap-3 px-6 py-4
  ${isMaterialWarning
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600"
                  : "bg-gradient-to-r from-yellow-500 to-orange-500"
                }`}
            >
              <span className="text-white text-lg">
                {isMaterialWarning ? "ℹ️" : "⚠️"}
              </span>

              <h2 className="text-lg font-semibold text-white flex-1">
                {isMaterialWarning
                  ? "Material Selection Required"
                  : "Job Allocation Warning"}
              </h2>

              <button
                onClick={() => setOpenModalWarning(false)}
                className="text-white/80 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            {/* BODY */}
            <div className="p-6 space-y-5">
              <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                <p className="text-sm text-gray-800">{waringMessage}</p>
              </div>

              {/* CASE 1 */}
              {matetialData?.tempMaterials?.length > 0 && (
                <>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-sm font-medium text-blue-900">
                      Vendor has requested materials which are pending for
                      approval.
                    </p>
                    <button
                      onClick={() =>
                        navigate("/admin/master-data", {
                          state: {
                            tab: "materials",
                            subTab: "pending",
                            vendorId: matetialData?.tempMaterials?.[0]?.vendorId || 0,
                          },
                        })

                      }
                      className="mt-2 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      Review pending materials →
                    </button>
                  </div>
                  <button
                    onClick={() => setOpenMaterialListModal(true)}
                    className="text-xs text-blue-600 hover:underline ml-7"
                  >
                    View material list →
                  </button>
                </>
              )}

              {/* CASE 2 */}
              {matetialData?.tempMaterials?.length === 0 &&
                matetialData?.materials?.length > 0 && (
                  <div className="border rounded-lg p-4 space-y-2">
                    <label className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={approveMaterial}
                        onChange={(e) => setApproveMaterial(e.target.checked)}
                        className="mt-1 h-4 w-4"
                      />
                      <span className="text-sm">Approved material</span>
                    </label>

                    <button
                      onClick={() => setOpenMaterialListModal(true)}
                      className="text-xs text-blue-600 hover:underline ml-7"
                    >
                      View material list
                    </button>
                  </div>
                )}
            </div>

            {/* FOOTER */}
            <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
              <button
                onClick={() => handleAllotVendor(selectedJOb)}
                disabled={
                  loadingAllocate ||
                  (matetialData?.materials?.length > 0 &&
                    matetialData?.tempMaterials?.length === 0 &&
                    !approveMaterial)
                }
                className="px-6 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50"
              >
                {loadingAllocate ? (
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
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                ) : (
                  "Allocate job"
                )}
              </button>
            </div>
          </div>
        </div>
      )
      }

      {
        openMaterialListModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
              {/* HEADER */}
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <h3 className="text-lg font-semibold">Material Details</h3>
                <button
                  onClick={() => setOpenMaterialListModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {/* BODY */}
              <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
                {/* Pending */}
                {matetialData?.tempMaterials?.length > 0 && (
                  <section>
                    {matetialData.tempMaterials.map((m: any, i: number) => (
                      <div
                        key={i}
                        className="border rounded-lg p-4 dark:bg-gray-900 bg-yellow-50 mb-2"
                      >
                        <p className="font-medium">{m.name}</p>
                      </div>
                    ))}
                  </section>
                )}

                {/* Approved */}
                {matetialData?.tempMaterials?.length === 0 &&
                  matetialData?.materials?.length > 0 && (
                    <section>
                      {matetialData.materials.map((m: any, i: number) => (
                        <div
                          key={i}
                          className="border rounded-lg p-4 dark:bg-gray-900 bg-green-50 mb-2"
                        >
                          <p className="font-medium">{m.materialName}</p>
                        </div>
                      ))}
                    </section>
                  )}
              </div>

              {/* FOOTER */}
              <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
                <button
                  onClick={() => setOpenMaterialListModal(false)}
                  className="px-6 py-2 rounded-lg bg-blue-600 text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div>
  );
};

export default QuotationsManagement;
