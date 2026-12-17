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
  Headphones,
  Loader2,
  PencilIcon,
  Unlock,
  Lock,
  RefreshCw,
  X,
  Repeat,
  RefreshCcwDot,
  Shuffle,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { useLocation } from "react-router-dom";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import { useAuth } from "../../contexts/AuthContext";

const UserManagement = () => {
  const { state } = useLocation();

  const [searchTerm, setSearchTerm] = useState(state?.query || "");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(state?.status || "all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategory] = useState<any[]>([]);
  const [vendor, setVendor] = useState<any>([]);
  const [userRole, setUserRole] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [loadingButton, setLoadingModelButton] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [deleteUserId, setDeleteUserId] = useState<number | null>(null);
  const [openUserDeleteModal, setOpenUserDeleteModal] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState([]);
  const [skills, setSkills] = useState([]);
  const [SkillLevel, setLevel] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState(state?.query || "");
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    user: null,
    action: "", // "lock" or "unlock"
  });
  const { user } = useAuth();

  const handleConfirm = (user, action) => {
    setConfirmModal({ open: true, user, action });
  };

  const handleCloseModal = () => {
    setConfirmModal({ open: false, user: null, action: "" });
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "password123",
      userRoleId: 0,
      status: "",
      ProfileImage: ""
    });
  };
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "password123",
    userRoleId: 0,
    status: "",
    ProfileImage: ""
  });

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

  const getRoleBadge = (role: string) => {
    // normalize role name coming from API
    const normalizedRole = role?.replace(/\s|-+/g, "");

    const roleConfig: Record<
      string,
      {
        color: string;
        icon: any;
        text: string;
      }
    > = {
      SuperAdmin: {
        color:
          "bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100",
        icon: Shield,
        text: "Super Admin",
      },
      VendorAdmin: {
        color: "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
        icon: UserCheck,
        text: "Vendor Admin",
      },
      ThirdPartyVendorAdmin: {
        color: "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
        icon: UserCheck,
        text: "Third-Party Vendor Admin",
      },
      Client: {
        color:
          "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100",
        icon: User,
        text: "Client",
      },
      Customer: {
        color:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-700 dark:text-emerald-100",
        icon: User,
        text: "Customer",
      },
      FieldTechnician: {
        color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
        icon: Wrench,
        text: "Field Technician",
      },
      Dispatcher: {
        color:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100",
        icon: ClipboardCheck,
        text: "Dispatcher",
      },
      Supervisor: {
        color: "bg-pink-100 text-pink-800 dark:bg-pink-700 dark:text-pink-100",
        icon: Users,
        text: "Supervisor",
      },
      TeamLead: {
        color:
          "bg-indigo-100 text-indigo-800 dark:bg-indigo-700 dark:text-indigo-100",
        icon: Users,
        text: "Team Lead",
      },
      OfficeAdmin: {
        color: "bg-teal-100 text-teal-800 dark:bg-teal-700 dark:text-teal-100",
        icon: Briefcase,
        text: "Office Admin",
      },
      FinanceAdmin: {
        color:
          "bg-orange-100 text-orange-800 dark:bg-orange-700 dark:text-orange-100",
        icon: FileCheck,
        text: "Finance Admin",
      },
      TrainingCoordinator: {
        color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-700 dark:text-cyan-100",
        icon: BookOpen,
        text: "Training Coordinator",
      },
      Auditor: {
        color: "bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100",
        icon: Building2,
        text: "Auditor",
      },
      Labourer: {
        color: "bg-gray-200 text-gray-900 dark:bg-gray-600 dark:text-gray-100",
        icon: User,
        text: "Labourer",
      },
      CallCenterSupport: {
        color:
          "bg-indigo-100 text-indigo-800 dark:bg-indigo-700 dark:text-indigo-100",
        icon: Headphones,
        text: "Call Center Support",
      },

      // ✅ NEW ROLES
      BranchAdmin: {
        color: "bg-sky-100 text-sky-800 dark:bg-sky-700 dark:text-sky-100",
        icon: Building2,
        text: "Branch Admin",
      },
      BranchManager: {
        color:
          "bg-violet-100 text-violet-800 dark:bg-violet-700 dark:text-violet-100",
        icon: Briefcase,
        text: "Branch Manager",
      },
    };

    const config = roleConfig[normalizedRole];

    if (!config) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700">
          Unknown
        </span>
      );
    }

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

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Active: { color: "bg-green-100 text-green-800", text: "Active" },
      Inactive: { color: "bg-red-100 text-red-800", text: "Inactive" },
      suspended: { color: "bg-yellow-100 text-yellow-800", text: "Suspended" },
    };
    const config = statusConfig[status as keyof typeof statusConfig];
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config?.color}`}
      >
        {config?.text}
      </span>
    );
  };

  const handleAddUser = () => {
    setModalType("add");
    setSelectedUser(null);
    setFormData({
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
    setShowModal(true);
  };

  const handleEditUser = async (user: any) => {
    setModalType("edit");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader in modal

    try {
      // fetch latest user details
      const response = await apiService.getUserById(user?.id);
      const data = response?.data ?? user;
      const mappedSkills = (data.skills || []).map((s: any) => ({
        id: s.id,
        skillName: s.name || s.skillName,
        level: Number(s.level) || 0,
        levelName: s.levelName || "",
      }));
      setSelectedUser(data);

      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
        password: "password123", // don’t overwrite existing password
        userRoleId: data.userRoleId || 0,
        ProfileImage: data?.profileImage,
        status: data.status ?? 1,
      });
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleStatusClick = (user) => {
    setSelectedUser(user);
    setSelectedStatus(user.status);
    setOpenStatusModal(true);
  };
  console.log("fromdata", formData);
  const handleStatusAction = async () => {
    setLoading(true);

    try {
      const formdataNew = new FormData();

      // 🧩 Identify which field we are updating

      formdataNew.append("status", selectedStatus);

      // 🧠 Call the same API (assuming it handles both lock and status updates)
      const response = await apiService.UserLockUnlock(
        formdataNew,
        selectedUser.id,
      );

      if (response?.statusCode === 200) {
        // 🔄 Refresh user list after successful update
        GetUserList({
          UserRoleId: roleFilter !== "all" ? roleFilter : undefined,
          Status: statusFilter !== "all" ? statusFilter : undefined,
          Search: debouncedSearch || undefined,
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
        });

        handleCloseModal();
      } else {
        showError("Failed to update user. Please try again.");
      }
    } catch (error) {
      console.error("Error updating user status:", error);
      showError("Something went wrong. Please try again later.");
    } finally {
      setOpenStatusModal(false);
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!confirmModal.user || !confirmModal.action) return;
    setLoading(true);
    try {
      const formdataNew = new FormData();

      formdataNew.append(
        "isLocked",
        confirmModal.action === "unlock" ? "true" : "false",
      );

      const response = await apiService.UserLockUnlock(
        formdataNew,
        confirmModal.user?.id,
      );

      if (response?.statusCode === 200) {
        showSuccess(
          `User ${confirmModal.action === "lock" ? "locked" : "unlocked"} successfully!`,
        );
        // Re-fetch user list to update status
        // fetchUsers && fetchUsers();
        GetUserList({
          UserRoleId: roleFilter !== "all" ? roleFilter : undefined,
          Status: statusFilter !== "all" ? statusFilter : undefined,
          Search: debouncedSearch || undefined,
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
        });
        handleCloseModal();
      }
    } catch (error) {
      console.error("Error locking/unlocking user:", error);
      alert("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleViewUser = async (user: any) => {
    setModalType("view");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getUserById(user?.id);
      // await GetSkillBycategroy(response?.data?.categories?.map((e) => e?.id));
      const data = response?.data ?? user;

      setSelectedUser(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const validateStaffForm = (formData: any, modalType: string) => {
    const errors: Record<string, string> = {};

    const emailRegex =
      /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,255}\.[a-zA-Z]{2,}$/;

    const phoneRegex = /^\+(?:[1-9]\d{0,3})(?:[\s-]?\d){6,19}$/;

    // ---------- BASIC DETAILS ----------
    if (!formData.firstName?.trim()) {
      errors.firstName = "First name is required";
    }

    if (!formData.lastName?.trim()) {
      errors.lastName = "Last name is required";
    }

    // ---------- PROFILE IMAGE ----------
    // Add mode => required
    // Edit mode => optional (but if provided, validate)
    const profileImage = formData.ProfileImage;

    const isAddMode = modalType?.toLowerCase() === "add";

    if (isAddMode && !profileImage) {
      errors.ProfileImage = "Profile image is required";
    } else if (profileImage) {
      // Case 1: Existing URL/string
      if (typeof profileImage === "string") {
        const isValidImageUrl =
          /\.(jpg|jpeg|png|gif|webp|bmp)(\?.*)?$/i.test(profileImage);

        if (!isValidImageUrl) {
          errors.ProfileImage = "Invalid image format";
        }
      }

      // Case 2: New Upload File
      else if (profileImage instanceof File) {
        const isValidType = profileImage.type?.startsWith("image/");
        if (!isValidType) {
          errors.ProfileImage = "Invalid image format";
        }

        const maxSize = 2 * 1024 * 1024; // 2MB
        if (profileImage.size > maxSize) {
          errors.ProfileImage = "File size must be less than 2MB";
        }
      }

      // Case 3: Something else (invalid)
      else {
        errors.ProfileImage = "Invalid image format";
      }
    }

    // ---------- EMAIL ----------
    if (!formData.email?.trim()) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = "Enter a valid email address";
    }

    // ---------- PHONE ----------
    if (!formData.phone?.trim()) {
      errors.phone = "Phone number is required";
    } else if (!phoneRegex.test(formData.phone.trim())) {
      errors.phone = "Phone must include country code";
    }

    // ---------- ROLE ----------
    if (!formData.userRoleId) {
      errors.userRoleId = "Role is required";
    }

    // ---------- STATUS ----------
    if (!formData.status) {
      errors.status = "Status is required";
    }

    // // ---------- VENDOR (conditional) ----------
    // if (formData.userRoleId !== 14 && !formData.vendorId) {
    //   errors.vendorId = "Vendor is required";
    // }

    // ---------- CATEGORIES (conditional) ----------
    // if (
    //   formData.userRoleId !== 14 &&
    //   (!formData.serviceCategories || formData.serviceCategories.length === 0)
    // ) {
    //   errors.serviceCategories = "At least one category is required";
    // }

    // ---------- SKILLS (conditional) ----------
    // if (formData.userRoleId !== 14) {
    //   if (!formData.skills || formData.skills.length === 0) {
    //     errors.skills = "At least one skill is required";
    //   } else {
    //     const invalidSkill = formData.skills.find(
    //       (s: any) => s.level === null || s.level === undefined || s.level === ""
    //     );

    //     if (invalidSkill) {
    //       errors.skills = "Please select level for all selected skills";
    //     }
    //   }
    // }

    return errors;
  };

  const handleProfileSubmit = async (user) => {

    try {
      const fd = new FormData();
      // append all simple fields
      fd.append("ProfileImage", formData.ProfileImage);
      // fetch latest user details
      const response = await apiService.UserProfileCreate(fd, user?.id);

      setShowModal(false);
      GetUserList();
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "password123",
        userRoleId: 0,

        status: "",
        ProfileImage: ''
      })
      setSkills([])
      setErrors({});
      setLoading(false)
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoading(false);   // ✅ stop loader
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateStaffForm(formData, modalType);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors); // <-- state for showing errors
      return;
    }


    try {
      setLoadingModelButton(true);

      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        userRoleId: Number(formData?.userRoleId || 0),
        status: Number(formData.status || 0),
      };
      let response;
      if (selectedUser?.id) {
        const res = await apiService.updateStaff(selectedUser?.id, payload);

        if (res?.isSuccess && formData.ProfileImage instanceof File) {

          handleProfileSubmit(res?.data)

        } else {
          setShowModal(false);
          GetUserList();
          setFormData({
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            password: "password123",
            userRoleId: 0,

            status: "",
            ProfileImage: ''
          })
          setSkills([])
          setErrors({});
          setLoading(false)
        }
      } else {
        const res = await apiService.createStaff(payload);
        if (res?.isSuccess && formData.ProfileImage instanceof File) {

          handleProfileSubmit(res?.data)

        } else {
          setShowModal(false);
          GetUserList();
          setFormData({
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            password: "password123",
            userRoleId: 0,

            status: "",
            ProfileImage: ''
          })
          setSkills([])
          setErrors({});
          setLoading(false)
        }
        showSuccess("User created successfully!");
      }
      setShowModal(false);
      GetUserList();
    } catch (err: any) {
      console.error("Error creating/updating user:", err);
    } finally {
      setLoadingModelButton(false);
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

      const response = await apiService.getUsers(filters);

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
      const response = await apiService.getUserRoles(user?.userRoleName === "TenantAdmin" ? 8 : 7);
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

  const askDeleteUser = (userId: number) => {
    setDeleteUserId(userId);
    setOpenUserDeleteModal(true);
  };

  const handleDeleteUser = async (userId: number) => {
    if (!deleteUserId) return;
    setLoadingDelete(true);
    try {
      console.log("Deleting user:", userId);
      await apiService.deleteUser(userId);

      // ✅ update UI (e.g., refresh list or remove from state)
      // setUsers((prev) => prev.filter((u) => u.id !== userId));
      showSuccess("User deleted successfully!");
      GetUserList();
      setLoadingDelete(false);
    } catch (err: any) {
      console.error("Error deleting user:", err);
      // toast.error("Failed to delete user");
      showError("Failed to delete user. Please try again.");
      setLoadingDelete(false);
    } finally {
      setOpenUserDeleteModal(false);
    }
  };

  useEffect(() => {
    if (state) {
      if (state?.query !== undefined) setDebouncedSearch(state.query);
      if (state?.query !== undefined) setSearchTerm(state.query);
      if (state?.status !== undefined) setStatusFilter(state.status);
    }
  }, [state]);

  useEffect(() => {
    GetCategroiesList();
    GetUserRoleList();
    GetUserStatusList();
  }, []);

  const RoleId = user?.userRoleName === "TenantAdmin" ? 12 : 3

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

  const isAdminDAta =
    user?.userRoleName === "TenantAdmin" ||
    user?.userRoleName === "SuperAdmin";
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Staff Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Manage system staffs and their permissions
          </p>
        </div>

        <button
          onClick={handleAddUser}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center justify-center text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Staff
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-4">
        <ModuleStatsTabs moduleId={3} />
      </div>

      {/* Loader */}
      {loading ? (
        <TableSkeleton />
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm mt-4 overflow-hidden">
          {/* Filters */}
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              {/* Search */}
              <div className="w-full lg:max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700
                bg-white dark:bg-gray-800 dark:text-white
                focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Roles</option>
                  {userRole?.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  {status?.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>

                <button className="w-full sm:w-auto px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700
              text-gray-700 dark:text-white rounded-xl font-medium transition-colors text-sm flex items-center justify-center">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* ================== TABLE (Desktop) ================== */}
          <div className="hidden md:block overflow-x-auto">
            {users?.items?.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    {[
                      { key: "firstName", label: "Staff" },
                      { key: "userRoleName", label: "Role" },
                      { key: "vendorName", label: "Vendor" },
                      { key: "statusName", label: "Status" },
                      { key: "jobsCompleted", label: "Jobs Completed" },
                      { key: "lastLoginAt", label: "Last Login" },
                    ].map((col) => (
                      <th
                        key={col.key}
                        className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none"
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
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {users?.items?.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                      {/* Staff */}
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border border-gray-200 bg-blue-100 text-blue-700 font-semibold">
                            {user.profileImage ? (
                              <img
                                src={`${BASE_URL}/${user.profileImage}`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-sm uppercase">
                                {user?.firstName?.charAt(0)}
                                {user?.lastName?.charAt(0)}
                              </span>
                            )}
                          </div>

                          <div className="ml-4 min-w-0">
                            <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center truncate max-w-xs">
                              <Mail className="w-3 h-3 mr-1 shrink-0" />
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRoleBadge(user.userRoleName)}
                      </td>

                      {/* Vendor */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {user.vendorName}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(user?.statusName)}
                      </td>

                      {/* Jobs Completed */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {user.completedJobs}
                      </td>

                      {/* Last Login */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {user.lastLoginAt
                          ? new Date(user.lastLoginAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => handleViewUser(user)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View User"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleEditUser(user)}
                            className="text-green-600 hover:text-green-900"
                            title="Edit User"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleStatusClick(user)}
                            className="text-yellow-600 hover:text-yellow-800"
                            title="Change status"
                          >
                            <Shuffle className="w-4 h-4" />
                          </button>

                          {user.isLocked ? (
                            <button
                              className="text-yellow-600 hover:text-yellow-800"
                              title="Unlock User"
                              onClick={() => handleConfirm(user, "lock")}
                            >
                              <Unlock className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              className="text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white"
                              title="Lock User"
                              onClick={() => handleConfirm(user, "unlock")}
                            >
                              <Lock className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            onClick={() => askDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
                <Users className="w-7 h-7 mb-2" />
                <p className="text-sm">No Staff found</p>
              </div>
            )}
          </div>

          {/* ================== MOBILE CARD LIST ================== */}
          <div className="block md:hidden">
            {users?.items?.length > 0 ? (
              <div className="p-3 space-y-4">
                {users?.items?.map((user) => (
                  <div
                    key={user.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
                  >
                    {/* Card Body */}
                    <div className="p-4">
                      {/* Top Row */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center border border-gray-200 bg-blue-100 text-blue-700 font-semibold shrink-0">
                            {user.profileImage ? (
                              <img
                                src={`${BASE_URL}/${user.profileImage}`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-sm uppercase">
                                {user?.firstName?.charAt(0)}
                                {user?.lastName?.charAt(0)}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {user.firstName} {user.lastName}
                            </p>

                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center truncate mt-1">
                              <Mail className="w-3.5 h-3.5 mr-1 shrink-0" />
                              <span className="truncate">{user.email}</span>
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {getStatusBadge(user?.statusName)}
                        </div>
                      </div>

                      {/* Quick Info */}
                      <div className="grid grid-cols-2 gap-3 mt-4">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Role
                          </p>
                          <div className="mt-1">
                            {getRoleBadge(user.userRoleName)}
                          </div>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Vendor
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-1 truncate">
                            {user.vendorName || "N/A"}
                          </p>
                        </div>
                      </div>

                      {/* Jobs + Last Login */}
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Jobs Completed
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                            {user.completedJobs}
                          </p>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Last Login
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                            {user.lastLoginAt
                              ? new Date(user.lastLoginAt).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between">
                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        {/* {user.isLocked ? (
                      <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300">
                        Locked
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        Active
                      </span>
                    )} */}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleEditUser(user)}
                          className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleStatusClick(user)}
                          className="p-2 rounded-xl bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-900/50 transition"
                          title="Status"
                        >
                          <Shuffle className="w-4 h-4" />
                        </button>

                        {user.isLocked ? (
                          <button
                            onClick={() => handleConfirm(user, "lock")}
                            className="p-2 rounded-xl bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-900/50 transition"
                            title="Unlock"
                          >
                            <Unlock className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleConfirm(user, "unlock")}
                            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                            title="Lock"
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => askDeleteUser(user.id)}
                          className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
                <Users className="w-7 h-7 mb-2" />
                <p className="text-sm">No Staff found</p>
              </div>
            )}
          </div>

          {/* ================== PAGINATION ================== */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-4">
            <div className="hidden sm:block text-sm text-gray-700 dark:text-gray-300">
              Showing{" "}
              <span className="font-medium">
                {(pageNumber - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(pageNumber * pageSize, totalCount)}
              </span>{" "}
              of <span className="font-medium">{totalCount}</span> results
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
              <button
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={pageNumber === 1}
                className="px-3 py-2 rounded-xl border text-sm font-medium
              border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200
              hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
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
                      className={`px-3 py-2 rounded-xl text-sm font-medium ${pageNumber === num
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
                    prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
                  )
                }
                disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                className="px-3 py-2 rounded-xl border text-sm font-medium
              border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200
              hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                Next
              </button>

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageNumber(1);
                  setPageSize(Number(e.target.value));
                }}
                className="px-3 py-2 rounded-xl border text-sm
              border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 text-gray-700 dark:text-white"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* ================= CONFIRM LOCK/UNLOCK MODAL ================= */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-sm p-6 text-center relative animate-fadeIn border border-gray-200 dark:border-gray-700">
            <button
              onClick={handleCloseModal}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              {confirmModal.action === "lock" ? "Lock User?" : "Unlock User?"}
            </h2>

            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {confirmModal?.action}
              </span>{" "}
              this user:{" "}
              <span className="font-medium text-blue-600">
                {confirmModal?.user?.firstName} {confirmModal?.user?.lastName}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                onClick={handleAction}
                className={`px-4 py-2 rounded-xl text-white ${confirmModal.action === "lock"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-600 hover:bg-green-700"
                  }`}
              >
                {confirmModal.action === "lock" ? "Lock" : "Unlock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE MODAL ================= */}
      {openUserDeleteModal && deleteUserId !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              🗑️ Delete User
            </h2>

            <p className="mt-4 text-gray-600 dark:text-gray-300">
              Are you sure you want to delete this user? This action cannot be
              undone.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
              <button
                onClick={() => setOpenUserDeleteModal(false)}
                disabled={loadingDelete}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={() => handleDeleteUser(deleteUserId)}
                disabled={loadingDelete}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {loadingDelete && (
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
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4l3-3-3-3v4a12 12 0 00-12 12h4z"
                    />
                  </svg>
                )}
                {loadingDelete ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= STATUS CHANGE MODAL ================= */}
      {openStatusModal && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full max-w-sm p-6 relative border border-gray-200 dark:border-gray-700">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 dark:hover:text-white"
              onClick={() => setOpenStatusModal(false)}
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Change Status for{" "}
              <span className="text-blue-600">{selectedUser.name}</span>
            </h2>

            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">
              Select Status
            </label>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2
          bg-white dark:bg-gray-800 dark:text-white
          focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {status?.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>

            <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
              <button
                onClick={() => setOpenStatusModal(false)}
                className="w-full sm:w-auto px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusAction}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= USER MODAL (VIEW/EDIT/ADD) ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-3">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full md:w-3/4 lg:w-2/3 max-h-[92vh] flex flex-col relative overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                {modalType === "add"
                  ? "Add New Staff"
                  : modalType === "edit"
                    ? "Edit Staff"
                    : "Staff Details"}
              </h3>

              <button
                onClick={() => { setShowModal(false), setErrors({}) }}
                className="w-10 h-10 rounded-xl flex items-center justify-center
            text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 relative">
              {/* Loading Overlay */}
              {loadingModel && (
                <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex flex-col items-center justify-center z-50">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="mt-3 text-gray-700 dark:text-gray-200 text-sm font-medium">
                    Loading staff details...
                  </p>
                </div>
              )}

              {/* View Mode */}
              {modalType === "view" ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Name
                      </label>
                      <p className="mt-1 text-sm text-gray-900 dark:text-white">
                        {selectedUser?.firstName} {selectedUser?.lastName}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Email
                      </label>
                      <p className="mt-1 text-sm text-gray-900 dark:text-white">
                        {selectedUser?.email}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Phone
                      </label>
                      <p className="mt-1 text-sm text-gray-900 dark:text-white">
                        {selectedUser?.phone}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Role
                      </label>
                      <div className="mt-1">
                        {getRoleBadge(selectedUser?.userRoleName)}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Vendor
                      </label>
                      <p className="mt-1 text-sm text-gray-900 dark:text-white">
                        {selectedUser?.vendorName}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Status
                      </label>
                      <div className="mt-1">
                        {getStatusBadge(selectedUser?.statusName)}
                      </div>
                    </div>

                    {skills && skills?.length > 0 && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Skills
                        </label>

                        <div className="mt-3 flex space-x-6 overflow-x-auto no-scrollbar">
                          {Object.entries(
                            skills.reduce((acc, skill) => {
                              if (!acc[skill.categoryName])
                                acc[skill.categoryName] = [];
                              acc[skill.categoryName].push(skill);
                              return acc;
                            }, {})
                          ).map(([categoryName, skillList]) => (
                            <div key={categoryName} className="min-w-[220px]">
                              <p className="font-semibold text-gray-900 dark:text-white mb-2">
                                {categoryName}
                              </p>
                              <ul className="list-disc list-inside space-y-1">
                                {skillList.map((skill) => (
                                  <li
                                    key={skill.id}
                                    className="text-gray-600 dark:text-gray-300 text-sm"
                                  >
                                    {skill.name}{" "}
                                    {skill.certificationRequired
                                      ? "(Cert. Required)"
                                      : ""}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Form Mode (Same logic)
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Profile Image */}
                  <div className="flex flex-col items-center relative">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Profile Image
                    </label>

                    <div className="w-24 h-24 relative">
                      {formData.profileImage ? (
                        <img
                          src={
                            formData.profileImage
                              ? formData.profileImage instanceof File
                                ? URL.createObjectURL(formData.profileImage)
                                : `${BASE_URL}/${formData.profileImage}`
                              : "https://static.vecteezy.com/system/resources/thumbnails/001/840/618/small/picture-profile-icon-male-icon-human-or-people-sign-and-symbol-free-vector.jpg"
                          }
                          alt="Profile Preview"
                          className="w-full h-full object-cover rounded-full border border-gray-200"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-500">
                          No Image
                        </div>
                      )}

                      <label
                        htmlFor="profileImage"
                        className="absolute top-0 right-0 bg-white dark:bg-gray-700 p-2 rounded-full cursor-pointer border border-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 -translate-x-1/4 translate-y-1/4"
                      >
                        <PencilIcon className="w-4 h-4 text-gray-700 dark:text-white" />
                      </label>
                    </div>

                    <input
                      id="profileImage"
                      type="file"
                      accept="image/*"
                     onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFormData({
                            ...formData,
                            ProfileImage: e.target.files[0],
                          });
                          setErrors((prev) => ({ ...prev, ProfileImage: "" }));
                        }
                      }}
                      className="hidden"
                    />
                    {errors.ProfileImage && <p className="text-red-500 text-sm">{errors.ProfileImage}</p>}
                  </div>

                  {/* Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        First Name
                      </label>
                      <input
                        name="firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => {
                          setFormData({ ...formData, firstName: e.target.value });
                          setErrors((prev) => ({ ...prev, firstName: "" }));
                        }}
                        className={`mt-1 block w-full rounded-xl px-3 py-2 border dark:bg-gray-800 dark:text-white
                      ${errors.firstName
                            ? "border-red-500"
                            : "border-gray-300 dark:border-gray-700"
                          }`}
                      />
                      {errors.firstName && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.firstName}
                        </p>
                      )}
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Last Name
                      </label>
                      <input
                        name="lastName"
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => {
                          setFormData({ ...formData, lastName: e.target.value });
                          setErrors((prev) => ({ ...prev, lastName: "" }));
                        }}
                        className={`mt-1 block w-full rounded-xl px-3 py-2 border dark:bg-gray-800 dark:text-white
                      ${errors.lastName
                            ? "border-red-500"
                            : "border-gray-300 dark:border-gray-700"
                          }`}
                      />
                      {errors.lastName && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.lastName}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Email
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          setErrors((prev) => ({ ...prev, email: "" }));
                        }}
                        className={`mt-1 block w-full rounded-xl px-3 py-2 border dark:bg-gray-800 dark:text-white
                      ${errors.email
                            ? "border-red-500"
                            : "border-gray-300 dark:border-gray-700"
                          }`}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Phone
                      </label>
                      <input
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          setErrors((prev) => ({ ...prev, phone: "" }));
                        }}
                        className={`mt-1 block w-full rounded-xl px-3 py-2 border dark:bg-gray-800 dark:text-white
                      ${errors.phone
                            ? "border-red-500"
                            : "border-gray-300 dark:border-gray-700"
                          }`}
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                      )}
                    </div>

                    {/* Role */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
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
                        className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white"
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
                    {modalType !== "edit" ? (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                          Status
                        </label>
                        <select
                          value={formData.status || "active"}
                          onChange={(e) =>
                            setFormData({ ...formData, status: e.target.value })
                          }
                          className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                      bg-white dark:bg-gray-800 dark:text-white"
                        >
                          <option value="">select</option>
                          {status?.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      ""
                    )}




                  </div>

                  {/* Skills */}
                  {formData.userRoleId !== 14 &&
                    skills &&
                    skills?.length > 0 ? (<div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Skills
                      </label>

                      <div className="flex flex-wrap gap-3">
                        {skills?.map((skill) => {
                          const selected = (formData.skills ?? []).find(
                            (s) => Number(s.id) === Number(skill.id)
                          );

                          return (
                            <div
                              key={`${skill?.id}-${formData.skills?.length || 0}`}
                              className="flex flex-col sm:flex-row items-start sm:items-center gap-2 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-white dark:bg-gray-800 dark:text-white"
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
                                          (s) => Number(s.id) !== Number(skill.id)
                                        ),
                                      }));
                                    }

                                    setErrors((prev) => ({
                                      ...prev,
                                      skills: "",
                                    }));
                                  }}
                                />
                                <span className="text-sm">{skill.name}</span>
                              </label>

                              {selected && (
                                <select
                                  value={selected.level ?? ""}
                                  onChange={(e) => {
                                    const selectedLevelId = Number(e.target.value);

                                    const updatedSkills = (formData.skills || []).map(
                                      (s) =>
                                        Number(s.id) === Number(skill.id)
                                          ? {
                                            ...s,
                                            level: selectedLevelId,
                                            levelName:
                                              SkillLevel.find(
                                                (lvl) => lvl.id === selectedLevelId
                                              )?.name || "",
                                          }
                                          : s
                                    );

                                    setFormData({
                                      ...formData,
                                      skills: updatedSkills,
                                    });
                                  }}
                                  className="border border-gray-300 dark:border-gray-700 rounded-xl px-2 py-1 bg-white dark:bg-gray-800 dark:text-white"
                                >
                                  <option value="">Level</option>
                                  {SkillLevel.map((level) => (
                                    <option key={level.id} value={level.id}>
                                      {level.name}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          );
                        })}

                        {errors.skills && (
                          <p className="text-red-500 text-xs mt-2">
                            {errors.skills}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    ""
                  )}
                </form>
              )}
            </div>

            {/* Footer (Sticky) */}
            {modalType !== "view" && (
              <div className="flex flex-col sm:flex-row justify-end gap-3 px-4 sm:px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky bottom-0">
                <button
                  type="button"
                  onClick={() => { setShowModal(false), setErrors({}) }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700
              text-gray-700 dark:text-white bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                  disabled={loadingButton}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loadingButton}
                  className={`w-full sm:w-auto px-4 py-2 flex items-center justify-center gap-2 rounded-xl text-white ${loadingButton
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                  {loadingButton ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : modalType === "add" ? (
                    "Add Staff"
                  ) : (
                    "Update Staff"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>

  );
};

export default UserManagement;
