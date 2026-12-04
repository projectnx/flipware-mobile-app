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
  const [loadingButton, setLoadingModelButton] = useState(false);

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
      .test("fileOrUrl", "Invalid image format", (value) => {
        if (!value) return false;

        // ✅ Case 1: Existing image path / URL (string)
        if (typeof value === "string") {
          // allow query params too
          return /\.(jpg|jpeg|png|gif|webp|bmp)(\?.*)?$/i.test(value);
        }

        // ✅ Case 2: New upload (File)
        if (value instanceof File) {
          return value.type?.startsWith("image/");
        }

        return false;
      })
      .test("fileSize", "File size must be less than 2MB", (value) => {
        // ✅ Skip size check for existing image string
        if (!value) return false;
        if (typeof value === "string") return true;

        // ✅ Only validate size for File
        if (value instanceof File) {
          return value.size <= 2 * 1024 * 1024;
        }

        return false;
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
      .transform((value) => (Array.isArray(value) ? value : []))
      .of(
        Yup.object().shape({
          id: Yup.number().required(),
          // optional fields (agar ho to)
          name: Yup.string().nullable()
        })
      )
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
        serviceCategories: data.categories || [],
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
        userType: 0,
        vendorId: 0,
        serviceCategories: [],
        skills: [],   // ✅ Always an array
        status: "",
        ProfileImage: ''
      })
      setSkills([])
      setErrors({});
      setLoadingModelButton(false)
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModelButton(false);   // ✅ stop loader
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



    try {
      await userSchema.validate(formData, { abortEarly: false });

      setLoadingModelButton(true);
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,

        userRoleId: Number(formData?.userRoleId || 0),
        userType: 3,

        vendorId: Number(user?.vendorId || 0),


        status: Number(formData.status || 0),

        // array
        serviceCategories: (formData.serviceCategories || []).map((cat) =>
          Number(cat.id)
        ),

        // array of objects
        skills: (formData?.skills || []).map((skill) => ({
          id: Number(skill.id),
          skillName: skill.skillName,
          level: Number(skill.level),
          levelName: skill.levelName,
        })),
      };

      if (selectedUser?.id) {
        

        const res = await apiService.updateUser(selectedUser?.id, payload);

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
            userType: 0,
            vendorId: 0,
            serviceCategories: [],
            skills: [],   // ✅ Always an array
            status: "",
            ProfileImage: ''
          })
          setSkills([])
          setErrors({});
          setLoadingModelButton(false)
        }
      } else {
        const res = await apiService.createUser(payload);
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
            userType: 0,
            vendorId: 0,
            serviceCategories: [],
            skills: [],   // ✅ Always an array
            status: "",
            ProfileImage: ''
          })
          setSkills([])
          setErrors({});
          setLoadingModelButton(false)
        }
        showSuccess("User created successfully!");
      }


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
      setLoadingModelButton(false)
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
      const categoryIds = (formData.serviceCategories || []).map((cat) =>
        Number(cat.id)
      );

      const response = await apiService.getSkillBycategoryId(categoryIds);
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
      const response = await apiService.getUserRoles(9);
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
    <div className="w-full ">
      {/* ================= HEADER (APK STYLE) ================= */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
            Staff Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage system staffs and their permissions
          </p>
        </div>

        <button
          onClick={handleAddUser}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm active:scale-[0.99] transition"
        >
          <Plus className="w-4 h-4" />
          Add Staff
        </button>
      </div>

      {/* ================= MODULE STATS ================= */}
      <ModuleStatsTabs moduleId={3} />

      {/* ================= FILTERS + LIST ================= */}
      {loading ? (
        <TableSkeleton />
      ) : (
        <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm overflow-hidden">
          {/* ================= FILTER BAR ================= */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex flex-col gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search staff..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="
                  w-full pl-11 pr-4 py-2.5 rounded-2xl
                  bg-gray-50 dark:bg-gray-900
                  border border-gray-200 dark:border-gray-800
                  text-sm text-gray-900 dark:text-white
                  placeholder:text-gray-400
                  focus:outline-none focus:ring-2 focus:ring-blue-500/40
                "
                />
              </div>

              {/* Filters Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="
                  w-full px-3 py-2.5 rounded-2xl
                  bg-gray-50 dark:bg-gray-900
                  border border-gray-200 dark:border-gray-800
                  text-sm text-gray-900 dark:text-white
                  focus:outline-none focus:ring-2 focus:ring-blue-500/40
                "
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
                  className="
                  w-full px-3 py-2.5 rounded-2xl
                  bg-gray-50 dark:bg-gray-900
                  border border-gray-200 dark:border-gray-800
                  text-sm text-gray-900 dark:text-white
                  focus:outline-none focus:ring-2 focus:ring-blue-500/40
                "
                >
                  <option value="all">All Status</option>
                  {status?.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name}
                    </option>
                  ))}
                </select>

                <button
                  className="
                  w-full inline-flex items-center justify-center gap-2
                  px-4 py-2.5 rounded-2xl
                  bg-gray-100 hover:bg-gray-200
                  dark:bg-gray-900 dark:hover:bg-gray-800
                  border border-gray-200 dark:border-gray-800
                  text-sm font-semibold text-gray-700 dark:text-gray-200
                  transition active:scale-[0.99]
                "
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* ================= LIST ================= */}
          {users?.items?.length > 0 ? (
            <>
              {/* ================= DESKTOP TABLE ================= */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                  <thead className="bg-gray-50 dark:bg-gray-900">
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
                          className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none"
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
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800">
                    {users?.items?.map((user) => (
                      <tr
                        key={user.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl overflow-hidden flex items-center justify-center border border-gray-200 dark:border-gray-800 bg-blue-50 text-blue-600 font-semibold">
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
                              <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center truncate max-w-xs">
                                <Mail className="w-3 h-3 mr-1" />
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {getRoleBadge(user.userRoleName)}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {user.vendorName}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(user?.statusName)}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                          {user.completedJobs}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.lastLoginAt
                            ? new Date(user.lastLoginAt).toLocaleDateString()
                            : "N/A"}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewUser(user)}
                              className="w-9 h-9 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleEditUser(user)}
                              className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            {/* <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="w-9 h-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button> */}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ================= MOBILE CARD LIST (APK STYLE) ================= */}
              <div className="md:hidden px-3 py-3 space-y-3">
                {users?.items?.map((user) => (
                  <div
                    key={user.id}
                    className="
        rounded-2xl border border-gray-200 dark:border-gray-800
        bg-white dark:bg-gray-950
        shadow-sm overflow-hidden
      "
                  >
                    {/* TOP ROW */}
                    <div className="p-4 flex items-start gap-3">
                      {/* Avatar */}
                      <div className="w-11 h-11 rounded-2xl overflow-hidden flex items-center justify-center bg-blue-50 border border-gray-200 dark:border-gray-800 shrink-0">
                        {user.profileImage ? (
                          <img
                            src={`${BASE_URL}/${user.profileImage}`}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-bold text-blue-700 uppercase">
                            {user?.firstName?.charAt(0)}
                            {user?.lastName?.charAt(0)}
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {user.firstName} {user.lastName}
                            </p>

                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5 flex items-center gap-1">
                              <Mail className="w-3.5 h-3.5" />
                              {user.email}
                            </p>
                          </div>

                          {/* Actions (ICON ONLY) */}
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handleViewUser(user)}
                              className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-gray-900 hover:bg-blue-100 dark:hover:bg-gray-800 flex items-center justify-center text-blue-700 dark:text-blue-400 transition"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleEditUser(user)}
                              className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-900 hover:bg-gray-200 dark:hover:bg-gray-800 flex items-center justify-center text-gray-700 dark:text-gray-200 transition"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Badges */}
                        <div className="mt-2 flex flex-wrap gap-2">
                          {getRoleBadge(user.userRoleName)}
                          {getStatusBadge(user?.statusName)}
                        </div>
                      </div>
                    </div>

                    {/* DIVIDER */}
                    <div className="h-px bg-gray-100 dark:bg-gray-800" />

                    {/* BOTTOM MINI STATS (APK STYLE) */}
                    <div className="px-4 py-3 grid grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-gray-900 px-3 py-2">
                        <span className="text-gray-500">Jobs</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {user.completedJobs}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-gray-900 px-3 py-2">
                        <span className="text-gray-500">Last Login</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {user.lastLoginAt
                            ? new Date(user.lastLoginAt).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>


              {/* ================= PAGINATION ================= */}
              <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-white dark:bg-gray-950">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Showing{" "}
                  <span className="font-semibold">
                    {(pageNumber - 1) * pageSize + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold">
                    {Math.min(pageNumber * pageSize, totalCount)}
                  </span>{" "}
                  of <span className="font-semibold">{totalCount}</span> results
                </p>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                    disabled={pageNumber === 1}
                    className="px-4 py-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-sm font-semibold text-gray-700 dark:text-gray-200 disabled:opacity-50"
                  >
                    Prev
                  </button>

                  <button
                    onClick={() =>
                      setPageNumber((prev) =>
                        prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
                      )
                    }
                    disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                    className="px-4 py-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-sm font-semibold text-gray-700 dark:text-gray-200 disabled:opacity-50"
                  >
                    Next
                  </button>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageNumber(1);
                      setPageSize(Number(e.target.value));
                    }}
                    className="px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <div className="py-14 flex flex-col items-center justify-center text-gray-500">
              <Users className="w-6 h-6 mb-2" />
              <p className="text-sm font-medium">No Staff found</p>
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL (APK STYLE) ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:px-3">
          <div className="bg-white dark:bg-gray-950 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                {modalType === "add"
                  ? "Add New Staff"
                  : modalType === "edit"
                    ? "Edit Staff"
                    : "Staff Details"}
              </h3>

              <button
                onClick={() => {
                  setShowModal(false);
                  setErrors({});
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
                    skills: [],
                    status: "",
                    ProfileImage: "",
                  });
                }}
                className="w-10 h-10 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-900 flex items-center justify-center text-gray-500"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {loadingModel && (
                <div className="absolute inset-0 bg-white/60 dark:bg-gray-950/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="mt-3 text-gray-700 dark:text-gray-200 text-sm font-semibold">
                    Loading staff details...
                  </p>
                </div>
              )}

              {/* ===== VIEW ===== */}
              {modalType === "view" ? (
                <div className="">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500">Name</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {selectedUser?.firstName} {selectedUser?.lastName}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {selectedUser?.email}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500">Phone</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {selectedUser?.phone}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500">Role</p>
                      <div className="mt-2">{getRoleBadge(selectedUser?.userRoleName)}</div>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500">Vendor</p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {selectedUser?.vendorName}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-800">
                      <p className="text-xs text-gray-500">Status</p>
                      <div className="mt-2">{getStatusBadge(selectedUser?.statusName)}</div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ===== ADD / EDIT FORM ===== */
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Profile Image */}
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Profile Image
                    </p>

                    <div className="mt-3 w-24 h-24 relative">
                      {formData.ProfileImage ? (
                        <img
                          src={
                            formData.ProfileImage instanceof File
                              ? URL.createObjectURL(formData.ProfileImage)
                              : `${BASE_URL}/${formData.ProfileImage}`
                          }
                          alt="Profile Preview"
                          className="w-full h-full object-cover rounded-3xl border border-gray-200 dark:border-gray-800"
                        />
                      ) : (
                        <div className="w-full h-full rounded-3xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-500 text-xs">
                          No Image
                        </div>
                      )}

                      <label
                        htmlFor="profileImage"
                        className="absolute -top-2 -right-2 w-9 h-9 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <PencilIcon className="w-4 h-4 text-gray-700 dark:text-gray-200" />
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

                    {errors.ProfileImage && (
                      <p className="text-red-500 text-xs mt-2">
                        {errors.ProfileImage}
                      </p>
                    )}
                  </div>

                  {/* Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, firstName: value });

                          try {
                            await userSchema.validateAt("firstName", {
                              ...formData,
                              firstName: value,
                            });
                            setErrors((prev) => ({ ...prev, firstName: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              firstName: err.message,
                            }));
                          }
                        }}
                        className={`mt-1 w-full px-3 py-2.5 rounded-2xl border bg-gray-50 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${errors.firstName
                            ? "border-red-500"
                            : "border-gray-200 dark:border-gray-800"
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
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, lastName: value });

                          try {
                            await userSchema.validateAt("lastName", {
                              ...formData,
                              lastName: value,
                            });
                            setErrors((prev) => ({ ...prev, lastName: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              lastName: err.message,
                            }));
                          }
                        }}
                        className={`mt-1 w-full px-3 py-2.5 rounded-2xl border bg-gray-50 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${errors.lastName
                            ? "border-red-500"
                            : "border-gray-200 dark:border-gray-800"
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
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, email: value });

                          try {
                            await userSchema.validateAt("email", {
                              ...formData,
                              email: value,
                            });
                            setErrors((prev) => ({ ...prev, email: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              email: err.message,
                            }));
                          }
                        }}
                        className={`mt-1 w-full px-3 py-2.5 rounded-2xl border bg-gray-50 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${errors.email
                            ? "border-red-500"
                            : "border-gray-200 dark:border-gray-800"
                          }`}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={async (e) => {
                          const value = e.target.value;
                          setFormData({ ...formData, phone: value });

                          try {
                            await userSchema.validateAt("phone", {
                              ...formData,
                              phone: value,
                            });
                            setErrors((prev) => ({ ...prev, phone: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              phone: err.message,
                            }));
                          }
                        }}
                        className={`mt-1 w-full px-3 py-2.5 rounded-2xl border bg-gray-50 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${errors.phone
                            ? "border-red-500"
                            : "border-gray-200 dark:border-gray-800"
                          }`}
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                      )}
                    </div>

                    {/* Role */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                        Role
                      </label>
                      <select
                        value={formData.userRoleId}
                        onChange={async (e) => {
                          const value = Number(e.target.value);
                          setFormData({ ...formData, userRoleId: value });

                          try {
                            await userSchema.validateAt("userRoleId", {
                              ...formData,
                              userRoleId: value,
                            });
                            setErrors((prev) => ({ ...prev, userRoleId: "" }));
                          } catch (err) {
                            setErrors((prev) => ({
                              ...prev,
                              userRoleId: err.message,
                            }));
                          }
                        }}
                        className={`mt-1 w-full px-3 py-2.5 rounded-2xl border bg-gray-50 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${errors.userRoleId
                            ? "border-red-500"
                            : "border-gray-200 dark:border-gray-800"
                          }`}
                      >
                        <option value={0}>Select Role</option>
                        {userRole?.map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.name}
                          </option>
                        ))}
                      </select>
                      {errors.userRoleId && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.userRoleId}
                        </p>
                      )}
                    </div>

                    {/* Status */}
                    {modalType !== "edit" && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                          Status
                        </label>
                        <select
                          value={formData.status}
                          onChange={async (e) => {
                            const value = e.target.value;
                            setFormData({ ...formData, status: value });

                            try {
                              await userSchema.validateAt("status", {
                                ...formData,
                                status: value,
                              });
                              setErrors((prev) => ({ ...prev, status: "" }));
                            } catch (err) {
                              setErrors((prev) => ({
                                ...prev,
                                status: err.message,
                              }));
                            }
                          }}
                          className={`mt-1 w-full px-3 py-2.5 rounded-2xl border bg-gray-50 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${errors.status
                              ? "border-red-500"
                              : "border-gray-200 dark:border-gray-800"
                            }`}
                        >
                          <option value={0}>Select</option>
                          {status?.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.name}
                            </option>
                          ))}
                        </select>
                        {errors.status && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.status}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Category (UI only improved) */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                        Category
                      </label>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setShowCategoryDropdown(!showCategoryDropdown)
                          }
                          className="
                          w-full flex items-center justify-between
                          px-4 py-3 rounded-2xl
                          bg-gray-50 dark:bg-gray-900
                          border border-gray-200 dark:border-gray-800
                          text-sm font-medium text-gray-800 dark:text-white
                        "
                        >
                          <span>
                            {formData.serviceCategories?.length
                              ? `${formData.serviceCategories.length} selected`
                              : "Select Categories"}
                          </span>
                          {/* <ChevronDown className="w-4 h-4 text-gray-500" /> */}
                        </button>

                        {showCategoryDropdown && (
                          <div className="absolute z-50 mt-2 w-full rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-xl overflow-hidden">
                            <div className="p-3 border-b border-gray-200 dark:border-gray-800">
                              <input
                                type="text"
                                placeholder="Search category..."
                                value={categorySearch}
                                onChange={(e) =>
                                  setCategorySearch(e.target.value)
                                }
                                className="w-full px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 text-sm dark:text-white"
                              />
                            </div>

                            <div className="max-h-64 overflow-y-auto p-3 space-y-2">
                              {categories
                                .filter((c) =>
                                  c.name
                                    .toLowerCase()
                                    .includes(categorySearch.toLowerCase())
                                )
                                .map((cat) => {
                                  const checked =
                                    formData.serviceCategories?.includes(
                                      Number(cat.id)
                                    );

                                  return (
                                    <label
                                      key={cat.id}
                                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => {
                                          const catId = Number(cat.id);

                                          const currentCategories = Array.isArray(
                                            formData.serviceCategories
                                          )
                                            ? formData.serviceCategories
                                            : [];

                                          const updated = checked
                                            ? currentCategories.filter(
                                              (x) => x !== catId
                                            )
                                            : [...currentCategories, catId];

                                          setFormData((prev) => ({
                                            ...prev,
                                            serviceCategories: updated,
                                          }));

                                          setErrors((prev) => ({
                                            ...prev,
                                            serviceCategories: "",
                                          }));
                                        }}
                                        className="h-4 w-4"
                                      />
                                      <span className="text-sm text-gray-800 dark:text-gray-200">
                                        {cat.name}
                                      </span>
                                    </label>
                                  );
                                })}
                            </div>
                          </div>
                        )}
                      </div>

                      {formData.serviceCategories?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {formData.serviceCategories.map((id) => {
                            const cat = categories.find((c) => c.id === id);
                            return (
                              <span
                                key={id}
                                className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100"
                              >
                                {cat?.name}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {errors.serviceCategories && (
                        <p className="text-red-500 text-xs mt-2">
                          {errors.serviceCategories}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Skills (UI improved only) */}
                  {skills && skills?.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                        Skills
                      </label>

                      <div className="flex flex-col gap-3">
                        {skills?.map((skill) => {
                          const selected = (formData.skills ?? []).find(
                            (s) => Number(s.id) === Number(skill.id)
                          );

                          return (
                            <div
                              key={`${skill?.id}-${formData.skills?.length || 0}`}
                              className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-3"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-gray-200">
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
                                              Number(s.id) !== Number(skill.id)
                                          ),
                                        }));
                                      }

                                      setErrors((prev) => ({
                                        ...prev,
                                        skills: "",
                                      }));
                                    }}
                                  />
                                  <span>{skill.name}</span>
                                </label>

                                {selected && (
                                  <select
                                    value={selected.level ?? ""}
                                    onChange={(e) => {
                                      const selectedLevelId = Number(
                                        e.target.value
                                      );

                                      const updatedSkills = (
                                        formData.skills || []
                                      ).map((s) =>
                                        Number(s.id) === Number(skill.id)
                                          ? {
                                            ...s,
                                            level: selectedLevelId,
                                            levelName:
                                              SkillLevel.find(
                                                (lvl) =>
                                                  lvl.id === selectedLevelId
                                              )?.name || "",
                                          }
                                          : s
                                      );

                                      setFormData({
                                        ...formData,
                                        skills: updatedSkills,
                                      });
                                    }}
                                    className="px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-sm dark:text-white"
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
                            </div>
                          );
                        })}
                      </div>

                      {errors.skills && (
                        <p className="text-red-500 text-xs mt-2">
                          {errors.skills}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex flex-col sm:flex-row gap-3 sm:justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        setErrors({});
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
                          skills: [],
                          status: "",
                          ProfileImage: "",
                        });
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-sm font-semibold text-gray-700 dark:text-gray-200"
                      disabled={loading}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className={`w-full sm:w-auto px-4 py-2.5 rounded-2xl text-sm font-semibold text-white transition ${loading
                          ? "bg-blue-400 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      disabled={loading}
                    >
                      {loading
                        ? "Loading..."
                        : modalType === "add"
                          ? "Add Staff"
                          : "Update Staff"}
                    </button>
                  </div>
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
