import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  Users,
  User,
  MapPin,
  Calendar,
  Download,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Clock,
  HelpCircle,
  RefreshCcw,
  X,
  Flame,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  HelpCircleIcon,
  HelpingHand,
  LucideHelpingHand,
  CircleDot,
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { string } from "yup";
import { useAuth } from "../../contexts/AuthContext";
import TableSkeleton from "../../services/TableSkeleton";

const SupportManagement = () => {
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectMember, setMember] = useState<any>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [teamsData, setTeam] = useState([]);
  const [vendor, setVendor] = useState<any>([]);
  const [userData, setUsers] = useState<any[]>([]);
  const [deleteTeamId, setDeleteTeamId] = useState<Number>(0);
  const [loadingModel, setLoadingModel] = useState(false);
  const [status, setStatus] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tickets, setTickets] = useState([]);
  const [Priorities, setPriorities] = useState([]);
  const [Status, setStatuses] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState()
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [currentSupport, setCurrentSupport] = useState(null);


  const [formData, setFormData] = useState({
    userId: user?.id,
    name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
    email: user?.email,
    ticketNumber: "",
    contactNumber: "",
    ticketType: "",
    otherType: "",
    priority: "",
    subject: "",
    message: "",
  });

  const openStatusModal = (support) => {
    setCurrentSupport(support);
    setSelectedStatus(support?.status || "");
    setIsStatusModalOpen(true);
  };

  const closeStatusModal = () => {
    setIsStatusModalOpen(false);
    setSelectedStatus("");
    setCurrentSupport(null);
  };

  useEffect(() => {

    setFormData({
      ...formData, userId: user?.id,
      name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
      email: user?.email,
    })


  }, [user, showModal])

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // toggle asc/desc
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc"); // default when switching column
    }

    // refetch data with updated sorting
    GetSupportList({
      Status: statusFilter !== "all" ? statusFilter : undefined,
      Search: debouncedSearch || undefined,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
    });
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchTerm]);

  const GetSupportList = async ({
    Status,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    Status?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setLoading(true);

    const filters: any = {};

    if (Status && Status !== "all") filters.Status = Status;
    if (Search) filters.Search = debouncedSearch.trim();
    if (PageNumber) filters.PageNumber = PageNumber;
    if (PageSize) filters.PageSize = PageSize;
    if (SortColumn) filters.SortColumn = SortColumn;
    if (SortOrder) filters.SortOrder = SortOrder;
    try {
      const response = await apiService.getSupports(filters);

      console.log("Support List:", response?.data);
      setTeam(response?.data);
      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching support list:", error.message || error);
      return null;
    } finally {
      setLoading(false);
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


  const UpdateStatus = async () => {

    const data = {
      "status": Number(selectedStatus)
    }
    try {
      const response = await apiService.SupportStatusUpdate(currentSupport?.id, data);
      closeStatusModal()
      GetSupportList()
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  }

  const GetUserList = async (id: string) => {
    try {
      const response = await apiService.getUserByVendorId(id);
      console.log("User List:", response?.data);
      setUsers(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GeticketTypesList = async () => {
    try {
      const response = await apiService.getTicketTypes();

      setTickets(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GeticketStatusList = async () => {
    try {
      const response = await apiService.getTicketStatus();

      setStatuses(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  const GeticketPrioritiesList = async () => {
    try {
      const response = await apiService.getTicketPriorities();

      setPriorities(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  console.log("selectedTicket", selectedTicket)
  const GetUserStatusList = async () => {
    try {
      const response = await apiService.getTeamStatus();
      console.log("User ROle List:", response);
      setStatus(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    GetVendorList();
    GetUserStatusList();
    GeticketTypesList();
    GeticketPrioritiesList();
    GeticketStatusList();
  }, []);

   useEffect(() => {
      GetSupportList({
        Status: statusFilter !== "all" ? statusFilter : undefined,
        Search: debouncedSearch,
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn,
        SortOrder: sortOrder,
      });
    }, [statusFilter, debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder]);

  useEffect(() => {
    if (formData?.vendorId) {
      GetUserList(formData?.vendorId);
    }
  }, [formData?.vendorId]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Open: {
        color: "bg-blue-100 text-blue-800",
        icon: CircleDot , // or CircleDot
        text: "Open",
      },
      InProgress: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "In Progress",
      },
      Closed: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Closed",
      },
      Cancelled: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Cancelled",
      },
    };

    const defaultConfig = {
      color: "bg-gray-100 text-gray-800",
      icon: HelpCircle,
      text: "Unknown",
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || defaultConfig;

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


  const priorityMap: any = {
    4: {
      label: "Critical",
      class: "bg-red-700 text-white",
      icon: Flame,
    },
    3: {
      label: "High",
      class: "bg-red-100 text-red-700",
      icon: AlertTriangle,
    },
    2: {
      label: "Medium",
      class: "bg-yellow-100 text-yellow-700",
      icon: ArrowUp,
    },
    1: {
      label: "Low",
      class: "bg-green-100 text-green-700",
      icon: ArrowDown,
    },
  };

  const handleAddTeam = () => {
    setModalType("add");
    setSelectedTeam(null);
    setFormData({
      name: "",
      vendorId: "",
      teamLeadId: "",
      specialization: "",
      location: "",
      status: "",
    });
    setShowModal(true);
  };
  const handleEditTeam = async (support: any) => {
    setModalType("edit");
    setShowModal(true);
    setLoadingModel(true);
    setFormData(support)
    setLoadingModel(false)
  };

  // 🔹 View Handler
  const handleViewTeam = async (support: any) => {
    setModalType("view");
    setShowModal(true);
    setLoadingModel(true);
    setSelectedTicket(support)
    setLoadingModel(false)
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (selectedTeam?.id) {
        const selectedLead = userData.find(
          (e) => `${e.firstName} ${e.lastName}` === formData?.teamLeadId
        );

        const data = {
          ...formData,
          teamLeadId: selectedLead ? selectedLead.id : null, // overwrite with numeric ID
        };

        const response = await apiService.updateTeam(selectedTeam?.id, data);
        showSuccess("Support updated successfully!");
        if (response?.data?.id && selectMember?.length > 0) {
          const merged = [
            ...new Map(
              [...formData.members, ...selectMember].map((m) => [
                m.userId || m.userName,
                m,
              ])
            ).values(),
          ];

          await apiService.AddTeamInMember(response?.data?.id, merged);
          showSuccess("Support member added successfully");
          setLoading(false);
        }
      } else {

        const response = await apiService.createSupport(formData);
        showSuccess("Ticket created successfully!");

      }

      // ✅ success
      setShowModal(false);

      GetSupportList();
    } catch (err: any) {
      console.error("Error creating user:", err);
      showError(err?.response?.data?.message || "Failed to create support");
      setLoading(false);
      // toast.error("Failed to create user");
    } finally {
      setShowModal(false);
      setLoading(false);
    }
  };

  const handleDeleteTeam = (teamId: number) => {
    setOpenModal(true);
    setDeleteTeamId(teamId);
  };
  console.log("deleteTeamId", deleteTeamId);

  const handleDelete = async () => {
    try {
      await apiService.deleteTeam(deleteTeamId);
      showSuccess("Support deleted successfully!");
      GetSupportList();
      setOpenModal(false);
      setLoading(false);
    } catch (error) {
      showError(error.message);
    }
  };

  return (
    <div className="w-full px-3 sm:px-6 py-4 pb-20">
  {/* ================= HEADER ================= */}
  <div className="flex items-start justify-between gap-3">
    <div>
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
        Support Management
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
        Manage support tickets and assignments
      </p>
    </div>

    {/* Desktop Button */}
    <button
      onClick={handleAddTeam}
      className="hidden sm:flex bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl items-center shadow-sm"
    >
      <Plus className="w-4 h-4 mr-2" />
      Create Ticket
    </button>
  </div>

  {/* Mobile FAB */}
  <button
    onClick={handleAddTeam}
    className="sm:hidden fixed bottom-6 right-5 z-40 w-14 h-14 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center active:scale-95"
  >
    <Plus className="w-6 h-6" />
  </button>

  {/* ================= STATS (APK Compact) ================= */}
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
    <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-xl">
          <Users className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Total</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            47
          </p>
        </div>
      </div>
    </div>

    <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="flex items-center gap-3">
        <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-xl">
          <CheckCircle className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Active</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            42
          </p>
        </div>
      </div>
    </div>

    <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="flex items-center gap-3">
        <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-xl">
          <User className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Members</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            156
          </p>
        </div>
      </div>
    </div>

    <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="flex items-center gap-3">
        <div className="bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded-xl">
          <Clock className="w-5 h-5 text-yellow-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Rating</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            4.7
          </p>
        </div>
      </div>
    </div>
  </div>

  {/* ================= FILTERS ================= */}
  <div className="mt-4 bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-3">
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search */}
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-sm rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Status */}
      <div className="sm:w-52">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-3 text-sm rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          {Status?.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  </div>

  {/* ================= LIST / TABLE ================= */}
  <div className="mt-4">
    {loading ? (
      <TableSkeleton />
    ) : teamsData?.items?.length > 0 ? (
      <>
        {/* ===== MOBILE CARD LIST ===== */}
        <div className="block sm:hidden space-y-3">
          {teamsData.items.map((support) => (
            <div
              key={support.id}
              className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    #{support?.ticketNumber}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                    {support?.subject}
                  </p>
                </div>

                <div className="shrink-0">
                  {getStatusBadge(support?.statusName)}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 mt-4">
                <button
                  onClick={() => handleViewTeam(support)}
                  className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-medium"
                >
                  View
                </button>

                <button
                  onClick={() => openStatusModal(support)}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-800 text-sm font-medium"
                >
                  Update
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ===== DESKTOP TABLE ===== */}
        <div className="hidden sm:block bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  {[
                    { key: "ticketNumber", label: "Ticket" },
                    { key: "Name", label: "Subject" },
                    { key: "Status", label: "Status" },
                    { key: "Actions", label: "Actions", sortable: false },
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() =>
                        col.sortable !== false && handleSort(col.key)
                      }
                      className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider
                      text-gray-500 dark:text-gray-300
                      ${col.sortable !== false ? "cursor-pointer" : ""}`}
                    >
                      {col.label}
                      {col.sortable !== false && sortColumn === col.key && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="bg-white dark:bg-gray-950 divide-y divide-gray-200 dark:divide-gray-800">
                {teamsData.items.map((support) => (
                  <tr
                    key={support.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900"
                  >
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {support?.ticketNumber}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      {support?.subject}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {getStatusBadge(support?.statusName)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleViewTeam(support)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => openStatusModal(support)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <RefreshCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination (Desktop only) */}
          <div className="hidden sm:flex items-center justify-between border-t border-gray-200 dark:border-gray-800 px-4 py-3">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Showing {(pageNumber - 1) * pageSize + 1} to{" "}
              {Math.min(pageNumber * pageSize, totalCount)} of {totalCount}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={pageNumber === 1}
                className="px-3 py-1 rounded-xl border text-sm disabled:opacity-50"
              >
                Prev
              </button>

              <button
                onClick={() =>
                  setPageNumber((prev) =>
                    prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev,
                  )
                }
                disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                className="px-3 py-1 rounded-xl border text-sm disabled:opacity-50"
              >
                Next
              </button>

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageNumber(1);
                  setPageSize(Number(e.target.value));
                }}
                className="ml-2 px-3 py-1 rounded-xl border text-sm dark:bg-gray-900 dark:text-white"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      </>
    ) : (
      <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-10 text-center text-gray-500">
        <Users className="w-6 h-6 mx-auto mb-2" />
        <p className="text-sm">No tickets found</p>
      </div>
    )}
  </div>

  {/* ================= DELETE MODAL (BOTTOM SHEET) ================= */}
  {openModal && deleteTeamId !== null && (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
      <div className="w-full sm:max-w-md bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Delete Ticket
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Are you sure you want to delete this ticket? This action cannot be
          undone.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setOpenModal(false)}
            disabled={loading}
            className="w-1/2 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-900 text-sm"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={loading}
            className="w-1/2 px-4 py-3 rounded-2xl bg-red-600 text-white text-sm disabled:opacity-60"
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  )}

  {/* ================= STATUS MODAL (BOTTOM SHEET) ================= */}
  {isStatusModalOpen && (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
      <div className="w-full sm:max-w-md bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Update Status
          </h2>

          <button onClick={closeStatusModal} className="w-10 h-10 rounded-xl border flex items-center justify-center">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Select Status
          </label>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-3 rounded-2xl border dark:bg-gray-900 dark:text-white"
          >
            <option value="">-- Select Status --</option>
            {Status?.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={closeStatusModal}
            className="w-1/2 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-900 text-sm"
          >
            Cancel
          </button>

          <button
            onClick={UpdateStatus}
            className="w-1/2 px-4 py-3 rounded-2xl bg-blue-600 text-white text-sm"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  )}
</div>

  );
};

export default SupportManagement;
