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
  Briefcase,
  X,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { openOrDownloadDocument } from "../../services/exportUtils";
import { showError, showSuccess } from "../../services/toast";
import ViewLocationModal from "../Model/MapViewLocationModel";
import { useLocation } from "react-router-dom";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
const CustomerManagment = () => {
  const { state } = useLocation();

  const [searchTerm, setSearchTerm] = useState(state?.query || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "update" | "view">("add");
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [customerData, SetCustomer] = useState<any>(null);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [comment, setComment] = useState("");
  const [checkAvaibility, setCheckAvaibility] = useState(false)

  const [actionType, setActionType] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [openDoc, setOpenDoc] = useState(false);
  const [currentDoc, setCurrentDoc] = useState<any>(null);
  const [loadingModel, setLoadingModel] = useState(false)
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState(state?.query || "");
  const [status, setStatus] = useState([])
  const [categories, setCategory] = useState<any[]>([])
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [openModalJob, setOpenModalJob] = useState(false)
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [vendors, setVendors] = useState();
  const [loadingVendor, setLoadingVendor] = useState(false);
  // Total count for pagination
  const [totalCount, setTotalCount] = useState(0);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: "",
  });
  const [loadingAction, setLoadingAction] = useState(false);
  const [assingLoding, setAssignLoading] = useState(true)
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignVendors, setAssignVendors] = useState([])
  const [selectedRow, setSelectedRow] = useState(null);
  const [range, setRange] = useState(20)

  const [selectedCustomer, setSelectedCustomer] = useState([])
  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    category: "Plumbing",
    registrationNumber: "",
    address: "",
    status: "pending",
  });
  const [expandedJob, setExpandedJob] = useState(null);

  const toggleExpand = (id) => {
    setExpandedJob(expandedJob === id ? null : id);
  };

  const GetCustomerList = async ({

    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    CategoryId?: number | string;
    Status?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setLoading(true);
    try {
      const filters: any = {};
      if (Search) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getCustomers(filters);

      console.log("Vendor List:", response?.data);
      SetCustomer(response?.data || []);
      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching customer list:", error.message || error);
      return null;
    } finally {
      setLoading(false);
    }
  };
  const handleStatusUpdate = async (status, successMsg, errorMsg) => {
    try {
      setLoadingAction(true);

      const formData = new FormData();
      formData.append("status", status);

      await apiService.updateCustomerStatus(formData, selectedCustomer?.id);

      showSuccess(successMsg);
      GetCustomerList({

        Search: debouncedSearch,
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn,
        SortOrder: sortOrder,
      });
      setShowModal(false);  // close modal on success

    } catch (err) {
      showError(errorMsg);
    } finally {
      setLoadingAction(false);
      setConfirmModal({ open: false, type: "" })
    }
  }

  const handleApprove = () =>
    handleStatusUpdate(2, "Customer Approved", "Failed to approve");

  const handleReject = () =>
    handleStatusUpdate(3, "Customer Rejected", "Failed to reject");

  const handleClinetAssingVendorList = async (jobId: any) => {
    setAssignLoading(true)
    setShowAssignModal(true)
    try {
      // fetch latest user details
      const response = await apiService.getClinetAssignVendor(jobId)
      const data = response?.data;

      setAssignVendors(data);
      setAssignLoading(false)
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      setAssignLoading(false)

    }
  };

  console.log("selectedCustomer", selectedRow)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);


  const handleCheckNearByVendor = async () => {
    try {
      setLoadingVendor(true);
      const filter = {
        CategoryId: selectedRow?.categoryId,
        Latitude: selectedRow?.latitude,       // replace with selectedRow.latitude
        Longitude: selectedRow?.longitude,    // replace with selectedRow.longitude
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
      const response = await apiService.getUserStatus();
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
          title: "Approve Customer",
          icon: <CheckCircle className="text-green-600 w-6 h-6" />,
          message:
            "Are you sure you want to approve this customer? Once approved, the customer will become Active.",
          btnText: "Approve",
          btnColor: "bg-green-600 hover:bg-green-700",
        };
      case "reject":
        return {
          title: "Reject Customer",
          icon: <XCircle className="text-red-600 w-6 h-6" />,
          message:
            "Are you sure you want to reject this customer? This customer will not be allowed in the system.",
          btnText: "Reject",
          btnColor: "bg-red-600 hover:bg-red-700",
        };
      case "delete":
        return {
          title: "Delete Customer",
          icon: <Trash2 className="text-gray-600 w-6 h-6" />,
          message:
            "Are you sure you want to delete this customer? This action cannot be undone.",
          btnText: "Delete",
          btnColor: "bg-gray-600 hover:bg-gray-700",
        };
      default:
        return null;
    }
  };




  const handleViewDetails = async (user: any) => {
    setSelectedCustomer(user);
    setShowModal(true)
    setModalType("view")    // ✅ show loader

    // try {
    //   // fetch latest user details
    //   const response = await apiService.getCustmerById(user?.clientId ? user?.clientId : user?.id)
    //   const data = response?.data ?? user;

    //   setSelectedCustomer(data);
    // } catch (error) {
    //   console.error("Failed to fetch user details:", error);
    //   // alert("Error loading user details. Please try again.");
    // } finally {
    //   setLoadingModel(false);   // ✅ stop loader
    // }
  };

  const handleJobDetails = async (user: any) => {
    setSelectedCustomer([]);
    setShowModal(true)
    setModalType("update")
    setLoadingModel(true)
    try {
      // fetch latest user details
      const response = await apiService.getCustmerJobById(user?.customerId ? user?.customerId : user?.id)
      const data = response?.data ?? user;

      setSelectedCustomer(data);
      setLoadingModel(false)

    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false);   // ✅ stop loader
    }
  };

  const modalConfig = getModalConfig();
  const getStatusBadge = (status: string) => {

    const statusConfig = {
      Approved: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Approved",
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
      color: "bg-yellow-100 text-yellow-800",
      icon: XCircle,
      text: "Pending",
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


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === "add") {
      const newVendor = {
        id: Date.now(),
        ...formData,
        joinDate: new Date().toISOString().split("T")[0],
        activeJobs: 0,
        completedJobs: 0,
        rating: 0,
        teamMembers: 0,
      };
      console.log("Creating new customer:", newVendor);
    } else {
      console.log("Updating customer:", selectedVendor?.id, formData);
    }
    setShowModal(false);
  };



  const handleAction = async (
    id: number,
    type: "approve" | "reject" | "delete"
  ) => {
    try {
      setLoadingModel(true);

      let response;
      if (type === "approve") {
        const payload = {
          "jobId": id?.id,
          "comments": comment,
          "serviceRange": range
        }
        response = await apiService.getCustomerJobApproveById(id?.id, payload);
      } else if (type === "reject") {
        const payload = {
          "jobId": id,
          "comments": comment,

        }
        response = await apiService.getCustomerJobRejectById(id, payload);
      } else if (type === "delete") {
        response = await apiService.deleteClientJob(id);
      } else {
        const payload = {
          "jobId": id,
          "vendorIds": selectedVendor,
          "serviceRange": range
        }
        response = await apiService.JobAssignToVendor(payload);
      }

      if (response?.statusCode === 200) {
        handleJobDetails(response?.data)
        showSuccess(
          type === "approve"
            ? "Job approved successfully "
            : type === "reject"
              ? "Job rejected successfully"
              : type === "delete"
                ? "Job deleted successfully"
                : "job assigned to vendor successfully"
        );
        setOpenModal(false); // ✅ close modal
        setSelectedVendor([]);
        setComment("");
      } else {
        showError("Something went wrong, please try again");
      }
    } catch (error: any) {
      // showError(error?.response?.data?.message || `Failed to ${type} job`);
    } finally {
      setLoadingModel(false);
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
    GetCustomerList({

      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value

    });

  };

  useEffect(() => {
    GetCategroiesList()
    GetUserStatusList()
  }, [])

  useEffect(() => {
    GetCustomerList({

      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
    });
  }, [categoryFilter, statusFilter, debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder]);

  console.log("selectedVendor", selectedVendor)
  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Customer Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Manage customer applications and partnerships
          </p>
        </div>
        {/* <button
          onClick={handleAddVendor}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </button> */}
      </div>

      {/* Stats Cards */}
      <div className="mt-4">
        <ModuleStatsTabs moduleId={2} />
      </div>

      {/* Filters and Search */}
      {loading ? (
        // 🔹 Loader State
        <TableSkeleton />

      ) :
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm mt-4 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
              <div className="w-full lg:max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search customer..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Customers Table */}
          <div className="hidden md:block overflow-x-auto">
            {customerData?.items?.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    {[
                      { key: "name", label: "company Logo" },
                      { key: "companyName", label: " Name" },

                      { key: "contactPerson", label: "Industry" },
                      { key: "registrationNumber", label: "Registration Number" },
                      { key: "vatNumber", label: "Vat Number" },
                      { key: "statusName", label: "Status" },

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
                  {customerData?.items?.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">

                      {/* ✅ Company Logo Preview */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img
                          src={
                            customer?.companyLogoPath
                              ? `${BASE_URL}/${customer.companyLogoPath}`
                              : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                          }

                          alt={customer?.companyLogoPath || "Company Logo"}
                          className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                      </td>

                      {/* Company Name */}
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">{customer.companyName}</div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{customer.industry}</td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{customer.registrationNumber}</div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900 dark:text-white">{customer.vatNumber}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">{getStatusBadge(customer.statusName)}</div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewDetails(customer)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleJobDetails(customer)}
                            title="job"
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Briefcase className="w-4 h-4" />
                          </button>
                          {/* Add more action buttons if needed */}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            ) : (
              // 🔹 Empty State
              <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
                <Users className="w-7 h-7 mb-2" />
                <p className="text-sm">No Customer found</p>
              </div>
            )}
          </div>

          {/* Mobile Card List */}
          <div className="block md:hidden">
            {customerData?.items?.length > 0 ? (
              <div className="p-3 space-y-4">
                {customerData?.items?.map((customer) => (
                  <div
                    key={customer.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              customer?.companyLogoPath
                                ? `${BASE_URL}/${customer.companyLogoPath}`
                                : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                            }
                            alt={customer?.companyLogoPath || "Company Logo"}
                            className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0"
                          />

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {customer.companyName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center truncate mt-1">
                              <Building2 className="w-3.5 h-3.5 mr-1 shrink-0" />
                              <span className="truncate">{customer.industry || "N/A"}</span>
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {getStatusBadge(customer.statusName)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-4">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            Registration
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-1 truncate">
                            {customer.registrationNumber || "N/A"}
                          </p>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            VAT Number
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-1 truncate">
                            {customer.vatNumber || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleViewDetails(customer)}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleJobDetails(customer)}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                        title="Job"
                      >
                        <Briefcase className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
                <Users className="w-7 h-7 mb-2" />
                <p className="text-sm">No Customer found</p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-4">
            <div className="hidden sm:block text-sm text-gray-700 dark:text-gray-300">
              Showing{" "}
              <span className="font-medium">{(pageNumber - 1) * pageSize + 1}</span>{" "}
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
                className="px-3 py-2 rounded-xl border text-sm font-medium border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                Prev
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: Math.ceil(totalCount / pageSize) }, (_, i) => i + 1)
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
                className="px-3 py-2 rounded-xl border text-sm font-medium border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                Next
              </button>

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageNumber(1);
                  setPageSize(Number(e.target.value));
                }}
                className="px-3 py-2 rounded-xl border text-sm border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-white"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>}

      {/* Vendor Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-900 rounded-t-[28px] sm:rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-2/3 max-h-[92dvh] sm:max-h-[90vh] flex flex-col animate-fadeIn relative pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto mt-2.5 mb-0.5 h-1.5 w-12 shrink-0 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />

            {/* ===== Loading Overlay ===== */}
            {loadingModel && (
              <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-50 rounded-2xl">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="text-gray-700 text-sm font-medium">      Loading customer job details...
                  </p>
                </div>
              </div>
            )}

            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl bg-gray-50 sticky top-0 z-10">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalType === "add"
                  ? "Add New Customer"
                  : modalType === "update"
                    ? "Job Detail"
                    : "Customer Details"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-5 sm:space-y-8">

              {modalType === "view" ? (
                <>
                  <div className="flex-1 overflow-y-auto space-y-5 sm:space-y-8">

                    {/* ====== Company Info ====== */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">🏢 Company </h4>
                      <div className="flex items-center gap-4 mb-4">
                        <img
                          src={
                            selectedCustomer?.companyLogoPath
                              ? `${BASE_URL}/${selectedCustomer.companyLogoPath}`
                              : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                          }

                          alt="Company Logo"
                          className="w-16 h-16 rounded-lg object-cover border"
                        />
                        <div>
                          <p><strong>Name:</strong> {selectedCustomer?.companyName}</p>
                          <p><strong>Registration No:</strong> {selectedCustomer?.registrationNumber}</p>
                          <p><strong>VAT No:</strong> {selectedCustomer?.vatNumber}</p>
                          <p><strong>Industry:</strong> {selectedCustomer?.industry}</p>
                          <p><strong>Industry:</strong> {selectedCustomer?.status}</p>

                        </div>
                      </div>
                    </div>

                    {/* ====== Contact Info ====== */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">📞 Contact </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li><strong>Contact Person:</strong> {selectedCustomer?.contact?.contactPerson}</li>
                        <li><strong>Designation:</strong> {selectedCustomer?.contact?.designation}</li>
                        <li><strong>Email:</strong> {selectedCustomer?.contact?.email}</li>
                        <li><strong>Mobile:</strong> {selectedCustomer?.contact?.mobile}</li>
                        <li><strong>Landline:</strong> {selectedCustomer?.contact?.landline}</li>
                      </ul>
                    </div>

                    {/* ====== Operational Info ====== */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">⚙️ Operational </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li><strong>Number of Employees:</strong> {selectedCustomer?.operational?.numberOfEmployees}</li>
                        <li><strong>Number of Sites:</strong> {selectedCustomer?.operational?.numberOfSites}</li>
                        <li><strong>Current Systems:</strong> {selectedCustomer?.operational?.currentSystems}</li>
                        <li><strong>Improvement Areas:</strong> {selectedCustomer?.operational?.improvementAreas}</li>
                        <li><strong>KPIs Tracked:</strong> {selectedCustomer?.operational?.kpIsTracked}</li>
                      </ul>
                    </div>

                    {/* ====== Service Requirements ====== */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">🧩 Service </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li><strong>Operations Management:</strong> {selectedCustomer?.serviceRequirement?.operationsManagement ? "Yes" : "No"}</li>
                        <li><strong>Field Service Tracking:</strong> {selectedCustomer?.serviceRequirement?.fieldServiceTracking ? "Yes" : "No"}</li>
                        <li><strong>Maintenance Scheduling:</strong> {selectedCustomer?.serviceRequirement?.maintenanceScheduling ? "Yes" : "No"}</li>
                        <li><strong>Performance Analytics:</strong> {selectedCustomer?.serviceRequirement?.performanceAnalytics ? "Yes" : "No"}</li>
                        <li><strong>Asset Management:</strong> {selectedCustomer?.serviceRequirement?.assetManagement ? "Yes" : "No"}</li>
                        <li><strong>Custom Module Development:</strong> {selectedCustomer?.serviceRequirement?.customModuleDevelopment ? "Yes" : "No"}</li>
                        <li><strong>Training & Support:</strong> {selectedCustomer?.serviceRequirement?.trainingAndSupport ? "Yes" : "No"}</li>
                        <li><strong>Other:</strong> {selectedCustomer?.serviceRequirement?.other || "N/A"}</li>
                      </ul>
                    </div>

                    {/* ====== Access Setup ====== */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">🔐 Access Setup</h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li><strong>Number of Users:</strong> {selectedCustomer?.accessSetup?.numberOfUsers}</li>
                        <li><strong>Access Levels:</strong> {selectedCustomer?.accessSetup?.accessLevels}</li>
                        <li><strong>Preferred Go-Live Date:</strong> {new Date(selectedCustomer?.accessSetup?.preferredGoLiveDate).toLocaleDateString()}</li>
                        <li><strong>Data Import Required:</strong> {selectedCustomer?.accessSetup?.dataImportRequired ? "Yes" : "No"}</li>
                        <li><strong>Integration Required:</strong> {selectedCustomer?.accessSetup?.integrationRequired ? "Yes" : "No"}</li>
                        <li><strong>Integration Systems:</strong> {selectedCustomer?.accessSetup?.integrationSystems}</li>
                      </ul>
                    </div>

                    {/* ====== Billing Info ====== */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">💳 Billing </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li><strong>Billing Contact:</strong> {selectedCustomer?.billing?.billingContact}</li>
                        <li><strong>Billing Email:</strong> {selectedCustomer?.billing?.billingEmail}</li>
                        <li><strong>Billing Cycle:</strong> {selectedCustomer?.billing?.billingCycle}</li>
                        <li><strong>Purchase Order Required:</strong> {selectedCustomer?.billing?.purchaseOrderRequired ? "Yes" : "No"}</li>
                        <li><strong>Payment Method:</strong> {selectedCustomer?.billing?.paymentMethod}</li>
                      </ul>

                    </div>



                  </div>

                </>

              ) : (
                // === Form (Add/Edit Vendor) ===
                <div className="space-y-6">
                  {!selectedCustomer?.length > 0 && !loadingModel ? (
                    <div className="flex flex-col items-center justify-center py-10 text-gray-500 dark:text-gray-400">
                      <Briefcase className="w-6 h-6 mb-2" />
                      <p className="text-sm">No Job Found</p>
                    </div>
                  ) : (
                    <>
                      {selectedCustomer?.length > 0 &&
                        selectedCustomer?.map((job) => (
                          <div
                            key={job.id}
                            className="bg-white shadow-md rounded-xl p-4 border relative"
                          >
                            {/* --- Top Section (Summary) --- */}
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4 w-full">

                                {/* Job Number */}
                                <div>
                                  <p className="text-xs text-gray-500">Job Number</p>
                                  <p className="font-semibold">{job.jobNumber}</p>
                                </div>

                                {/* Title */}
                                <div>
                                  <p className="text-xs text-gray-500">Title</p>
                                  <p className="text-sm">{job.title}</p>
                                </div>

                                {/* Client */}
                                <div>
                                  <p className="text-xs text-gray-500">Coustmer</p>
                                  <p className="text-sm">{job.customerName}</p>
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
                                  <p className="text-xs text-gray-500 mb-1">Assign Vendor</p>
                                  <button
                                    type="button"
                                    className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 transition"
                                    title="Assign Vendor"
                                    onClick={() => handleClinetAssingVendorList(job.id)}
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
                              {job?.statusName === "Pending" && (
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
                                                      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/10 backdrop-blur-sm sm:items-center sm:p-4">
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
                                                            Review vendors assigned to this job. Each card shows vendor details and current status.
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
                                                            ) : assignVendors && assignVendors.length > 0 ? (
                                                              assignVendors.map((vendor) => (
                                                                <div
                                                                  key={vendor.id}
                                                                  className="flex items-center justify-between p-4 border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 bg-gray-50 hover:bg-white"
                                                                >
                                                                  {/* Left Section */}
                                                                  <div className="flex items-center gap-3">
                                                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                                                      {vendor.vendorName.charAt(0).toUpperCase()}
                                                                    </div>
                                                                    <div>
                                                                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                                                                        {vendor.vendorName}
                                                                      </h3>
                                                                      <p className="text-xs text-gray-500">{vendor.vendorEmail}</p>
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
                                                                            : vendor.status === "Completed"
                                                                              ? "bg-emerald-100 text-emerald-700"
                                                                              : vendor.status === "InProgress"
                                                                                ? "bg-indigo-100 text-indigo-700"
                                                                                : vendor.status === "Locked"
                                                                                  ? "bg-gray-300 text-gray-700"
                                                                                  : vendor.status === "OnHold"
                                                                                    ? "bg-yellow-100 text-yellow-700"
                                                                                    : vendor.status === "Pending"
                                                                                      ? "bg-orange-100 text-orange-700"
                                                                                      : vendor.status === "Rejected"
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
                                  <p className="text-xs text-gray-500">Coustmer Email</p>
                                  <p>{job.customerEmail}</p>
                                </div>

                                <div>
                                  <p className="text-xs text-gray-500">Coustmer Phone</p>
                                  <p>{job.customerPhone}</p>
                                </div>



                                <div>
                                  <p className="text-xs text-gray-500">Estimated Hours</p>
                                  <p>{job.estimatedHours || "N/A"}</p>
                                </div>

                                <div className="md:col-span-3">
                                  <p className="text-xs text-gray-500">Job Location</p>
                                  <div className="flex items-center mt-1">
                                    <MapPin
                                      onClick={() => {
                                        setIsViewOpen(true);
                                        setSelectedLocation({
                                          latitude: Number(job?.latitude),
                                          longitude: Number(job?.longitude),
                                          serviceRadius: Number(job.serviceRange || 20),
                                        });
                                      }}
                                      className="w-4 h-4 mr-1 text-blue-500 cursor-pointer"
                                    />
                                    <p>{job.location}</p>
                                  </div>
                                </div>

                                <div className="md:col-span-3">
                                  <p className="text-xs text-gray-500">Description</p>
                                  <p>{job.description}</p>
                                </div>

                              </div>
                            )}
                          </div>
                        ))}
                    </>)}
                </div>

              )}


              {openDoc && currentDoc && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm transition-opacity duration-300 sm:items-center sm:p-4">
                  <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col animate-fadeIn border border-gray-200">

                    {/* Header */}
                    <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200  rounded-t-2xl">
                      <div className="flex items-center gap-3">
                        <span className="text-white text-2xl">📄</span>
                        <div>
                          <h3 className="text-lg font-semibold ">
                            Document Preview
                          </h3>
                          <span className="text-sm ">
                            {currentDoc?.docType}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => setOpenDoc(false)}
                        className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-2 transition-colors"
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
                      ) : /\.(doc|docx)$/i.test(currentDoc?.uri) ? (
                        <iframe
                          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                            currentDoc?.uri
                          )}`}
                          title="Word Preview"
                          className="w-full h-full"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">
                          ⚠️ Preview not available
                        </div>
                      )}
                    </div>


                    {/* Footer */}
                    <div className="px-6 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50 rounded-b-2xl">
                      <button
                        onClick={() => setOpenDoc(false)}
                        className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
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
              {openModal && selectedRow !== null && modalConfig && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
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
                            {actionType === "approve" ? "Approval Comment" : "Rejection Reason"}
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
                                      There are <span className="font-medium">{vendors?.length}</span>{" "}
                                      vendors within the service range{" "}
                                      <span className="font-medium">{range} km</span>. Once you
                                      accept, the job will be notified to these vendors for quotation.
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
                                    {loadingVendor ? "Checking..." : "Check Availability"}
                                  </button>
                                </>
                              )}
                            </>
                          )}

                          {/* ❌ No Vendors Found */}
                          {vendors && vendors?.length === 0 && (
                            <>
                              <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-3">
                                <div className="flex items-start gap-2 text-gray-700">
                                  <XCircle className="h-5 w-5 text-gray-500 mt-0.5" />
                                  <div className="flex-1 text-sm">
                                    <p>
                                      There are no vendors within the service range{" "}
                                      <span className="font-medium">{range} km</span>. You can check by
                                      increasing the service range.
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
                                            <p className="font-medium text-gray-800 dark:text-white">{vendor.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-300">
                                              {vendor?.serviceRange} km from job location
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
                        {loadingModel ? `${modalConfig.btnText}...` : modalConfig.btnText}
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
            {modalType === "view" && (
              <div className="sticky bottom-0 left-0 w-full bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3.5 sm:py-5 rounded-b-2xl flex flex-wrap justify-end gap-3 sm:gap-4 z-20">

                {/* Close Button */}
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>

                {/* Reject / Approve Logic */}
                {selectedCustomer?.status === 1 &&

                  <button
                    onClick={() => setConfirmModal({ open: true, type: "reject" })}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    Reject
                  </button>}
                {selectedCustomer?.status === 1 &&
                  <button
                    onClick={() => setConfirmModal({ open: true, type: "approve" })}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Approve
                  </button>}



              </div>
            )}

          </div>
        </div>





      )}

      {confirmModal.open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fadeIn sm:items-center sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 sm:w-[380px] p-6 border border-gray-200">

            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              {confirmModal.type === "approve" ? "Approve Customer?" : "Reject Customer?"}
            </h3>

            <p className="text-gray-600 mb-6">
              Are you sure you want to
              <span className="font-semibold">
                {" "}{confirmModal.type === "approve" ? "approve" : "reject"}{" "}
              </span>
              this customer?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal({ open: false, type: "" })}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              {confirmModal.type !== "approve" ? <button
                onClick={handleReject}
                disabled={loadingAction}
                className={`px-4 py-2 rounded-lg text-white bg-red-500 hover:bg-red-600 
        ${loadingAction && "opacity-50 cursor-not-allowed"}`}
              >
                {loadingAction ? "Processing..." : "Reject"}
              </button>
                :
                <button
                  onClick={handleApprove}
                  disabled={loadingAction}
                  className={`px-4 py-2 rounded-lg text-white bg-green-600 hover:bg-green-700 
        ${loadingAction && "opacity-50 cursor-not-allowed"}`}
                >
                  {loadingAction ? "Processing..." : "Approve"}
                </button>}

            </div>
          </div>
        </div>
      )}


      <ViewLocationModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        latitude={Number(selectedLocation?.latitude)}
        longitude={Number(selectedLocation?.longitude)}
        serviceRadius={Number(selectedLocation?.serviceRange * 1000) || 20000}
      />

      {openModal && selectedVendor !== null && modalConfig && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2 dark:text-white">
              {modalConfig.icon}
              {modalConfig.title}
            </h2>
            <p className="mt-4 text-gray-600">{modalConfig.message}</p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setOpenModal(false)}
                disabled={loadingStatus}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition disabled:opacity-50 dark:text-white dark:bg-gray-600 dark:hover:bg-gray-700"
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
                className={`px-4 py-2 rounded-lg text-white transition disabled:opacity-50 ${modalConfig.btnColor}`}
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

export default CustomerManagment;
