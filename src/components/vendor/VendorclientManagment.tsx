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
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { SkillLevel } from "../../services/utils";
import { useAuth } from "../../contexts/AuthContext";
import ViewLocationModal from "../Model/MapViewLocationModel";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";

const ClientManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedUser, setSelectedUser] = useState<any>(null);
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
  const [formDataQuatation, setFormDataQuatation] = useState({
    cost: "",
    hours: "",
    dueDate: "",
    comment: "",
    ImageAttachment: "",
    BOQAttachment: "",
  });
  const [loadingQuatation, setLoadingQuatation] = useState(false);
  const [loadingMaterial, setLoadingMaterial] = useState(false);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [loadingExtect, setLoadingExtect] = useState(false);

  const [showModalAccept, setShowModalAccept] = useState(false);
  const [loadingAccept, setLoadingAccept] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [extractData, setExtractData] = useState({});
  const [error, setError] = useState("");
  const [openBOQModal, setOpenBOQModal] = useState(false);
  const { user, isLoading } = useAuth();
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

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Set file name (you can make it dynamic from headers if needed)
      link.download = "materials_export.xlsx";
      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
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
    setSelectedJob(null);
    setExtractData({});
    setPreviews({});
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

      // Call API to extract BOQ data
      const response = await apiService.BOQExtract(formData);
      if (response?.status === "Success") {
        showSuccess(response?.message);

        setExtractData(response);
        setOpenBOQModal(true);
      } else {
        showError(response?.message);
      }
    } catch (error) {
      console.error("Error extracting BOQ data:", error);
    } finally {
      setLoadingExtect(false);
    }
  };

  const validate = () => {
    if (!formDataQuatation.cost || Number(formDataQuatation.cost) <= 0)
      return "Please enter a valid cost";
    if (!formDataQuatation.hours || Number(formDataQuatation.hours) <= 0)
      return "Please enter estimated hours";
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
      formData.append("comments", formDataQuatation.comment || "");
      formData.append(
        "dueDate",
        new Date(formDataQuatation.dueDate).toISOString(),
      );
      formData.append(
        "estimatedHours",
        String(Number(formDataQuatation.hours) || 0),
      );
      formData.append("cost", String(Number(formDataQuatation.cost) || 0));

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

  // 🔹 Dynamic field configs
  const fields = [
    {
      label: "Estimated Cost",
      name: "cost",
      type: "number",
      placeholder: "Enter cost",
      prefix: "R",
    },
    {
      label: "Estimated Hours",
      name: "hours",
      type: "number",
      placeholder: "Enter estimated hours",
      suffix: "hrs",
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
      type: "file", // 👈 New field for image upload
      accept: "image/*", // allow only images
    },
    {
      label: "BOQ Attachment",
      name: "BOQAttachment",
      type: "file", // 👈 New field for image upload
      accept: "application/pdf", // allow only images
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
      showSuccess(response?.data ||"Material uploaded successfully!");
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
    GetUserRoleList();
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
      <div className="bg-white rounded-xl p-4 sm:p-0 shadow-sm sm:shadow-none">
  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

    {/* Title */}
    <div>
      <h1 className="text-lg sm:text-2xl font-semibold text-gray-900">
        Client Management
      </h1>

      <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
        Manage client accounts, permissions, and access levels efficiently.
      </p>
    </div>

  </div>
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

          {/* Users Table */}
          <div className="table-container">
            {users?.items?.length > 0 ? (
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
                              {user.firstName.charAt(0)}
                              {user.lastName.charAt(0)}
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
            ) : (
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
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      pageNumber === num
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
                className="ml-3 px-3 py-2 border rounded-md text-sm  dark:text-white dark:bg-gray-700"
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
                      {selectedUser.jobs.map((job) => (
                        <div
                          key={job.id}
                          className="bg-white shadow-md rounded-2xl border border-gray-200 overflow-hidden mt-4"
                        >
                          {/* Header */}
                          <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-b">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                              #{job.jobNumber}
                            </h3>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${
                                job.jobAssignStatusName === "Pending"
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
                                className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${
                                  job.priorityName === "High"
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
                              <p className="font-medium text-gray-900">
                                {job.estimatedHours || "N/A"}
                              </p>
                            </div>

                            {/* Cost */}
                            <div>
                              <p className="text-sm text-gray-500">Cost</p>

                              {/* Main Cost */}
                              <div className="font-medium text-gray-900">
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

                          {Number(job?.status) !== 3 ? (
                            <div className="flex justify-between items-center px-6 py-4 bg-white border-t">
                              {/* Left side buttons */}
                              {job?.isLocked === null &&
                              job?.quotationCount !== 3 ? (
                                <div className="flex items-center gap-3">
                                  {user?.vendorType === "General" ? (
                                    <>
                                      {/* Show Accept if job is NOT accepted */}
                                      {job?.jobAssignStatusName ===
                                        "Assigned" &&
                                        job?.jobAssignStatusName !==
                                          "Accepted" &&
                                        job?.jobAssignStatusName !== "Quoted" &&
                                        job?.isLocked === null && (
                                          <button
                                            onClick={() => {
                                              setShowModalAccept(true);
                                              setSelectedJob(job);
                                            }}
                                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
                                          >
                                            <CheckCircle className="w-5 h-5" />
                                            Accept
                                          </button>
                                        )}

                                      {/* Show Send for Quotation if job IS accepted */}
                                      {job?.jobAssignStatusName ===
                                        "Accepted" && (
                                        <button
                                          onClick={() =>
                                            handleQuotationClick(job)
                                          }
                                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
                                        >
                                          <CheckCircle className="w-5 h-5" />
                                          Send for Quotation
                                        </button>
                                      )}
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        setShowModalAccept(true);
                                        setSelectedJob(job);
                                      }}
                                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
                                    >
                                      <CheckCircle className="w-5 h-5" />
                                      Accept
                                    </button>
                                  )}

                                  {/* Materials button (always visible) */}
                                </div>
                              ) : (
                                <p className="flex items-center text-gray-800 text-sm dark:text-white">
                                  <AlertCircle className="w-5 h-5 mr-2 text-yellow-500" />
                                  This job is currently locked and cannot be
                                  accepted at the moment.
                                </p>
                              )}

                             {job?.status !==6 && <button
                                onClick={() => GetMaterialsList(job)}
                                className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-500 transition shadow-sm"
                              >
                                <Package className="w-5 h-5" />
                                Materials
                              </button>}

                              {/* Right side buttons (only if Assigned) */}
                              {job.jobAssignStatusName === "Assigned" &&
                                job?.isLocked === null &&
                                job?.quotationCount !== 3 && (
                                  <div className="flex items-center gap-3">
                                    <button
                                      onClick={() => {
                                        setIsOpen(true);
                                        setSelectedJob(job);
                                      }}
                                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-sm"
                                    >
                                      <XCircle className="w-5 h-5" />
                                      Reject
                                    </button>
                                  </div>
                                )}
                            </div>
                          ) : (
                            ""
                          )}
                        </div>
                      ))}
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

                                {/* 🟢 Textarea (takes full width) */}
                                {field.type === "textarea" ? (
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
                                            className={`px-4 py-2 rounded-md text-white ${
                                              loadingExtect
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
                                      className={`w-full ${
                                        field.prefix ? "pl-8" : "pl-3"
                                      } ${field.suffix ? "pr-10" : "pr-3"} py-2 rounded-lg border border-gray-300 shadow-sm 
              focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition 
              dark:bg-gray-800 dark:text-gray-100`}
                                    />
                                    {field.suffix && (
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                                        {field.suffix}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* 🧾 BOQ Extracted Data Section */}
                          {openBOQModal &&
                            extractData &&
                            extractData.status === "Success" && (
                              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
                                <div className="bg-white dark:bg-gray-900 w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-gray-200 dark:border-gray-700 transition-all duration-300">
                                  {/* Header */}
                                  <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-900">
                                    <div className="flex items-center gap-2 text-gray-800 dark:text-gray-100">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="w-6 h-6 text-blue-600 dark:text-blue-400"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M3 7.5h18M3 12h18m-9 4.5h9"
                                        />
                                      </svg>
                                      <h2 className="text-lg font-semibold">
                                        BOQ Details
                                      </h2>
                                    </div>
                                    <button
                                      onClick={() => setOpenBOQModal(false)}
                                      className="hover:bg-red-100 dark:hover:bg-gray-700 p-2 rounded-full transition"
                                      title="Close"
                                    >
                                      ✕
                                    </button>
                                  </div>

                                  {/* Body */}
                                  <div className="overflow-y-auto px-6 py-5 space-y-6 custom-scrollbar">
                                    {/* Header Summary */}
                                    <div className="bg-white/80 dark:bg-gray-900/60 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md p-6 transition-all duration-300 hover:shadow-lg">
                                      <h3 className="text-base font-semibold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          strokeWidth={1.5}
                                          stroke="currentColor"
                                          className="w-5 h-5 text-blue-500"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 6v12m6-6H6"
                                          />
                                        </svg>
                                        Tender Summary
                                      </h3>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-3 text-sm text-gray-700 dark:text-gray-300">
                                        <p>
                                          <span className="font-semibold">
                                            Tender No:
                                          </span>{" "}
                                          {extractData.header?.tenderNumber ||
                                            "-"}
                                        </p>
                                        <p>
                                          <span className="font-semibold">
                                            Issued By:
                                          </span>{" "}
                                          {extractData.header?.issuedBy || "-"}
                                        </p>
                                        <p>
                                          <span className="font-semibold">
                                            Contact Person:
                                          </span>{" "}
                                          {extractData.header?.contactPerson ||
                                            "-"}
                                        </p>
                                        <p>
                                          <span className="font-semibold">
                                            Contact No:
                                          </span>{" "}
                                          {extractData.header?.contactNumber ||
                                            "-"}
                                        </p>
                                        <p>
                                          <span className="font-semibold">
                                            Closing Date:
                                          </span>{" "}
                                          {extractData.header?.closingDate?.split(
                                            "T",
                                          )[0] || "-"}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Items Table */}
                                    <div className="bg-white/80 dark:bg-gray-900/60 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-2xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
                                      <div className="overflow-x-auto max-h-[50vh]">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                                          <thead className="bg-gray-100 dark:bg-gray-800 sticky top-0 z-10">
                                            <tr>
                                              {[
                                                "#",
                                                "Item No",
                                                "Description",
                                                "Unit",
                                                "Qty",
                                                "Rate",
                                                "Amount",
                                              ].map((col) => (
                                                <th
                                                  key={col}
                                                  className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap"
                                                >
                                                  {col}
                                                </th>
                                              ))}
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                            {extractData.items?.length > 0 ? (
                                              extractData.items.map(
                                                (item, index) => (
                                                  <tr
                                                    key={item.id || index}
                                                    className="hover:bg-blue-50 dark:hover:bg-gray-800/80 transition-colors duration-150"
                                                  >
                                                    <td className="px-4 py-2 text-gray-600 dark:text-gray-300">
                                                      {index + 1}
                                                    </td>
                                                    <td className="px-4 py-2 text-gray-600 dark:text-gray-300">
                                                      {item.itemNumber || "-"}
                                                    </td>
                                                    <td className="px-4 py-2 text-gray-800 dark:text-gray-100 max-w-xs truncate">
                                                      {item.description}
                                                    </td>
                                                    <td className="px-4 py-2 text-gray-600 dark:text-gray-300">
                                                      {item.unit || "-"}
                                                    </td>
                                                    <td className="px-4 py-2 text-right text-gray-600 dark:text-gray-300">
                                                      {item.quantity}
                                                    </td>
                                                    <td className="px-4 py-2 text-right text-gray-600 dark:text-gray-300">
                                                      {item.rate}
                                                    </td>
                                                    <td className="px-4 py-2 text-right text-gray-800 dark:text-gray-100 font-medium">
                                                      {item.amount}
                                                    </td>
                                                  </tr>
                                                ),
                                              )
                                            ) : (
                                              <tr>
                                                <td
                                                  colSpan={7}
                                                  className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                                                >
                                                  No items found
                                                </td>
                                              </tr>
                                            )}
                                          </tbody>
                                        </table>
                                      </div>

                                      {/* Footer Summary */}
                                      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/70 flex justify-between items-center text-sm">
                                        <p className="text-gray-700 dark:text-gray-300">
                                          <span className="font-medium">
                                            Total Items:
                                          </span>{" "}
                                          {extractData.totalItems ||
                                            extractData.items?.length ||
                                            0}
                                        </p>
                                        <p className="text-gray-700 dark:text-gray-300">
                                          <span className="font-medium">
                                            Grand Total:
                                          </span>{" "}
                                          {extractData.items
                                            ?.reduce(
                                              (sum, i) =>
                                                sum + (Number(i.amount) || 0),
                                              0,
                                            )
                                            .toFixed(2)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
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
                            className={`px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 shadow-md transition ${
                              loadingQuatation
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 dark:bg-gray-700 dark:text-white"
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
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
                  {modalType === "add" ? "Add Client" : "Update Client"}
                </button>
              </div>
            )}
            {isOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl p-8 animate-fadeIn">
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
                  className={`w-full px-5 py-3 rounded-lg text-white font-semibold text-base transition shadow ${
                    loadingAdd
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
                  className={`mt-4 w-full px-4 py-2 rounded-md text-white font-medium transition ${
                    loadingUpload || !file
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
    </div>
  );
};

export default ClientManagement;
