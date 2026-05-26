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
  X,
  Circle,
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { SkillLevel } from "../../services/utils";
import ViewLocationModal from "../Model/MapViewLocationModel";
import ModuleStats from "../../pages/ModulePage";
import ModuleStatsTabs from "../../pages/ModulePage";
import { useAuth } from "../../contexts/AuthContext";

const ClientManagement = () => {
    const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "update" | "view">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategory] = useState<any[]>([]);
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
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [checkAvaibility, setCheckAvaibility] = useState(false);
  const [actionType, setActionType] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [openModal, setOpenModal] = useState(false);
  const [openModalAssign, setOpenModalAssign] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedRow, setSelectedRow] = useState(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [assignVendors, setAssignVendors] = useState([]);
  const [range, setRange] = useState(20);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [vendors, setVendors] = useState();
  const [loadingVendor, setLoadingVendor] = useState(false);
  const [assingLoding, setAssignLoading] = useState(true);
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
  const [showAssignModal, setShowAssignModal] = useState(false);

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
        setOpenModalAssign(false);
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


  return (
  <div className="">
  {/* ================= HEADER ================= */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
        Client Management
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
        Manage client accounts, permissions, and access levels efficiently.
      </p>
    </div>
  </div>

  {/* ================= MODULE STATS ================= */}
  <div className="mt-4">
    <ModuleStatsTabs moduleId={6} />
  </div>

  {/* ================= MAIN CARD ================= */}
  <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mt-4 overflow-hidden">
    {/* ================= FILTER BAR ================= */}
    <div className="p-5 border-b border-gray-200 dark:border-gray-700">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        {/* Search */}
        <div className="w-full sm:max-w-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search clients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm
              bg-white dark:bg-gray-800 text-gray-900 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>

    {/* ================= TABLE + CARDS ================= */}
    <div className="p-0">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-3 text-gray-600 dark:text-gray-300 text-sm">
            Loading Clients...
          </p>
        </div>
      ) : users?.items?.length > 0 ? (
        <>
          {/* ================= DESKTOP TABLE ================= */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {[
                    { key: "firstName", label: "Client" },
                    { key: "location", label: "Location" },
                    { key: "totalJobs", label: "Jobs" },
                    { key: "ongoingJobs", label: "Ongoing Jobs" },
                    { key: "completedJobs", label: "Completed Jobs" },
                    { key: "phone", label: "Phone" },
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
                {users?.items?.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    {/* Client */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold text-sm">
                          {user.firstName?.charAt(0)}
                          {user.lastName?.charAt(0)}
                        </div>

                        <div className="ml-4 min-w-0">
                          <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                            {user.firstName} {user.lastName}
                          </div>

                          <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center truncate max-w-[240px]">
                            <Mail className="w-3.5 h-3.5 mr-1 shrink-0" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-200 max-w-[220px]">
                      <div className="truncate" title={user.location}>
                        {user.location || "N/A"}
                      </div>
                    </td>

                    {/* Jobs */}
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium
                      bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        {user.totalJobs ?? 0}
                      </span>
                    </td>

                    {/* Ongoing */}
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium
                      bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300">
                        <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                        {user.ongoingJobs ?? 0}
                      </span>
                    </td>

                    {/* Completed */}
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium
                      bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        {user.completedJobs ?? 0}
                      </span>
                    </td>

                    {/* Phone */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {user.phone || "N/A"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300
                          hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleViewJob(user)}
                          className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300
                          hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition"
                          title="Jobs"
                        >
                          <Briefcase className="w-4 h-4" />
                        </button>

                        {user.jobs[0]?.statusName === "Rejected" && (
                          <button
                            onClick={() => {
                              setSelectedRow(user?.jobs[0]?.id);
                              setActionType("delete");
                              setOpenModal(true);
                            }}
                            className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300
                            hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {user.jobs[0]?.statusName === "Accepted" && (
                          <button
                            onClick={() => {
                              setAssign(true);
                              setSelectedRow(user?.jobs[0]?.id);
                              setOpenModalAssign(true);
                            }}
                            className="p-2 rounded-xl bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300
                            hover:bg-yellow-100 dark:hover:bg-yellow-900/50 transition"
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

          {/* ================= MOBILE APK CARDS ================= */}
          <div className="block md:hidden p-4 space-y-3">
            {users?.items?.map((user) => (
              <div
                key={user.id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
              >
                <div className="p-4">
                  {/* Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-700 dark:text-blue-300 font-semibold text-sm shrink-0">
                        {user.firstName?.charAt(0)}
                        {user.lastName?.charAt(0)}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1 mt-0.5">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        onClick={() => handleViewUser(user)}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleViewJob(user)}
                        className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300"
                      >
                        <Briefcase className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Location + Phone */}
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Location
                      </p>
                      <p className="text-sm text-gray-900 dark:text-white truncate">
                        {user.location || "N/A"}
                      </p>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Phone
                      </p>
                      <p className="text-sm text-gray-900 dark:text-white truncate">
                        {user.phone || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-blue-700 dark:text-blue-300">
                        Jobs
                      </p>
                      <p className="text-sm font-semibold text-blue-900 dark:text-white">
                        {user.totalJobs ?? 0}
                      </p>
                    </div>

                    <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-yellow-700 dark:text-yellow-300">
                        Ongoing
                      </p>
                      <p className="text-sm font-semibold text-yellow-900 dark:text-white">
                        {user.ongoingJobs ?? 0}
                      </p>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900/30 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-green-700 dark:text-green-300">
                        Completed
                      </p>
                      <p className="text-sm font-semibold text-green-900 dark:text-white">
                        {user.completedJobs ?? 0}
                      </p>
                    </div>
                  </div>

                  {/* Extra Actions */}
                  <div className="mt-3 flex items-center justify-end gap-2">
                    {user.jobs[0]?.statusName === "Rejected" && (
                      <button
                        onClick={() => {
                          setSelectedRow(user?.jobs[0]?.id);
                          setActionType("delete");
                          setOpenModal(true);
                        }}
                        className="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-medium"
                      >
                        Delete
                      </button>
                    )}

                    {user.jobs[0]?.statusName === "Accepted" && (
                      <button
                        onClick={() => {
                          setAssign(true);
                          setSelectedRow(user?.jobs[0]?.id);
                          setOpenModalAssign(true);
                        }}
                        className="px-3 py-2 rounded-xl bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-xs font-medium"
                      >
                        Assign
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
          <Users className="w-7 h-7 mb-2" />
          <p className="text-sm">No Client found</p>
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

  {/* ================= YOUR MODALS ================= */}
  {/* 👇 Bhai yaha aapke existing modals bilkul SAME rahenge.
      Main sirf UI clean karne ke liye updated modal blocks niche de raha hu.
      Logic bilkul same. */}

  {/* ================= USER MODAL (VIEW JOBS) ================= */}
  {showModal && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-950 sm:max-h-[90vh] sm:rounded-3xl">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-gray-100 bg-white px-4 pb-3 pt-2 dark:border-gray-800 dark:bg-gray-950 sm:px-5 sm:py-4">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
            Client
          </p>
          <h3 className="truncate text-lg font-semibold text-gray-900 dark:text-white">
            {modalType === "add"
              ? "Add New Client"
              : modalType === "update"
              ? "Job Detail"
              : "Client Details"}
          </h3>
          </div>

          <button
            onClick={() => setShowModal(false)}
            aria-label="Close client details"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition active:scale-95 dark:bg-gray-800 dark:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative flex-1 space-y-4 overflow-y-auto bg-gray-50/70 p-4 dark:bg-gray-900/40 sm:p-5">
          {loadingModel && (
            <div className="absolute inset-0 bg-white/50 dark:bg-black/30 backdrop-blur-sm flex flex-col items-center justify-center z-20">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
              <p className="mt-3 text-gray-700 dark:text-gray-200 text-sm font-medium">
                Loading client details...
              </p>
            </div>
          )}

          {/* ================= VIEW MODE ================= */}
          {modalType === "view" ? (
            <div className="space-y-4">
              {selectedUser?.jobs?.length > 0 &&
                selectedUser.jobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900"
                  >
                    {/* Summary */}
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Job Number
                          </p>
                          <p className="break-all text-sm font-semibold leading-5 text-gray-900 dark:text-white">
                            {job.jobNumber}
                          </p>

                          <p className="mt-3 text-[11px] text-gray-500 dark:text-gray-400">
                            Title
                          </p>
                          <p className="break-words text-sm leading-5 text-gray-900 dark:text-white">
                            {job.title}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleExpand(job.id)}
                          className="mt-3 flex h-10 shrink-0 items-center rounded-xl px-2 text-sm font-semibold text-blue-600 active:bg-blue-50"
                        >
                          {expandedJob === job.id ? (
                            <span className="flex items-center gap-1">
                              Hide <ChevronUp size={16} />
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              Details <ChevronDown size={16} />
                            </span>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-x-3 gap-y-4 border-t border-gray-100 pt-4 dark:border-gray-800 sm:grid-cols-3">
                        <div className="min-w-0">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Client
                          </p>
                          <p className="break-words text-sm text-gray-900 dark:text-white">
                            {job.clientName}
                          </p>
                        </div>

                        <div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Status
                          </p>
                          <span
                            className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                              job.statusName === "Pending"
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

                        <div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Assign Vendor
                          </p>
                          <button
                            type="button"
                            className="mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 transition active:scale-95 dark:bg-gray-800"
                            title="Assign Vendor"
                            onClick={() =>
                              handleClinetAssingVendorList(job?.id)
                            }
                          >
                            <Users className="h-4 w-4 text-gray-700 dark:text-gray-200" />
                          </button>
                        </div>
                      </div>
                        {showAssignModal && (
                          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-3 sm:p-4">
                            <div className="bg-white dark:bg-gray-900 w-full max-w-2xl max-h-[calc(100vh-1.5rem)] sm:max-h-[calc(100vh-2rem)] rounded-t-2xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 relative animate-fadeIn overflow-hidden flex flex-col">
                              {/* Header */}
                              <div className="flex justify-between items-start gap-3 border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
                                <h2 className="text-base sm:text-xl dark:text-white font-semibold text-gray-800 flex items-center gap-2 min-w-0">
                                  <Users className="w-5 h-5 text-blue-600" />
                                  Assigned Vendors
                                </h2>
                                <button
                                  onClick={() => setShowAssignModal(false)}
                                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition shrink-0"
                                  aria-label="Close assigned vendors modal"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Description */}
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                                Review vendors assigned to this job. Each card
                                shows vendor details and current status.
                              </p>

                              {/* Vendor List */}
                              <div className="space-y-3 overflow-y-auto sm:pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500 transition-all duration-200">
                                {assingLoding ? (
                                  <div className="flex flex-col items-center justify-center">
                                    <div className="w-full max-w-full space-y-3">
                                      {[1, 2, 3, 4].map((i) => (
                                        <div
                                          key={i}
                                          className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm animate-pulse"
                                        >
                                          <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
                                            <div className="space-y-2 min-w-0">
                                              <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                              <div className="h-2 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                            </div>
                                          </div>
                                          <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full shrink-0"></div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ) : assignVendors &&
                                  assignVendors.length > 0 ? (
                                  assignVendors.map((vendor) => (
                                    <div
                                      key={vendor.id}
                                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 border border-gray-100 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 dark:bg-gray-800 hover:bg-white dark:hover:bg-gray-800"
                                    >
                                      {/* Left Section */}
                                      <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold shrink-0">
                                          {vendor.vendorName
                                            .charAt(0)
                                            .toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                            {vendor.vendorName}
                                          </h3>
                                          <p className="text-xs text-gray-500 dark:text-gray-400 break-all">
                                            {vendor.vendorEmail}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Right Section */}
                                      <div className="flex items-center gap-3 sm:justify-end">
                                        <span
                                          className={`inline-flex px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                                            vendor.status === "Accepted"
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

                      {/* Expanded */}
                      {expandedJob === job.id && (
                        <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-4 rounded-2xl bg-gray-50 p-3 text-sm dark:bg-gray-800/60 md:grid-cols-3">
                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Category
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.categoryName || "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Priority
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.priorityName || "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Estimated Hours
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.estimatedHours || "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Client Email
                            </p>
                            <p className="break-all text-gray-900 dark:text-white">
                              {job.clientEmail}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Client Phone
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.clientPhone}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Client Location
                            </p>
                            <p className="break-words text-gray-900 dark:text-white">
                              {job.clientLocation}
                            </p>
                          </div>

                          <div className="md:col-span-3">
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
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
                                className="w-4 h-4 mr-2 text-blue-500 cursor-pointer"
                              />
                              <p className="break-words text-gray-900 dark:text-white">
                                {job.location}
                              </p>
                            </div>
                          </div>

                          <div className="md:col-span-3">
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Description
                            </p>
                            <p className="break-words leading-5 text-gray-900 dark:text-white">
                              {job.description}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            /* ================= UPDATE MODE (same UI structure) ================= */
            <div className="space-y-4">
              {selectedUser?.length > 0 &&
                selectedUser.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Job Number
                            </p>
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">
                              {job.jobNumber}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Title
                            </p>
                            <p className="text-sm text-gray-900 dark:text-white">
                              {job.title}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Client
                            </p>
                            <p className="text-sm text-gray-900 dark:text-white">
                              {job.clientName}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Status
                            </p>
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                job.statusName === "Pending"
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

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Assign Vendor
                            </p>
                            <button
                              type="button"
                              className="mt-1 flex items-center justify-center w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition"
                              title="Assign Vendor"
                              onClick={() =>
                                handleClinetAssingVendorList(job.id)
                              }
                            >
                              <Users className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                            </button>
                          </div>
                        </div>

                        {/* Accept/Reject Buttons */}
                        {job.statusName === "Pending" && (
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => {
                                setSelectedRow(job);
                                setActionType("approve");
                                setOpenModal(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
                            >
                              Accept
                            </button>

                            <button
                              onClick={() => {
                                setSelectedRow(job.id);
                                setActionType("reject");
                                setOpenModal(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Expand */}
                      <div
                        onClick={() => toggleExpand(job.id)}
                        className="flex items-center justify-end text-blue-600 cursor-pointer text-sm"
                      >
                        {expandedJob === job.id ? (
                          <span className="flex items-center gap-1">
                            Hide <ChevronUp size={16} />
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            Details <ChevronDown size={16} />
                          </span>
                        )}
                      </div>
                       {showAssignModal && (
                          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-3 sm:p-4">
                            <div className="bg-white dark:bg-gray-900 w-full max-w-2xl max-h-[calc(100vh-1.5rem)] sm:max-h-[calc(100vh-2rem)] rounded-t-2xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 relative animate-fadeIn overflow-hidden flex flex-col">
                              {/* Header */}
                              <div className="flex justify-between items-start gap-3 border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
                                <h2 className="text-base sm:text-xl dark:text-white font-semibold text-gray-800 flex items-center gap-2 min-w-0">
                                  <Users className="w-5 h-5 text-blue-600" />
                                  Assigned Vendors
                                </h2>
                                <button
                                  onClick={() => setShowAssignModal(false)}
                                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition shrink-0"
                                  aria-label="Close assigned vendors modal"
                                >
                                  <X className="w-5 h-5" />
                                </button>
                              </div>

                              {/* Description */}
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                                Review vendors assigned to this job. Each card
                                shows vendor details and current status.
                              </p>

                              {/* Vendor List */}
                              <div className="space-y-3 overflow-y-auto sm:pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-500 transition-all duration-200">
                                {assingLoding ? (
                                  <div className="flex flex-col items-center justify-center">
                                    <div className="w-full max-w-full space-y-3">
                                      {[1, 2, 3, 4].map((i) => (
                                        <div
                                          key={i}
                                          className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-sm animate-pulse"
                                        >
                                          <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0"></div>
                                            <div className="space-y-2 min-w-0">
                                              <div className="h-3 w-28 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                              <div className="h-2 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                                            </div>
                                          </div>
                                          <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full shrink-0"></div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ) : assignVendors &&
                                  assignVendors.length > 0 ? (
                                  assignVendors.map((vendor) => (
                                    <div
                                      key={vendor.id}
                                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 border border-gray-100 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 dark:bg-gray-800 hover:bg-white dark:hover:bg-gray-800"
                                    >
                                      {/* Left Section */}
                                      <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold shrink-0">
                                          {vendor.vendorName
                                            .charAt(0)
                                            .toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                            {vendor.vendorName}
                                          </h3>
                                          <p className="text-xs text-gray-500 dark:text-gray-400 break-all">
                                            {vendor.vendorEmail}
                                          </p>
                                        </div>
                                      </div>

                                      {/* Right Section */}
                                      <div className="flex items-center gap-3 sm:justify-end">
                                        <span
                                          className={`inline-flex px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                                            vendor.status === "Accepted"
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

                      {/* Expanded */}
                      {expandedJob === job.id && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Category
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.categoryName || "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Priority
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.priorityName || "N/A"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Estimated Hours
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.estimatedHours || "N/A"}
                            </p>
                          </div>

                          <div className="md:col-span-3">
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Description
                            </p>
                            <p className="text-gray-900 dark:text-white">
                              {job.description}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )}

  {/* ================= APPROVE / REJECT / DELETE MODAL ================= */}
  {openModal && selectedRow !== null && modalConfig && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            {modalConfig.icon}
            {modalConfig.title}
          </h2>
        </div>

        {/* Body */}
        <div className="px-5 py-4 overflow-y-auto flex-1">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {modalConfig.message}
          </p>

          {/* Comment */}
          {(actionType === "approve" || actionType === "reject") && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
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
                className="w-full border border-gray-300 dark:border-gray-700 rounded-xl p-3 text-sm
                bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={3}
              />
            </div>
          )}

          {/* Vendor availability UI (same logic) */}
          {actionType === "approve" && (
            <div className="mt-4">
              {vendors && vendors?.length > 0 && (
                <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div className="text-sm text-gray-700 dark:text-gray-200">
                      <p>
                        There are{" "}
                        <span className="font-semibold">{vendors?.length}</span>{" "}
                        vendors within{" "}
                        <span className="font-semibold">{range} km</span>.
                      </p>

                      <button
                        onClick={() => setShowVendorModal(true)}
                        className="mt-2 text-blue-600 hover:underline text-sm"
                      >
                        View Vendor List
                      </button>

                      <br />

                      <button
                        onClick={() => setCheckAvaibility(true)}
                        className="mt-2 text-blue-600 hover:underline text-sm"
                      >
                        Change service range
                      </button>
                    </div>
                  </div>

                  {checkAvaibility && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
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

                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                        Selected Range:{" "}
                        <span className="font-semibold">{range} km</span>
                      </p>

                      <button
                        onClick={() => handleCheckNearByVendor(range)}
                        disabled={loadingVendor}
                        className="mt-3 w-full px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
                      >
                        {loadingVendor ? "Checking..." : "Check Availability"}
                      </button>
                    </div>
                  )}
{showVendorModal && (
                    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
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
                                    {vendor.name.charAt(0).toUpperCase()}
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

              {vendors && vendors.length === 0 && (
                <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-4">
                  <div className="flex items-start gap-3">
                    <XCircle className="h-5 w-5 text-gray-500 mt-0.5" />
                    <div className="text-sm text-gray-700 dark:text-gray-200">
                      <p>
                        No vendors found within{" "}
                        <span className="font-semibold">{range} km</span>.
                        Increase range and try again.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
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

                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                      Selected Range:{" "}
                      <span className="font-semibold">{range} km</span>
                    </p>

                    <button
                      onClick={() => handleCheckNearByVendor(range)}
                      disabled={loadingVendor}
                      className="mt-3 w-full px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      {loadingVendor ? "Checking..." : "Check Availability"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button
            onClick={() => {
              setOpenModal(false);
              setComment("");
              setRange(20);
              setCheckAvaibility(false);
            }}
            disabled={loadingModel}
            className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-50"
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
            className={`px-4 py-2 rounded-xl text-white transition disabled:opacity-50 ${modalConfig.btnColor}`}
          >
            {loadingModel ? `${modalConfig.btnText}...` : modalConfig.btnText}
          </button>
        </div>
      </div>
    </div>
  )}

  {/* ================= VIEW LOCATION MODAL (same) ================= */}
  {selectedLocation && (
    <ViewLocationModal
      isOpen={isViewOpen}
      onClose={() => setIsViewOpen(false)}
      latitude={Number(selectedLocation.latitude)}
      longitude={Number(selectedLocation.longitude)}
      serviceRadius={Number(selectedLocation.serviceRadius || 20000)}
    />
  )}

  {/* ================= ASSIGN VENDORS MULTI SELECT MODAL ================= */}
  {openModalAssign && selectedRow !== null && assing && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Assign Vendors
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Select vendors and assign to this job.
          </p>
        </div>

        {/* Body */}
        <div className="p-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
            Select Vendors
          </label>

          <div className="max-h-52 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-2xl p-3 space-y-2 bg-gray-50 dark:bg-gray-800">
            {vendor?.map((v) => (
              <label
                key={v.id}
                className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  value={v.id}
                  checked={selectedVendor.includes(v.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedVendor([...selectedVendor, v.id]);
                    } else {
                      setSelectedVendor(
                        selectedVendor.filter((id) => id !== v.id)
                      );
                    }
                  }}
                  className="h-4 w-4 mt-0.5 text-blue-600 border-gray-300 rounded"
                />

                <div>
                  <p className="font-medium">
                    {v.name}
                    <span className="text-gray-500 dark:text-gray-400 font-normal">
                      {" "}
                      ({v.businessAddress})
                    </span>
                  </p>
                </div>
              </label>
            ))}
          </div>

          {selectedVendor.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Selected Vendors:
              </p>
              <ul className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                {vendor
                  ?.filter((v) => selectedVendor.includes(v.id))
                  .map((v) => (
                    <li key={v.id} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      {v.name}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button
            onClick={() => setOpenModalAssign(false)}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={() => selectedRow && handleAction(selectedRow)}
            disabled={loadingModel || selectedVendor?.length === 0}
            className="px-4 py-2 rounded-xl text-white transition disabled:opacity-50 bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Assigning..." : "Assign Vendors"}
          </button>
        </div>
      </div>
    </div>
  )}
</div>

  );
};

export default ClientManagement;
