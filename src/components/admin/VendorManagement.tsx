import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  Building2,
  User,
  MapPin,
  Calendar,
  Download,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  Phone,
  Mail,
  FileText,
  Users,
  AlertCircle,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import ViewLocationModal from "../Model/MapViewLocationModel";
import { useLocation } from "react-router-dom";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import { useAuth } from "../../contexts/AuthContext";
import {
  MobileButton,
  MobileCard,
  MobileField,
  MobileHeader,
  MobileSelect,
} from "../ui/mobile";
const VendorManagement = () => {
  const { state } = useLocation();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState(state?.query || "");
  const [statusFilter, setStatusFilter] = useState(state?.status || "all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [vendorsData, setVendor] = useState<any>([]);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [actionType, setActionType] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [openDoc, setOpenDoc] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<any>(null);
  const [loadingModel, setLoadingModel] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState(state?.query || "");
  const [status, setStatus] = useState([]);
  const [categoriesData, setCategory] = useState<any[]>([]);
  const [isViewOpen, setIsViewOpen] = useState(false);
  // Total count for pagination
  const [totalCount, setTotalCount] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    categories: [],
    registrationNumber: "",
    businessAddress: "",
    status: "pending",
    type: "",
  });

  const GetVendorList = async ({
    CategoryId,
    Status,
    Search,
    Type,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    CategoryId?: number | string;
    Status?: number | string;
    Type?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setLoading(true);
    setVendor([]);
    setTotalCount(0);
    try {
      const filters: any = {};

      if (CategoryId && CategoryId !== "all")
        filters.CategoryId = categoryFilter;
      if (Type && Type !== "all") filters.type = typeFilter;
      if (Status && Status !== "all") filters.Status = statusFilter;
      if (Search) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getVendors(filters);

      console.log("Vendor List:", response?.data);
      setVendor(response?.data || []);
      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching vendor list:", error.message || error);
      return null;
    } finally {
      setLoading(false);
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

  const GetUserStatusList = async () => {
    try {
      const response = await apiService.getVendorStatus();
      console.log("User ROle List:", response);
      setStatus(response);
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
          title: "Approve Supplier",
          icon: <CheckCircle className="text-green-600 w-6 h-6" />,
          message:
            "Are you sure you want to approve this supplier? Once approved, the supplier will become Active.",
          btnText: "Approve",
          btnColor: "bg-green-600 hover:bg-green-700",
        };
      case "reject":
        return {
          title: "Reject Supplier",
          icon: <XCircle className="text-red-600 w-6 h-6" />,
          message:
            "Are you sure you want to reject this supplier? This supplier will not be allowed in the system.",
          btnText: "Reject",
          btnColor: "bg-red-600 hover:bg-red-700",
        };
      case "delete":
        return {
          title: "Delete Supplier",
          icon: <Trash2 className="text-gray-600 w-6 h-6" />,
          message:
            "Are you sure you want to delete this supplier? This action cannot be undone.",
          btnText: "Delete",
          btnColor: "bg-gray-600 hover:bg-gray-700",
        };
      default:
        return null;
    }
  };

  const modalConfig = getModalConfig();
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Active: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Active",
      },
      Pending: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "Pending",
      },
      Suspended: {
        color: "bg-orange-100 text-orange-800",
        icon: XCircle,
        text: "Suspended",
      },
      Rejected: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Rejected",
      },
    } as const;

    // fallback config if status not matched
    const config = statusConfig[status as keyof typeof statusConfig] ?? {
      color: "bg-gray-100 text-gray-800",
      icon: XCircle,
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

  const getCategoryBadge = (categories: any[]) => {
    return (
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {categories?.length > 0 ? (
          categories.map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100 transition-colors duration-200"
            >
              {cat.name || "Unknown"}
            </span>
          ))
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100">
            Unknown
          </span>
        )}
      </div>
    );
  };

  const handleAddVendor = () => {
    setModalType("add");
    setSelectedVendor(null);
    setFormData({
      name: "",
      contactPerson: "",
      contactEmail: "",
      contactPhone: "",
      categories: [],
      registrationNumber: "",
      businessAddress: "",
      status: "",
      type: "",
    });
    setShowModal(true);
  };

  const handleEditVendor = async (vendor: any) => {
    try {
      // ✅ open modal first with loader
      setModalType("edit");
      setShowModal(true);
      setLoadingModel(true);
      setSelectedVendor(vendor);

      // ✅ fetch latest vendor details
      const response = await apiService.getVendorById(vendor?.id);
      const data = response?.data ?? vendor;
      setFormData(data);
      setSelectedVendor(data);
    } catch (error) {
      console.error("Failed to fetch vendor details:", error);
      showError("Error loading vendor details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ hide loader once done
    }
  };

  const handleViewVendor = async (vendor: any) => {
    try {
      setModalType("view");
      setShowModal(true); // ✅ open modal immediately
      setLoadingModel(true); // ✅ show loader in modal

      const response = await apiService.getVendorById(vendor?.id);

      if (response?.statusCode === 200) {
        const responseDoc = await apiService.getVendorDocumentById(vendor?.id);

        setSelectedVendor({
          ...response?.data,
          documents: responseDoc?.data || [],
        });
      } else {
        showError("Failed to fetch supplier details");
        setSelectedVendor(null); // clear if failed
      }
    } catch (error: any) {
      showError(
        error?.response?.data?.message || "Error fetching supplier documents",
      );
      console.error("Error fetching supplier documents:", error);
      setSelectedVendor(null);
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingModel(true); // ✅ show loader in modal

    try {
      if (!selectedVendor?.id) {
        showError("supplier ID is missing. Please select a valid vendor.");
        return;
      }
      const formDataData = new FormData();
      // Append all fields safely (only if they exist)
      if (formData.name) formDataData.append("Name", formData.name);
      if (formData.status) formDataData.append("status", formData.status);
      if (formData?.contactPerson)
        formDataData.append("ContactPerson", formData.contactPerson);
      if (formData?.contactPhone)
        formDataData.append("ContactPhone", formData.contactPhone);
      if (formData?.type !== undefined)
        formDataData.append("Type", formData.type);
      if (formData?.businessAddress)
        formDataData.append("BusinessAddress", formData.businessAddress);
      formDataData.append(
        "WebSite",
        formData?.webSite ? formData?.webSite : "",
      );
      formDataData.append("BusinessDescription", formData.businessDescription);
      formDataData.append("CompanyLogo", formData?.companyLogo);
      if (Array.isArray(formData.categories)) {
        formData.categories.forEach((item) => {
          // If it's an object, take its id; if it's a number, use it directly
          const categoryId = typeof item === "object" ? item.id : item;
          if (categoryId) {
            formDataData.append("ServiceCategories", categoryId);
          }
        });
      }
      // Call API service
      const response = await apiService.UpdateVendor(formData.id, formDataData);

      if (response?.statusCode === 200 || response?.statusCode === 201) {
        showSuccess("supplier information updated successfully!");
        GetVendorList({
          CategoryId: categoryFilter,
          Status: statusFilter,
          Search: debouncedSearch,
          PageNumber: pageNumber,
          PageSize: pageSize,
          SortColumn: sortColumn,
          SortOrder: sortOrder,
          Type: typeFilter,
        });
        setShowModal(false);
      }
    } catch (error) {
      console.error("Error updating company:", error);
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleAction = async (
    id: number,
    type: "approve" | "reject" | "delete",
  ) => {
    try {
      setLoadingStatus(true);

      let response;
      if (type === "approve") {
        response = await apiService.approveVendor(id);
      } else if (type === "reject") {
        response = await apiService.rejectVendor(id, "");
      } else if (type === "delete") {
        response = await apiService.deleteVendor(id);
      }

      if (response?.statusCode === 200) {
        showSuccess(
          type === "approve"
            ? "Supplier approved successfully ✅"
            : type === "reject"
              ? "Supplier rejected ❌"
              : "Supplier deleted 🗑️",
        );
        setOpenModal(false); // ✅ close modal
        GetVendorList();
      }
    } catch (error: any) {
      showError(error?.response?.data?.message || `Failed to ${type} supplier`);
    } finally {
      setLoadingStatus(false);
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
    GetVendorList({
      CategoryId: categoryFilter,
      Status: statusFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      Type: typeFilter,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
    });
  };

  useEffect(() => {
    GetCategroiesList();
    GetUserStatusList();
  }, []);

  useEffect(() => {
    if (!state) return;
    if (state?.query !== undefined) {
      setDebouncedSearch(state.query);
      setSearchTerm(state.query);
    }
    if (state?.status !== undefined) {
      setStatusFilter(state.status);
    }
  }, [state]);

  useEffect(() => {
    GetVendorList({
      CategoryId: categoryFilter,
      Status: statusFilter,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
      Type: typeFilter,
    });
  }, [
    categoryFilter,
    statusFilter,
    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
    typeFilter,
  ]);
  console.log("selectedVendor", selectedVendor);
  return (
      <div className="w-full">
  {/* Header */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
        Supplier Management
      </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
        Manage supplier applications and partnerships
      </p>
    </div>
  </div>

  {/* Tabs */}
  <div className="mt-4">
    <ModuleStatsTabs moduleId={1} />
  </div>

  {/* Loader */}
  {loading ? (
    <TableSkeleton />
  ) : ( <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm mt-4 overflow-hidden">
      {/* Filters */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          {/* Search */}
          <div className="w-full lg:max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search suppliers..."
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
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              {status?.map((role) => (
                <option key={role?.id} value={role?.id}>
                  {role?.name}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Type</option>
              <option value={1}>General</option>
              <option value={2}>Municipality</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700
              bg-white dark:bg-gray-800 dark:text-white
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {categoriesData.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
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
        {vendorsData?.length > 0 ? (
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {[
                  { key: "name", label: "Supplier" },
                  { key: "typeName", label: "Type" },
                  { key: "contactPerson", label: "Contact" },
                  { key: "statusName", label: "Status" },
                  { key: "jobsCompleted", label: "Jobs" },
                  { key: "rating", label: "Rating" },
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
              {vendorsData?.map((vendor) => (
                <tr
                  key={vendor.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {vendor?.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                        Reg: {vendor.registrationNumber}
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    {vendor?.typeName || "N/A"}
                  </td>

                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm text-gray-900 dark:text-white">
                        {vendor.contactPerson}
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center truncate max-w-xs">
                        <Mail className="w-3 h-3 mr-1" />
                        {vendor.contactEmail}
                      </div>

                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center truncate max-w-xs">
                        <Phone className="w-3 h-3 mr-1" />
                        {vendor.contactPhone}
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(vendor.statusName)}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">
                      Active: {vendor.activeJobs}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Completed: {vendor.completedJobs}
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm text-gray-900 dark:text-white">
                        {vendor.rating > 0 ? vendor.rating.toFixed(1) : "N/A"}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleViewVendor(vendor)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {vendor?.status !== 1 ? (
                        <button
                          onClick={() => handleEditVendor(vendor)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      ) : null}

                      {vendor.statusName === "Pending" && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedVendor(vendor?.id);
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
                              setSelectedVendor(vendor?.id);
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

                      {vendor.statusName === "Rejected" && (
                        <button
                          onClick={() => {
                            setSelectedVendor(vendor?.id);
                            setActionType("delete");
                            setOpenModal(true);
                          }}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
            <Users className="w-7 h-7 mb-2" />
            <p className="text-sm">No Supplier found</p>
          </div>
        )}
      </div>

      {/* ================== MOBILE CARD LIST ================== */}
      <div className="block md:hidden">
  {vendorsData?.length > 0 ? (
    <div className="p-3 space-y-4">
      {vendorsData?.map((vendor) => (
        <div
          key={vendor.id}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
        >
          {/* Top */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                  {vendor?.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                  Reg: {vendor.registrationNumber}
                </p>
              </div>

              <div className="shrink-0">{getStatusBadge(vendor.statusName)}</div>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Type
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                  {vendor?.typeName || "N/A"}
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Jobs
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                  {vendor.activeJobs} Active
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {vendor.completedJobs} Completed
                </p>
              </div>
            </div>

            {/* Contact */}
            <div className="mt-4 bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Contact
              </p>

              <p className="text-sm text-gray-900 dark:text-white mt-1">
                {vendor.contactPerson}
              </p>

              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{vendor.contactEmail}</span>
                </p>

                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{vendor.contactPhone}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between">
            {/* Rating */}
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400 mr-1" />
              <span className="text-sm text-gray-900 dark:text-white font-medium">
                {vendor.rating > 0 ? vendor.rating.toFixed(1) : "N/A"}
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleViewVendor(vendor)}
                className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
              >
                <Eye className="w-4 h-4" />
              </button>

              {vendor?.status !== 1 ? (
                <button
                  onClick={() => handleEditVendor(vendor)}
                  className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                >
                  <Edit className="w-4 h-4" />
                </button>
              ) : null}

              {vendor.statusName === "Pending" && (
                <>
                  <button
                    onClick={() => {
                      setSelectedVendor(vendor?.id);
                      setActionType("approve");
                      setOpenModal(true);
                    }}
                    className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setSelectedVendor(vendor?.id);
                      setActionType("reject");
                      setOpenModal(true);
                    }}
                    className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </>
              )}

              {vendor.statusName === "Rejected" && (
                <button
                  onClick={() => {
                    setSelectedVendor(vendor?.id);
                    setActionType("delete");
                    setOpenModal(true);
                  }}
                  className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
      <Users className="w-7 h-7 mb-2" />
      <p className="text-sm">No Supplier found</p>
    </div>
  )}
</div>


      {/* ================== PAGINATION ================== */}
     <div className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 py-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">
                  Showing{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {(pageNumber - 1) * pageSize + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {Math.min(pageNumber * pageSize, totalCount)}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {totalCount}
                  </span>{" "}
                  results
                </p>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
                  <button
                    onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                    disabled={pageNumber === 1}
                    className="
                    px-4 py-2
                    rounded-2xl
                    border border-gray-200 dark:border-gray-800
                    bg-white dark:bg-gray-900
                    text-gray-700 dark:text-gray-200
                    hover:bg-gray-50 dark:hover:bg-gray-800
                    disabled:opacity-50
                    text-sm font-medium
                    transition
                  "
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
                          className={`
                          px-3 py-2
                          rounded-2xl
                          text-sm font-medium
                          transition
                          ${pageNumber === num
                              ? "bg-blue-600 text-white"
                              : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                            }
                        `}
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
                    className="
                    px-4 py-2
                    rounded-2xl
                    border border-gray-200 dark:border-gray-800
                    bg-white dark:bg-gray-900
                    text-gray-700 dark:text-gray-200
                    hover:bg-gray-50 dark:hover:bg-gray-800
                    disabled:opacity-50
                    text-sm font-medium
                    transition
                  "
                  >
                    Next
                  </button>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageNumber(1);
                      setPageSize(Number(e.target.value));
                    }}
                    className="
                    ml-1
                    px-3 py-2
                    rounded-2xl
                    border border-gray-200 dark:border-gray-800
                    bg-white dark:bg-gray-900
                    text-gray-700 dark:text-gray-200
                    text-sm
                    focus:ring-2 focus:ring-blue-500
                  "
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>
            </div>
    </div>
  )}

  {/* ================== MAIN VENDOR MODAL ================== */}
  {showModal && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-3">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full md:w-3/4 lg:w-2/3 max-h-[92vh] flex flex-col relative overflow-hidden">
        {/* ===== Loading Overlay ===== */}
        {loadingModel && (
          <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex flex-col items-center justify-center z-50">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
              <p className="text-gray-700 dark:text-gray-200 text-sm font-medium">
                Loading supplier details...
              </p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
            {modalType === "add"
              ? "Add New Supplier"
              : modalType === "edit"
              ? "Edit Supplier"
              : "Supplier Details"}
          </h3>

          <button
            onClick={() => setShowModal(false)}
            className="w-10 h-10 rounded-xl flex items-center justify-center
            text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* ================= VIEW MODE ================= */}
          {modalType === "view" ? (
            <>
              {/* Company & Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
                    Company Information
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li>
                      <strong>Name:</strong> {selectedVendor?.name}
                    </li>
                    <li>
                      <strong>Registration:</strong>{" "}
                      {selectedVendor?.registrationNumber}
                    </li>
                    <li className="flex items-start gap-2">
                      <strong>Category:</strong>
                      <div className="flex gap-2 overflow-x-auto no-scrollbar">
                        {selectedVendor?.categoryNames}
                      </div>
                    </li>
                    <li>
                      <strong>Status:</strong>{" "}
                      {getStatusBadge(selectedVendor?.statusName)}
                    </li>
                  </ul>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
                    Contact Information
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                    <li>
                      <strong>Contact Person:</strong>{" "}
                      {selectedVendor?.contactPerson}
                    </li>
                    <li>
                      <strong>Email:</strong> {selectedVendor?.contactEmail}
                    </li>
                    <li>
                      <strong>Phone:</strong> {selectedVendor?.contactPhone}
                    </li>
                  </ul>
                </div>
              </div>

              {/* Address */}
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2 border-b border-gray-200 dark:border-gray-700 pb-2">
                  Address
                </h4>
                <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                  <MapPin
                    onClick={() => setIsViewOpen(true)}
                    className="w-4 h-4 mr-2 text-blue-500 cursor-pointer"
                  />
                  <span className="break-words">
                    {selectedVendor?.businessAddress}
                  </span>
                </div>
              </div>

              {/* Performance */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Performance
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Active Jobs: {selectedVendor?.activeJobs}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Completed: {selectedVendor?.completedJobs}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Rating:{" "}
                    {selectedVendor?.rating > 0
                      ? selectedVendor?.rating.toFixed(1)
                      : "N/A"}{" "}
                    / 10.0
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Joined
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {new Date(selectedVendor?.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Documents */}
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-500" />
                  Documents
                </h4>

                <div className="overflow-x-auto max-h-64 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-200">
                    <thead className="bg-gray-100 dark:bg-gray-900 sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-2 font-semibold text-gray-900 dark:text-white">
                          File Name
                        </th>
                        <th className="px-4 py-2 font-semibold text-gray-900 dark:text-white">
                          Type
                        </th>
                        <th className="px-4 py-2 font-semibold text-gray-900 dark:text-white text-center">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedVendor?.documents?.map((doc, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <td className="px-4 py-2">
                            {doc.fileOriginalName}
                          </td>
                          <td className="px-4 py-2">{doc.docType}</td>
                          <td className="px-4 py-2 text-center">
                            <button
                              onClick={() => {
                                const url = `${BASE_URL}/Documents/vendordocument/${doc.fileName}`;
                                setCurrentDoc({
                                  uri: url,
                                  fileType: doc.fileName
                                    .split(".")
                                    .pop()
                                    .toLowerCase(),
                                  fileName: doc.fileName,
                                  docType: doc?.docType,
                                });
                                setOpenDoc(true);
                              }}
                              className="p-2 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600"
                            >
                              <Eye className="w-5 h-5 text-blue-600" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* ================= FORM MODE ================= */
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {/* Company Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Company Name
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    disabled:bg-gray-100 disabled:dark:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Contact Person */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.contactPerson}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactPerson: e.target.value,
                      })
                    }
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    disabled:bg-gray-100 disabled:dark:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactEmail: e.target.value,
                      })
                    }
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    disabled:bg-gray-100 disabled:dark:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Phone
                  </label>
                  <input
                    type="tel"
                    disabled
                    value={formData.contactPhone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactPhone: e.target.value,
                      })
                    }
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    disabled:bg-gray-100 disabled:dark:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {status?.map((role) => (
                      <option key={role?.id} value={role?.id}>
                        {role?.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Registration Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.registrationNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        registrationNumber: e.target.value,
                      })
                    }
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    disabled:bg-gray-100 disabled:dark:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Address
                  </label>
                  <textarea
                    value={formData.businessAddress}
                    disabled
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        businessAddress: e.target.value,
                      })
                    }
                    rows={3}
                    className="mt-1 block w-full rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2
                    bg-white dark:bg-gray-800 dark:text-white
                    disabled:bg-gray-100 disabled:dark:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Type <span className="text-red-500">*</span>
                  </label>

                  <div className="flex items-center gap-6 mt-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="type"
                        value={1}
                        checked={Number(formData?.type) === 1}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            type: Number(e.target.value),
                          })
                        }
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        General
                      </span>
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="type"
                        value={2}
                        checked={Number(formData?.type) === 2}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            type: Number(e.target.value),
                          })
                        }
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-gray-700 dark:text-gray-300">
                        Municipality
                      </span>
                    </label>
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Service Categories <span className="text-red-500">*</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categoriesData &&
                      categoriesData.map((category) => {
                        const isChecked = formData?.categories?.some(
                          (cat) => cat.id === category.id
                        );

                        return (
                          <label
                            key={category.id}
                            className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-xl
                            hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                          >
                            <input
                              type="checkbox"
                              name="serviceCategories"
                              value={category.id}
                              checked={isChecked}
                              onChange={(e) => {
                                const updatedCategories = e.target.checked
                                  ? [...(formData.categories || []), category]
                                  : formData.categories.filter(
                                      (cat) => cat.id !== category.id
                                    );

                                setFormData({
                                  ...formData,
                                  categories: updatedCategories || [],
                                });
                              }}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />

                            <span className="ml-3 text-sm text-gray-700 dark:text-gray-200">
                              {category.name}
                            </span>
                          </label>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Footer buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => !loadingModel && setShowModal(false)}
                  disabled={loadingModel}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700
                  text-gray-700 dark:text-white bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700
                  disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loadingModel}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700
                  disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loadingModel ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 mr-2 text-white"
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
                      Processing...
                    </>
                  ) : modalType === "add" ? (
                    "Add Supplier"
                  ) : (
                    "Update Supplier"
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ================= DOC PREVIEW MODAL ================= */}
          {openDoc && currentDoc && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:px-3">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden">
                {/* Header */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-900">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Document Preview
                    </h3>
                    <span className="text-sm text-gray-300">
                      {currentDoc?.docType}
                    </span>
                  </div>

                  <button
                    onClick={() => setOpenDoc(false)}
                    className="text-white hover:bg-white/20 rounded-xl px-3 py-2 transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-hidden bg-gray-50 dark:bg-gray-800">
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
                  ) : /\.(doc|docx)$/i.test(currentDoc?.uri) ? (
                    <iframe
                      src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                        currentDoc?.uri
                      )}`}
                      title="Word Preview"
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-300">
                      ⚠️ Preview not available
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-5 sm:px-6 py-3 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-end gap-3 bg-white dark:bg-gray-900">
                  <button
                    onClick={() => setOpenDoc(false)}
                    className="px-4 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Close
                  </button>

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
        </div>
      </div>
    </div>
  )}

  {/* ================= LOCATION MODAL ================= */}
  <ViewLocationModal
    isOpen={isViewOpen}
    onClose={() => setIsViewOpen(false)}
    latitude={Number(selectedVendor?.latitude)}
    longitude={Number(selectedVendor?.longitude)}
    serviceRadius={Number(selectedVendor?.serviceRange * 1000) || 20000}
  />

  {/* ================= CONFIRM ACTION MODAL ================= */}
  {openModal && selectedVendor !== null && modalConfig && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
          {modalConfig.icon}
          {modalConfig.title}
        </h2>

        <p className="mt-4 text-gray-600 dark:text-gray-300">
          {modalConfig.message}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
          <button
            onClick={() => setOpenModal(false)}
            disabled={loadingStatus}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white
            hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={() =>
              selectedVendor &&
              actionType &&
              handleAction(selectedVendor, actionType)
            }
            disabled={loadingStatus}
            className={`w-full sm:w-auto px-4 py-2 rounded-xl text-white transition disabled:opacity-50 ${modalConfig.btnColor}`}
          >
            {loadingStatus ? `${modalConfig.btnText}...` : modalConfig.btnText}
          </button>
        </div>
      </div>
    </div>
  )}
</div>

  );
};

export default VendorManagement;
