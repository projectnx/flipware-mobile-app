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
  Pencil,
  Headphones,
  PencilIcon,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { SkillLevel } from "../../services/utils";
import { useAuth } from "../../contexts/AuthContext";
import * as Yup from "yup";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";

const UserManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategory] = useState<any[]>([])
  const [vendor, setVendor] = useState<any>([])
  const [userRole, setUserRole] = useState<any>([])
  const [loading, setLoading] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [skills, setSkills] = useState([]);
  const { user, isLoading } = useAuth();
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [status, setStatus] = useState([])
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [SkillLevel, setLevel] = useState([])

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "password123",
    userRoleId: 0,
    userType: 0,
    vendorId: 0,
    serviceCategories: [],
    skills: [],   // ✅ Always an array
    status: "",
    ProfileImage: ''
  });


  const emailRegex =
    /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,255}\.[a-zA-Z]{2,}$/;

  const phoneRegex =
    /^\+(?:[1-9]\d{0,3})(?:[\s-]?\d){6,19}$/; // + mandatory, max 20 digits

  const userSchema = Yup.object().shape({
    ProfileImage: Yup.mixed()
      .required("Profile image is required")
      .test("fileOrUrl", "Invalid image format or URL", (value) => {
        if (!value) return false;

        // ✅ Case 1: Existing uploaded image (string URL or relative path)
        if (typeof value === "string") {
          // Allow full URLs or relative paths ending with image extensions
          return /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(value);
        }

        // ✅ Case 2: Newly uploaded file (object)
        if (value instanceof File) {
          return value.type.startsWith("image/");
        }

        return false;
      })
      .test("fileSize", "File size must be less than 2MB", (value) => {
        // Skip size check for existing URL or relative path
        if (typeof value === "string") return true;

        // Only check size for new uploaded files
        return value && value.size <= 2 * 1024 * 1024;
      }),

    firstName: Yup.string().trim().required("First Name is required"),
    lastName: Yup.string().trim().required("Last Name is required"),
    email: Yup.string()
      .matches(emailRegex, "Invalid email")
      .required("Email is required"),

    phone: Yup.string()
      .matches(
        phoneRegex,
        "Phone must include country code"
      )
      .required("Phone is required"),

    userRoleId: Yup.number()
      .typeError("Role is required")
      .moreThan(0, "Role is required")
      .required("Role is required"),

    status: Yup.number()
      .oneOf([1, 2, 3], "Invalid status") // 1=active, 2=inactive, 3=suspended
      .required("Status is required"),


    serviceCategories: Yup.array()
      .transform((value) => (Array.isArray(value) ? value : [])) // ensure array
      .of(Yup.number())
      .min(1, "At least one category is required")
      .required("Category is required"),


    // ---------- Skills ----------
    skills: Yup.array()
      .transform((value) => (Array.isArray(value) ? value : []))
      .of(
        Yup.object().shape({
          id: Yup.number().required(),
          skillName: Yup.string().required(),
          level: Yup.number()
            .typeError("Please select level for all selected skills")
            .required("Please select level for all selected skills"),
        })
      )
      .min(1, "At least one skill is required")
      .required("Skills are required"),

  });

  useEffect(() => {
    if (formData.ProfileImage instanceof File) {
      const url = URL.createObjectURL(formData.ProfileImage);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (typeof formData.ProfileImage === "string" && formData.ProfileImage !== "") {
      setPreviewUrl(formData.ProfileImage);
    } else {
      setPreviewUrl(null);
    }
  }, [formData.ProfileImage]);

  console.log("formData", formData)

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
      VendorId: user?.vendorId
    });
  };

  const getRoleBadge = (role: string) => {
    const roleConfig: Record<string, {
      color: string;
      icon: any;
      text: string;
    }> = {
      "SuperAdmin": {
        color: "bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-100",
        icon: Shield,
        text: "Super Admin",
      },
      "VendorAdmin": {
        color: "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
        icon: UserCheck,
        text: "Vendor Admin",
      },
      "Third-PartyVendorAdmin": {
        color: "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100",
        icon: UserCheck,
        text: "Third-Party Vendor Admin",
      },
      Client: {
        color: "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100",
        icon: User,
        text: "Client",
      },
      Customer: {
        color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-700 dark:text-emerald-100",
        icon: User,
        text: "Customer",
      },
      "FieldTechnician": {
        color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
        icon: Wrench,
        text: "Field Technician",
      },
      Dispatcher: {
        color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100",
        icon: ClipboardCheck,
        text: "Dispatcher",
      },
      Supervisor: {
        color: "bg-pink-100 text-pink-800 dark:bg-pink-700 dark:text-pink-100",
        icon: Users,
        text: "Supervisor",
      },
      "TeamLead": {
        color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-700 dark:text-indigo-100",
        icon: Users,
        text: "Team Lead",
      },
      "OfficeAdmin": {
        color: "bg-teal-100 text-teal-800 dark:bg-teal-700 dark:text-teal-100",
        icon: Briefcase,
        text: "Office Admin",
      },
      "FinanceAdmin": {
        color: "bg-orange-100 text-orange-800 dark:bg-orange-700 dark:text-orange-100",
        icon: FileCheck,
        text: "Finance Admin",
      },
      "TrainingCoordinator": {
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
      "CallCenterSupport": {
        color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-700 dark:text-indigo-100",
        icon: Headphones,
        text: "Call Center Support",
      },
    };

    const config = roleConfig[role];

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
      userType: 0,
      vendorId: 0,
      serviceCategories: [],
      skills: [],   // ✅ Always an array
      status: "",
      ProfileImage: ''
    })
    setErrors({})
    setShowModal(true);
  };

  const handleEditUser = async (user: any) => {
    setModalType("edit");
    setShowModal(true);    // ✅ open modal immediately
    setLoadingModel(true);      // ✅ show loader in modal

    try {
      // fetch latest user details
      const response = await apiService.getUserById(user?.id);
      await GetSkillBycategroy(response?.data?.categories?.map((e) => e?.id))
      const data = response?.data ?? user;

      setSelectedUser(data);
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
        password: "password123", // don’t overwrite existing password
        userRoleId: data.userRoleId || 0,
        userType: data.userType || 1,
        vendorId: data.vendorId || 0,
        serviceCategories: data.categories?.length ? [data.categories[0].id] : [],
        ProfileImage: data?.profileImage,
        skills: data.skills || [],
        status: data.status,
      });
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false);   // ✅ stop loader
    }
  };

  const handleViewUser = async (user: any) => {
    setModalType("view");
    setShowModal(true);   // ✅ open modal immediately
    setLoadingModel(true);     // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getUserById(user?.id);
      const data = response?.data ?? user;

      setSelectedUser(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false);   // ✅ stop loader
    }
  };

  const GetSkillLevelList = async () => {

    try {
      const response = await apiService.getSkillLevels();
      setLevel(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await userSchema.validate(formData, { abortEarly: false });

      const fd = new FormData();

      // append all simple fields
      fd.append("firstName", formData.firstName);
      fd.append("lastName", formData.lastName);
      fd.append("email", formData.email);
      fd.append("phone", formData.phone);
      fd.append("password", formData.password);
      fd.append("userRoleId", formData?.userRoleId);
      fd.append("userType", 3);
      fd.append("vendorId", String(user?.vendorId || 0));
      // fd.append("tenantId", formData.status);
      fd.append("status", formData.status);

      // arrays (convert to JSON for backend)
      formData.serviceCategories.forEach((catId) => {
        fd.append("serviceCategories", String(catId));
      });

      if (formData?.skills?.length) {
        const skillsPayload = formData.skills.map((skill) => ({
          id: Number(skill.id),
          skillName: skill.skillName,
          level: Number(skill.level),
          levelName: skill.levelName,
        }));

        fd.append("skills", JSON.stringify(skillsPayload));
      }

      // file
      if (formData.ProfileImage) {
        fd.append("ProfileImage", formData.ProfileImage);
      }

      if (selectedUser?.id) {
        await apiService.updateUser(selectedUser.id, fd);
        showSuccess("User updated successfully!");
      } else {
        await apiService.createUser(fd);
        showSuccess("User created successfully!");
      }

      setShowModal(false);
      GetUserList();
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "password123",
        userRoleId: 0,
        userType: 0,
        vendorId: 0,
        serviceCategories: [],
        skills: [],   // ✅ Always an array
        status: "",
        ProfileImage: ''
      })
      setErrors({});
    } catch (err: any) {
      if (err.inner) {
        const validationErrors: Record<string, string> = {};
        err.inner.forEach((e: any) => {
          if (e.path) validationErrors[e.path] = e.message;
        });
        setErrors(validationErrors);
      } else {
        showError(err?.response?.data?.message || "Failed to save user");
      }
    } finally {
      setLoading(false);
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


  const GetSkillList = async () => {
    try {
      const response = await apiService.getSkillBycategoryId(formData.serviceCategories);
      console.log("User List:", response?.data);
      setSkills(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetSkillBycategroy = async (ids) => {

    try {
      const response = await apiService.getSkillBycategoryId(ids);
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

  const GetVendorList = async () => {
    try {
      const response = await apiService.getVendors();
      console.log("User List:", response?.data);
      setVendor(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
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
      GetUserList()
    } catch (err: any) {
      console.error("Error deleting user:", err);
      // toast.error("Failed to delete user");
      showError("Failed to delete user. Please try again.");
    }
  };

  const GetUserRoleList = async () => {
    try {
      const response = await apiService.getUserRolesVendor();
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
      console.log("User ROle List:", response);
      setStatus(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };


  useEffect(() => {
    GetUserList({
      UserRoleId: roleFilter !== "all" ? roleFilter : undefined,
      Status: statusFilter !== "all" ? statusFilter : undefined,
      Search: debouncedSearch || undefined,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
      VendorId: user?.vendorId
    });
  }, [roleFilter, statusFilter, debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder, user?.vendorId]);


  useEffect(() => {
    GetSkillLevelList()
    GetCategroiesList()
    GetVendorList()
    GetUserRoleList()
    GetUserStatusList()
  }, []);

  useEffect(() => {

    if (formData.serviceCategories?.length > 0) {

      GetSkillList()
    }
  }, [formData]);
  console.log("errors", errors)
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-4 sm:p-0 shadow-sm sm:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* Title Section */}
          <div className="space-y-1">
            <h1 className="text-lg sm:text-2xl font-semibold text-gray-900">
              Staff Management
            </h1>
            <p className="text-xs sm:text-base text-gray-500">
              Manage system staffs and their permissions
            </p>
          </div>

          {/* Action Button */}
          <button
            onClick={handleAddUser}
            className="
        w-full sm:w-auto
        bg-blue-600 hover:bg-blue-700
        text-white
        px-5 py-2.5
        rounded-xl
        flex items-center justify-center
        gap-2
        shadow-md
        active:scale-95
        transition
      "
          >
            <Plus className="w-4 h-4" />
            <span className="font-medium">Add Staff</span>
          </button>

        </div>
      </div>



      <ModuleStatsTabs moduleId={3} />

      {/* Filters and Search */}
      {loading ? (
        // Loader
        <TableSkeleton />
      ) : (<div className="card">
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
                  className="w-full pl-10 pr-4 py-2 dark:text-white dark:bg-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                  )
                }


                )}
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
                  )
                }


                )}
              </select>
              <button className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors text-sm flex items-center">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="table-container">
          {users?.items?.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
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
                {users?.items && users?.items?.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border border-gray-300 bg-blue-100 text-blue-600 font-medium">
                          {user.profileImage ? (
                            <img
                              src={
                                `${BASE_URL}/${user.profileImage}`
                              }
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-semibold uppercase">
                              {user?.firstName?.charAt(0)}
                              {user?.lastName?.charAt(0)}
                            </span>
                          )}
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
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.userRoleName)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.vendorName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user?.statusName)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.completedJobs}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : " N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>) : (
            // 🔹 Empty State
            <div className="flex flex-col items-center justify-center py-10 text-gray-500">
              <Users className="w-6 h-6 mb-2" />
              <p className="text-sm">No Sttaf found</p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
          {/* Left side: Showing entries */}
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{(pageNumber - 1) * pageSize + 1}</span>
              {" "}to <span className="font-medium">
                {Math.min(pageNumber * pageSize, totalCount)}
              </span>{" "}of <span className="font-medium">{totalCount}</span> results
            </p>
          </div>

          {/* Right side: Pagination Controls */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
              disabled={pageNumber === 1}
              className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                  border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
            >
              Prev
            </button>

            {/* Page numbers */}
            {Array.from({ length: Math.ceil(totalCount / pageSize) }, (_, i) => i + 1)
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
              className="ml-3 px-3 py-2 border rounded-md text-sm  dark:text-white dark:bg-gray-700"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </div>
        </div>
      </div>)}

      {/* User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col">

            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "add"
                  ? "Add New Staff"
                  : modalType === "edit"
                    ? "Edit Staff"
                    : "Staff Details"}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false), setErrors({}), setFormData({
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: "",
                    password: "password123",
                    userRoleId: 0,
                    userType: 0,
                    vendorId: 0,
                    serviceCategories: [],
                    skills: [],   // ✅ Always an array
                    status: "",
                    ProfileImage: ''
                  })
                }}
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
                  <p className="mt-3 text-gray-700 text-sm font-medium">Loading staff details...</p>
                </div>
              )}

              {modalType === "view" ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedUser?.firstName} {selectedUser?.lastName}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedUser?.email}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Phone
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedUser?.phone}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Role
                      </label>
                      <div className="mt-1">
                        {getRoleBadge(selectedUser?.userRoleName)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Vendor
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {selectedUser?.vendorName}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <div className="mt-1">
                        {getStatusBadge(selectedUser?.statusName)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex flex-col items-center relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Profile Image</label>

                    {/* Circular preview */}
                    <div className="w-24 h-24 relative">
                      {formData.ProfileImage ? (
                        <img
                          src={
                            formData.ProfileImage
                              ? formData.ProfileImage instanceof File
                                ? URL.createObjectURL(formData.ProfileImage) // File object
                                : `${BASE_URL}/${formData.ProfileImage}` // existing URL string
                              : "/https://static.vecteezy.com/system/resources/thumbnails/001/840/618/small/picture-profile-icon-male-icon-human-or-people-sign-and-symbol-free-vector.jpg" // fallback placeholder
                          }
                          alt="Profile Preview"
                          className="w-full h-full object-cover rounded-full border border-gray-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-gray-500">
                          No Image
                        </div>
                      )}

                      {/* Pencil icon overlay at top-right */}
                      <label
                        htmlFor="profileImage"
                        className="absolute top-0 right-0 bg-white dark:bg-gray-700 p-1 rounded-full cursor-pointer border border-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 -translate-x-1/4 translate-y-1/4"
                      >
                        <PencilIcon className="w-4 h-4 text-gray-700 dark:text-white" />
                      </label>
                    </div>

                    {/* Hidden file input */}
                    <input
                      id="profileImage"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFormData({ ...formData, ProfileImage: e.target.files[0] });
                        }
                      }}
                      className="hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                    {/* First Name */}
                    <div>

                      <label className="block text-sm font-medium text-gray-700">First Name</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, firstName: value });
                          try {
                            await userSchema.validateAt("firstName", { ...formData, firstName: value });
                            setErrors((prev) => ({ ...prev, firstName: "" }));
                          } catch (err: any) {
                            setErrors((prev) => ({ ...prev, firstName: err.message }));
                          }
                        }}
                        className={`mt-1 block w-full border rounded-md px-3 py-2 dark:text-white dark:bg-gray-900 ${errors.firstName ? "border-red-500" : "border-gray-300 dark:text-white dark:bg-gray-900"
                          }`}
                      />
                      {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Last Name</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, lastName: value });
                          try {
                            await userSchema.validateAt("lastName", { ...formData, lastName: value });
                            setErrors((prev) => ({ ...prev, lastName: "" }));
                          } catch (err: any) {
                            setErrors((prev) => ({ ...prev, lastName: err.message }));
                          }
                        }}
                        className={`mt-1 block w-full border rounded-md px-3 py-2 dark:text-white dark:bg-gray-900 ${errors.lastName ? "border-red-500" : "border-gray-300 dark:text-white dark:bg-gray-900"
                          }`}
                      />
                      {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, email: value });
                          try {
                            await userSchema.validateAt("email", { ...formData, email: value });
                            setErrors((prev) => ({ ...prev, email: "" }));
                          } catch (err: any) {
                            setErrors((prev) => ({ ...prev, email: err.message }));
                          }
                        }}
                        className={`mt-1 block w-full border rounded-md px-3 py-2 dark:text-white dark:bg-gray-900 ${errors.email ? "border-red-500" : "border-gray-300 dark:text-white dark:bg-gray-900"
                          }`}
                      />
                      {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, phone: value });
                          try {
                            await userSchema.validateAt("phone", { ...formData, phone: value });
                            setErrors((prev) => ({ ...prev, phone: "" }));
                          } catch (err: any) {
                            setErrors((prev) => ({ ...prev, phone: err.message }));
                          }
                        }}
                        className={`mt-1 block w-full border rounded-md px-3 py-2 dark:text-white dark:bg-gray-900 ${errors.phone ? "border-red-500" : "border-gray-300 dark:text-white dark:bg-gray-900"
                          }`}
                      />
                      {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
                    </div>

                    {/* Role */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Role</label>
                      <select
                        value={formData.userRoleId}
                        onChange={async (e) => {
                          const value = Number(e.target.value);
                          setFormData({ ...formData, userRoleId: value });
                          try {
                            await userSchema.validateAt("userRoleId", { ...formData, userRoleId: value });
                            setErrors((prev) => ({ ...prev, userRoleId: "" }));
                          } catch (err: any) {
                            setErrors((prev) => ({ ...prev, userRoleId: err.message }));
                          }
                        }}
                        className={`mt-1 block w-full border rounded-md px-3 py-2 dark:text-white dark:bg-gray-900 ${errors.userRoleId ? "border-red-500" : "border-gray-300 dark:text-white dark:bg-gray-900 "
                          }`}
                      >
                        <option value={0}>Select Role</option>
                        {userRole?.map((role: any) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                      {errors.userRoleId && <p className="text-red-500 text-sm">{errors.userRoleId}</p>}
                    </div>

                    {/* Status */}
                    {modalType !== "edit" ? <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={formData.status}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, status: value });
                          try {
                            await userSchema.validateAt("status", { ...formData, status: value });
                            setErrors((prev) => ({ ...prev, status: "" }));
                          } catch (err: any) {
                            setErrors((prev) => ({ ...prev, status: err.message }));
                          }
                        }}
                        className={`mt-1 block w-full border rounded-md px-3 py-2 dark:text-white dark:bg-gray-900 ${errors.status ? "border-red-500" : "border-gray-300 dark:text-white dark:bg-gray-900"
                          }`}
                      >
                        <option value={0}>
                          select
                        </option>{status?.map((role) => {
                          return (

                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          )
                        }


                        )}
                      </select>
                      {errors.status && <p className="text-red-500 text-sm">{errors.status}</p>}
                    </div> : ""}

                    {/* Category */}
                    <div className="">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>

                      {/* DROPDOWN WRAPPER */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                          className="w-full flex justify-between items-center border p-2 rounded-md bg-white dark:bg-gray-700 dark:text-white"
                        >
                          <span>
                            {formData.serviceCategories?.length
                              ? `${formData.serviceCategories.length} selected`
                              : "Select Categories"}
                          </span>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>

                        {showCategoryDropdown && (
                          <div className="absolute z-50 mt-2 w-full bg-white dark:bg-gray-700 border rounded-lg shadow-lg p-3 max-h-72 overflow-y-auto">

                            {/* SEARCH BOX */}
                            <input
                              type="text"
                              placeholder="Search..."
                              value={categorySearch}
                              onChange={(e) => setCategorySearch(e.target.value)}
                              className="w-full mb-2 px-2 py-1 rounded border dark:bg-gray-600 dark:text-white"
                            />

                            {/* FILTERED CHECKBOXES */}
                            {categories
                              .filter((c) =>
                                c.name.toLowerCase().includes(categorySearch.toLowerCase())
                              )
                              .map((cat) => {
                                const checked = formData.serviceCategories?.includes(Number(cat.id));

                                return (
                                  <label key={cat.id} className="flex items-center gap-2 py-1 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => {
                                        const catId = Number(cat.id);

                                        const currentCategories = Array.isArray(formData.serviceCategories)
                                          ? formData.serviceCategories
                                          : [];

                                        const updated = checked
                                          ? currentCategories.filter((x) => x !== catId)
                                          : [...currentCategories, catId];

                                        setFormData((prev) => ({
                                          ...prev,
                                          serviceCategories: updated
                                        }));
                                        setErrors((prev) => ({ ...prev, serviceCategories: "" }));

                                      }}

                                      className="h-4 w-4"
                                    />
                                    <span>{cat.name}</span>
                                  </label>
                                );
                              })}


                          </div>
                        )}


                      </div>

                      {/* SELECTED TAGS */}
                      {formData.serviceCategories?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {formData.serviceCategories.map((id) => {
                            const cat = categories.find((c) => c.id === id);
                            return (
                              <span
                                key={id}
                                className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                              >
                                {cat?.name}
                              </span>
                            );
                          })}
                        </div>
                      )}
                      {errors.serviceCategories && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.serviceCategories}
                        </p>
                      )}
                    </div>
                  </div>
                  {/* Skills */}
                  {skills && skills?.length > 0 ? <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
                    <div className="flex flex-wrap gap-3">

                      {skills?.map((skill) => {
                        // Find if this skill is selected; do NOT use fallback object
                        const selected = (formData.skills ?? []).find(
                          (s) => Number(s.id) === Number(skill.id)
                        );


                        return (
                          <div
                            key={`${skill?.id}-${formData.skills?.length || 0}`}
                            className="flex flex-col sm:flex-row items-start sm:items-center gap-2 border rounded-lg px-3 py-2 dark:bg-gray-700 dark:text-white"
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
                                        { id: skill.id, skillName: skill.name, level: 0, levelName: "" },
                                      ],
                                    }));
                                  } else {
                                    setFormData((prev) => ({
                                      ...prev,
                                      skills: (prev.skills || []).filter((s) => Number(s.id) !== Number(skill.id)),
                                    }));
                                  }
                                  setErrors((prev) => ({ ...prev, skills: "" }));

                                }}
                              />
                              <span>{skill.name}</span>
                            </label>

                            {/* Render select ONLY if skill is actually selected */}
                            {selected && (
                              <select
                                value={selected.level ?? ""}
                                onChange={(e) => {
                                  const selectedLevelId = Number(e.target.value);

                                  const updatedSkills = (formData.skills || []).map((s) =>
                                    Number(s.id) === Number(skill.id)
                                      ? {
                                        ...s,
                                        level: selectedLevelId,
                                        levelName:
                                          SkillLevel.find((lvl) => lvl.id === selectedLevelId)?.name ||
                                          "",
                                      }
                                      : s
                                  );

                                  setFormData({ ...formData, skills: updatedSkills });
                                }}
                                className="border border-gray-300 rounded-md px-2 py-1 dark:bg-gray-700 dark:text-white"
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
                  </div> : ""}

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false), setErrors({}),
                          setFormData({
                            firstName: "",
                            lastName: "",
                            email: "",
                            phone: "",
                            password: "password123",
                            userRoleId: 0,
                            userType: 0,
                            vendorId: 0,
                            serviceCategories: [],
                            skills: [],   // ✅ Always an array
                            status: "",
                            ProfileImage: ''
                          })
                      }
                      }
                      className="px-4 py-2 border rounded-md"
                      disabled={loading} // prevent closing while loading if you want
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`px-4 py-2 rounded-md text-white ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
                      disabled={loading}
                    >
                      {loading
                        ? "Loading..."
                        : modalType === "add"
                          ? "Add Staff"
                          : "Update Staff"}
                    </button>
                  </div>

                  {/* Skills - can also add inline validate if schema has it */}

                </form>


              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
