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
  X,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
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

  const getStatusClasses = (status?: string) => {
    const normalized = status?.toString().trim().toLowerCase();
    switch (normalized) {
      case "accepted":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300";
      case "assigned":
        return "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300";
      case "cancelled":
        return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300";
      case "completed":
        return "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300";
      case "inprogress":
      case "in progress":
        return "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300";
      case "onhold":
      case "on hold":
        return "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300";
      case "locked":
        return "bg-slate-50 text-slate-700 dark:bg-slate-900/30 dark:text-slate-300";
      case "pending":
        return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
      case "rejected":
        return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
    }
  };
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
        await  handleAllotVendor(user)
          setwaringMessage(response?.data?.statusMessage);
          setMaterialData(response?.data);
        } else {
          setOpenModalWarning(true);
          setwaringMessage(response?.data?.statusMessage);
          setMaterialData(response?.data);
        }
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // showError("Error loading user details. Please try again.");
    } finally {
      setLaodingAllocateView(null);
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
  {/* ================= HEADER ================= */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
        Quotation Management
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Create, track, and manage customer quotations with pricing and approval workflows.
      </p>
    </div>
  </div>

  {/* ================= MODULE STATS ================= */}
  <div className="mt-4">
    <ModuleStatsTabs moduleId={7} />
  </div>

  {/* ================= MAIN WRAPPER ================= */}
  {loading ? (
    <TableSkeleton rows={7} columns={7} />
  ) : (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mt-4 overflow-hidden">
      {/* ================= FILTER BAR ================= */}
      <div className="p-5 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Search */}
          <div className="w-full md:max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search quotations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm
                border border-gray-300 dark:border-gray-700
                bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Category + Export */}
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl text-sm min-w-[200px]
              border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select category</option>
              {categories?.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>

            <button className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700
            text-gray-700 dark:text-gray-200 font-medium transition text-sm flex items-center justify-center">
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* ================= TABLE + CARDS ================= */}
      <div>
        {quotations?.length > 0 ? (
          <>
            {/* ================= DESKTOP TABLE ================= */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    {[
                      { key: "clientName", label: "Client" },
                      { key: "jobNumber", label: "Job #" },
                      { key: "jobName", label: "Job Name" },
                      { key: "categoryName", label: "Category" },
                      { key: "priorityName", label: "Priority" },
                      { key: "quotationCount", label: "Quotations" },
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
                  {quotations?.map((job) => (
                    <tr
                      key={job.jobId}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                      {/* Client */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold text-sm">
                            {job.clientName?.charAt(0)}
                          </div>
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            {job.clientName}
                          </div>
                        </div>
                      </td>

                      {/* Job Number */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        {job.jobNumber}
                      </td>

                      {/* Job Name */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        {job.jobName}
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        {job.categoryName}
                      </td>

                      {/* Priority */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold
                          ${
                            job.priorityName === "High"
                              ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                              : job.priorityName === "Medium"
                              ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                              : job.priorityName === "Low"
                              ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                              : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                          }`}
                        >
                          {job.priorityName || "N/A"}
                        </span>
                      </td>

                      {/* Quotations */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
                          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                          {job.quotationCount}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => {
                            handleQuotationView(job);
                            setSelectedRow(job);
                          }}
                          className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300
                          hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                          title="Compare Quotations"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ================= MOBILE APK CARDS ================= */}
            <div className="block md:hidden p-4 space-y-3">
              {quotations?.map((job) => (
                <div
                  key={job.jobId}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
                >
                  <div className="p-4">
                    {/* Top */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold shrink-0">
                          {job.clientName?.charAt(0)}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                            {job.clientName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                            Job #{job.jobNumber} • {job.jobName}
                          </p>
                          {(job.statusName || job.status || job.jobStatus || job.statusText || job.statusLabel) && (
                            <div className="mt-2">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusClasses(
                                  job.statusName ?? job.status ?? job.jobStatus ?? job.statusText ?? job.statusLabel,
                                )}`}
                              >
                                {job.statusName ?? job.status ?? job.jobStatus ?? job.statusText ?? job.statusLabel}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          handleQuotationView(job);
                          setSelectedRow(job);
                        }}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Category + Priority */}
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                          Category
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {job.categoryName || "N/A"}
                        </p>
                      </div>

                      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                          Priority
                        </p>
                        <p className="text-sm font-medium">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold
                            ${
                              job.priorityName === "High"
                                ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                                : job.priorityName === "Medium"
                                ? "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                                : job.priorityName === "Low"
                                ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                            }`}
                          >
                            {job.priorityName || "N/A"}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Quotations Count */}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        Quotations
                      </span>

                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
                        <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                        {job.quotationCount}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
            <Users className="w-7 h-7 mb-2" />
            <p className="text-sm">No Quotation found</p>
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
                className={`px-3 py-1.5 rounded-xl text-sm font-medium ${
                  pageNumber === num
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

  {/* ========================================================= */}
  {/* ===================== MODALS UI UPDATED ================== */}
  {/* ========================================================= */}

  {/* ================= QUOTATION COMPARE MODAL ================= */}
  {showModal && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            {modalType === "add"
              ? "Add New Quotation"
              : modalType === "edit"
              ? "Edit Quotation"
              : "Compare Quotations"}
          </h3>

          <button
            onClick={() => setShowModal(false)}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 relative">
          {loadingModel && (
            <div className="absolute inset-0 bg-white/50 dark:bg-black/30 backdrop-blur-sm flex flex-col items-center justify-center z-20">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
              <p className="mt-3 text-gray-700 dark:text-gray-200 text-sm font-medium">
                Loading quotation details...
              </p>
            </div>
          )}

          {modalType === "view" ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
              {withRange?.map((q) => (
                <div
                  key={q.jobAssignmentId}
                  className={`relative rounded-2xl border p-4 flex flex-col shadow-sm hover:shadow-md transition
                  ${
                    q.range === "Low"
                      ? "border-green-400"
                      : q.range === "Medium"
                      ? "border-blue-400"
                      : "border-orange-400"
                  }
                  ${q.status === 6 ? "opacity-60 pointer-events-none" : ""}
                  `}
                >
                  {/* Top badges */}
                  {q.range === "Low" && q.status !== 6 && q.status !== 5 && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                      Best Option
                    </span>
                  )}

                  {q.status === 5 && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-700 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                      Approved
                    </span>
                  )}

                  {q.status === 6 && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                      Rejected
                    </span>
                  )}

                  {/* Range */}
                  <span
                    className={`px-3 py-1 text-xs rounded-full self-center mb-3 font-semibold
                    ${
                      q.range === "Low"
                        ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                        : q.range === "Medium"
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                        : "bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300"
                    }`}
                  >
                    {q.range} Quotation
                  </span>

                  {/* Vendor */}
                  <h3 className="text-base font-bold text-gray-900 dark:text-white text-center">
                    {q.vendorName}
                  </h3>

                  {/* Price */}
                  <div className="text-center mt-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Estimated Cost
                    </p>
                    <p
                      className={`text-2xl font-extrabold mt-1
                      ${
                        q.range === "Low"
                          ? "text-green-600"
                          : q.range === "Medium"
                          ? "text-blue-600"
                          : "text-orange-600"
                      }`}
                    >
                      {user?.currencySymbol} {q.cost?.toLocaleString()}
                    </p>

                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mt-1">
                      {user?.MainCurrencySymbol !== user?.currencySymbol
                        ? `${user?.MainCurrencySymbol} ${q?.convertedCost?.toLocaleString()}`
                        : ""}
                    </p>
                  </div>

                  {/* Details */}
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span>{q.estimatedHours} hrs</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                      <Check className="w-4 h-4 text-gray-500" />
                      <span>
                        Due: {new Date(q.dueDate).toLocaleDateString("en-GB")}
                      </span>
                    </div>

                    {q.boqAttachment && (
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">
                          BOQ:
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            window.open(`${BASE_URL}/${q.boqAttachment}`, "_blank")
                          }
                          className="ml-auto flex items-center justify-center w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition"
                        >
                          <img src={boqicon} alt="BOQ" className="w-5 h-5" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>Vendor Score: {(q.score * 100).toFixed(0)}%</span>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="mt-4">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500
                        ${
                          q.range === "Low"
                            ? "bg-green-500"
                            : q.range === "Medium"
                            ? "bg-blue-500"
                            : "bg-orange-500"
                        }`}
                        style={{ width: `${q.score * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Allocate CTA */}
                  {q.status !== 5 && q.status !== 6 && (
                    <button
                      onClick={() => {
                        setSelectedJOb(q)
                        CheckApprovelStatuByVendorId(q);
                      }}
                      disabled={laodingAllocateView}
                      className={`mt-5 w-full py-2.5 rounded-xl font-semibold text-white transition disabled:opacity-50
                      ${
                        q.range === "Low"
                          ? "bg-green-600 hover:bg-green-700"
                          : q.range === "Medium"
                          ? "bg-blue-600 hover:bg-blue-700"
                          : "bg-orange-600 hover:bg-orange-700"
                      }`}
                    >
                      {laodingAllocateView ? "Processing..." : "Allocate Job"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )}

  {/* ================= KEEP YOUR OTHER MODALS SAME ================= */}
  {/* isModalOpen, openModalWarning, openMaterialListModal etc. */}
</div>

  );
};

export default QuotationsManagement;
