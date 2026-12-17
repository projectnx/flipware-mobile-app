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
    HelpCircleIcon,
    AlertTriangle,
    Flame,
    ArrowUp,
    ArrowDown,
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
        GetSupportList({
            Status: statusFilter !== "all" ? statusFilter : undefined,
            Search: debouncedSearch || undefined,
            PageNumber: pageNumber,
            PageSize: pageSize,
            SortColumn: sortColumn,
            SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
        });
        // refetch data with updated sorting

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
                icon: HelpCircleIcon, // or CircleDot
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


            const response = await apiService.createSupport(formData);
            showSuccess("Ticket created successfully!");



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

    const isDisabled =
        !formData.name ||
        !formData.email ||
        !formData.contactNumber ||
        !formData.ticketType ||
        (formData.ticketType === 99 && !formData.otherType) ||
        !formData.priority ||
        !formData.subject ||
        !formData.message;

    return (
        <div className="space-y-8">
            {/* ------------------------------------------------------ */}
            {/* PAGE HEADER */}
            {/* ------------------------------------------------------ */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Support Management</h1>
                    <p className="text-gray-600">Manage support tickets and user issues</p>
                </div>

                <button
                    onClick={handleAddTeam}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Support
                </button>
            </div>

            {/* ------------------------------------------------------ */}
            {/* SUPPORT FORM (TOP SECTION) */}
            {/* ------------------------------------------------------ */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    📝 Create / Update Support Ticket
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Grid Inputs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Name */}
                        <div>
                            <label className="text-sm font-medium text-gray-700">Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="mt-1 block w-full border rounded-lg px-3 py-2"
                                required
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="text-sm font-medium text-gray-700">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="mt-1 block w-full border rounded-lg px-3 py-2"
                            />
                        </div>

                        {/* Contact */}
                        <div>
                            <label className="text-sm font-medium text-gray-700">Contact Number</label>
                            <input
                                type="text"
                                value={formData.contactNumber}
                                onChange={(e) =>
                                    setFormData({ ...formData, contactNumber: e.target.value })
                                }
                                className="mt-1 block w-full border rounded-lg px-3 py-2"
                            />
                        </div>

                        {/* Ticket Type */}
                        <div>
                            <label className="text-sm font-medium text-gray-700">Ticket Type</label>
                            <select
                                value={formData.ticketType}
                                onChange={(e) =>
                                    setFormData({ ...formData, ticketType: Number(e.target.value) })
                                }
                                className="mt-1 block w-full border rounded-lg px-3 py-2"
                            >
                                <option value="">Select Type</option>
                                {tickets?.map((e) => (
                                    <option value={e?.id}>{e?.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Other Type */}
                        {formData.ticketType === 99 && (
                            <div>
                                <label className="text-sm font-medium text-gray-700">Other Type</label>
                                <input
                                    type="text"
                                    value={formData.otherType}
                                    onChange={(e) =>
                                        setFormData({ ...formData, otherType: e.target.value })
                                    }
                                    className="mt-1 block w-full border rounded-lg px-3 py-2"
                                    placeholder="Specify if 'Other'"
                                />
                            </div>
                        )}

                        {/* Priority */}
                        <div>
                            <label className="text-sm font-medium text-gray-700">Priority</label>
                            <select
                                value={formData.priority}
                                onChange={(e) =>
                                    setFormData({ ...formData, priority: Number(e.target.value) })
                                }
                                className="mt-1 block w-full border rounded-lg px-3 py-2"
                            >
                                <option value="">Select Priority</option>
                                {Priorities?.map((e) => (
                                    <option value={e?.id}>{e?.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Subject */}
                        <div>
                            <label className="text-sm font-medium text-gray-700">Subject</label>
                            <input
                                type="text"
                                value={formData.subject}
                                onChange={(e) =>
                                    setFormData({ ...formData, subject: e.target.value })
                                }
                                className="mt-1 block w-full border rounded-lg px-3 py-2"
                            />
                        </div>
                    </div>

                    {/* Message */}
                    <div>
                        <label className="text-sm font-medium text-gray-700">Message</label>
                        <textarea
                            rows={4}
                            value={formData.message}
                            onChange={(e) =>
                                setFormData({ ...formData, message: e.target.value })
                            }
                            className="mt-1 block w-full border rounded-lg px-3 py-2"
                        ></textarea>
                    </div>

                    {/* Form Footer Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => setShowModal(false)}
                            className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-100"
                        >
                            Cancel
                        </button>

                        <button
  type="submit"
  disabled={isDisabled || loading}
  className={`px-4 py-2 rounded-lg text-white ${
    isDisabled || loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
  }`}
>
  {loading ? "Please wait..." : modalType === "add" ? "Create Support" : "Update Support"}
</button>


                    </div>
                </form>
            </div>

            {/* ------------------------------------------------------ */}
            {/* SUPPORT TABLE LIST (BOTTOM SECTION) */}
            {/* ------------------------------------------------------ */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-6 border-b">
                    <h2 className="text-lg font-semibold text-gray-900">📋 Support Tickets</h2>

                    {/* Search + Filters */}



                    {/* Filters and Search */}
                  {loading ? (
            // Loader
            <TableSkeleton />
          ) : (   <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <div className="flex-1 max-w-sm">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search supports..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 dark:text-white dark:bg-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 items-center">
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                                    >
                                        <option value="all">All Status</option>
                                        {Status?.map((role) => {
                                            return (
                                                <option key={role.id} value={role.id}>
                                                    {role.name}
                                                </option>
                                            );
                                        })}
                                    </select>
                                    {/* <button className="px-3 py-2 border border-gray-300 rounded-lg : flex items-center text-sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </button> */}

                                </div>
                            </div>
                        </div>

                        {/* Supports Table & Mobile Cards */}
                        <div className="overflow-x-auto">
                            {  teamsData?.items?.length > 0 ? (
                                <>
                                <div className="block md:hidden divide-y divide-gray-200">
                                    {teamsData?.items?.map((support) => (
                                        <div key={support.id} className="p-4 flex items-center justify-between gap-3 bg-white">
                                            <div className="min-w-0 space-y-1">
                                                <div className="text-xs font-mono text-gray-500">
                                                    {support?.ticketNumber}
                                                </div>
                                                <div className="text-sm font-semibold text-gray-900 truncate">
                                                    {support?.subject}
                                                </div>
                                                <div>{getStatusBadge(support?.statusName)}</div>
                                            </div>
                                            <button
                                                onClick={() => handleViewTeam(support)}
                                                className="px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium inline-flex items-center gap-1 shrink-0"
                                            >
                                                <Eye className="w-4 h-4" />
                                                View
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <div className="hidden md:block">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {[{ key: "ticketNumber", label: "Ticket " },
                                            { key: "Name", label: "Name" },
                                            { key: "Status", label: "Status" },
                                            { key: "Actions", label: "Actions", sortable: false },
                                            ].map((col) => (
                                                <th
                                                    key={col.key}
                                                    onClick={() =>
                                                        col.sortable !== false && handleSort(col.key)
                                                    }
                                                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.sortable !== false ? "cursor-pointer" : ""
                                                        }`}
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

                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {teamsData?.items?.map((support) => (
                                            <tr
                                                key={support.id}
                                                className="hover:bg-gray-100 dark:hover:bg-gray-700"
                                            >
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {support?.ticketNumber}
                                                        </div>

                                                    </div>
                                                </td>


                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {support?.subject}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {getStatusBadge(support?.statusName)}
                                                </td>

                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            onClick={() => handleViewTeam(support)}
                                                            className="text-blue-600 hover:text-blue-900"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>

                                                        {/* <button
                                                    onClick={() => openStatusModal(support)}
                                                    className="text-blue-600 hover:text-blue-900 ml-3"
                                                >
                                                    <RefreshCcw className="w-4 h-4" />
                                                </button> */}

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
                                    <p className="text-sm">No supports found</p>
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
                                    (_, i) => i + 1
                                )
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
                                    className="sm:ml-3 px-3 py-2 border rounded-md text-sm  dark:text-white dark:bg-gray-700"
                                >
                                    <option value={5}>5 / page</option>
                                    <option value={10}>10 / page</option>
                                    <option value={20}>20 / page</option>
                                </select>
                            </div>
                        </div>
                    </div>)}



                    {/* Support Modal */}
                    {showModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
                            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-2/3 max-h-[90dvh] flex flex-col">
                                {/* ===== Header (Fixed) ===== */}
                                <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        {modalType === "add"
                                            ? "Create New Support"
                                            : modalType === "edit"
                                                ? "Edit Support"
                                                : "Support Details"}
                                    </h3>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="text-gray-400 hover:text-gray-600 text-xl"
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* ===== Body (Scrollable) ===== */}
                                <div className="flex-1 overflow-y-auto p-6">
                                    {loadingModel ? (
                                        <div className="flex flex-col items-center justify-center py-10">
                                            <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                            <p className="text-gray-700 text-sm font-medium">
                                                Loading support details...
                                            </p>
                                        </div>
                                    ) : modalType === "view" ? (
                                        <>
                                            {/* ====== Ticket Information Section ====== */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {/* Ticket Info */}
                                                <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                                                    <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">
                                                        🎫 Ticket Information
                                                    </h4>

                                                    <ul className="space-y-1 text-sm text-gray-700">
                                                        <li>
                                                            <strong>Ticket No:</strong> {selectedTicket?.ticketNumber}
                                                        </li>
                                                        <li>
                                                            <strong>Subject:</strong> {selectedTicket?.subject}
                                                        </li>
                                                        <li>
                                                            <strong>Message:</strong> {selectedTicket?.message}
                                                        </li>
                                                        <li>
                                                            <strong>Created At:</strong>{" "}
                                                            {new Date(selectedTicket?.createdAt).toLocaleString()}
                                                        </li>
                                                        <li>
                                                            <strong>Type:</strong>{" "}
                                                            {selectedTicket?.ticketTypeName}
                                                        </li>

                                                        <li>
                                                            <strong>Priority:</strong>{" "}
                                                            <span
                                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${priorityMap[selectedTicket?.priority]?.class
                                                                    }`}
                                                            >
                                                                {(() => {
                                                                    const Icon = priorityMap[selectedTicket?.priority]?.icon;
                                                                    return Icon ? <Icon className="w-3 h-3" /> : null;
                                                                })()}
                                                                {priorityMap[selectedTicket?.priority]?.label || "Unknown"}
                                                            </span>
                                                        </li>

                                                        <li>
                                                            <strong>Status:</strong>{" "}
                                                            <span
                                                                className="px-2 py-0.5 rounded-full text-xs font-medium"
                                                            >
                                                                {getStatusBadge(selectedTicket?.statusName)}
                                                            </span>
                                                        </li>
                                                    </ul>
                                                </div>

                                                {/* User Info */}
                                                <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                                                    <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">
                                                        👤 User Information
                                                    </h4>

                                                    <ul className="space-y-1 text-sm text-gray-700">
                                                        <li>
                                                            <strong>Name:</strong> {selectedTicket?.name}
                                                        </li>
                                                        <li>
                                                            <strong>Email:</strong> {selectedTicket?.email}
                                                        </li>
                                                        <li>
                                                            <strong>Contact:</strong> {selectedTicket?.contactNumber}
                                                        </li>
                                                        <li>
                                                            <strong>Other Type:</strong> {selectedTicket?.otherType}
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </>

                                    ) : (
                                        // ====== Add/Edit Form ======
                                        ''
                                    )}
                                </div>
                            </div>
                        </div>
                    )}



                </div>
            </div>
        </div>
    );
};

export default SupportManagement;
