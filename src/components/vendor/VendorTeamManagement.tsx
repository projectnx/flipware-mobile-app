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
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { string } from "yup";
import { useAuth } from "../../contexts/AuthContext";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";


const TeamManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false)
  const [loadingModel, setLoadingModel] = useState(false)

  const [openModal, setOpenModal] = useState(false);
  const [selectMember, setMember] = useState<any>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [teamsData, setTeam] = useState([])
  const [vendor, setVendor] = useState<any>([])
  const [userData, setUsers] = useState<any[]>([]);
  const [deleteTeamId, setDeleteTeamId] = useState<Number>(0)
  const [status, setStatus] = useState([])
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const { user, isLoading } = useAuth();

  const teams = [
    {
      id: 1,
      name: "Plumbing Team Alpha",
      vendorId
        : "ABC Plumbing Services",
      teamLeadId
        : "John Smith",
      members: ["John Smith", "Mike Johnson", "Sarah Wilson"],
      specialization: "Emergency Plumbing",
      status: "active",
      location: "Downtown District",
      activeJobs: 3,
      completedJobs: 45,
      rating: 4.8,
      createdDate: "2024-01-15",
    },
    {
      id: 2,
      name: "Electrical Maintenance Crew",
      vendorId
        : "ElectriTech Solutions",
      teamLeadId
        : "Sarah Johnson",
      members: ["Sarah Johnson", "David Brown", "Lisa Davis"],
      specialization: "Electrical Systems",
      status: "active",
      location: "Business District",
      activeJobs: 2,
      completedJobs: 67,
      rating: 4.9,
      createdDate: "2024-01-10",
    },
    {
      id: 3,
      name: "HVAC Specialists",
      vendorId
        : "CoolAir HVAC",
      teamLeadId
        : "Mike Wilson",
      members: ["Mike Wilson", "Tom Anderson"],
      specialization: "HVAC Systems",
      status: "inactive",
      location: "Industrial Zone",
      activeJobs: 0,
      completedJobs: 23,
      rating: 4.5,
      createdDate: "2024-01-20",
    },
  ];



  const [formData, setFormData] = useState({
    name: "",
    vendorId: "",
    teamLeadId
      : "",
    specialization: "",
    location: "",

  });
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
    GetTeamList({
      Status: statusFilter !== "all" ? statusFilter : undefined,
      Search: debouncedSearch || undefined,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
      VendorId: user?.vendorId
    });
  };


  const GetTeamList = async ({
    Status,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
    VendorId,
  }: {
    Status?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
    VendorId?: string;
  } = {}) => {
    setLoading(true);
    try {
      const filters: any = {};

      if (Status && Status !== "all") filters.Status = Status;
      if (Search) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;
      if (VendorId) filters.VendorId = user?.vendorId;

      const response = await apiService.getTeams(filters);

      console.log("Team List:", response?.data);
      setTeam(response?.data);
      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching team list:", error.message || error);
      return null;
    } finally {
      setLoading(false);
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

    GetVendorList()
    GetUserStatusList()

  }, [])

  useEffect(() => {
    GetTeamList({
      Status: statusFilter !== "all" ? statusFilter : undefined,
      Search: debouncedSearch,
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: sortColumn,
      SortOrder: sortOrder,
      VendorId: user?.vendorId

    });
  }, [statusFilter, debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder, user?.vendorId]);


  useEffect(() => {
    if (user?.vendorId) {
      GetUserList(user?.vendorId)
    }
  }, [user?.vendorId])

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Active: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Active",
      },
      Inactive: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Inactive",
      },
      on_break: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "On Break",
      },
    };
    const config = statusConfig[status as keyof typeof statusConfig];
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

  const handleAddTeam = () => {
    setModalType("add");
    setSelectedTeam(null);
    setFormData({
      name: "",
      vendorId: "",
      teamLeadId: "",
      specialization: "",
      location: "",
    });
    setShowModal(true);
  };
  const handleEditTeam = async (team: any) => {
    setModalType("edit");
    setShowModal(true);
    setLoadingModel(true);

    try {
      const response = await apiService.getTeamById(team?.id);
      const data = response?.data ?? team;

      setSelectedTeam(data);
      setFormData({
        name: data.name || "",
        vendorId: data.vendorId || 0,
        teamLeadId: data.teamLeadName || "",
        specialization: data.specialization || "",
        location: data.location || "",
        status: data.status || "",
        members: data?.members

      });
    } catch (error) {
      console.error("Failed to fetch team details:", error);
      showError("Error loading team details. Please try again.");
    } finally {
      setLoadingModel(false);
    }
  };

  // 🔹 View Handler
  const handleViewTeam = async (team: any) => {
    setModalType("view");
    setShowModal(true);
    setLoadingModel(true);

    try {
      const response = await apiService.getTeamById(team?.id);
      const data = response?.data ?? team;

      setSelectedTeam(data);
    } catch (error) {
      console.error("Failed to fetch team details:", error);
      showError("Error loading team details. Please try again.");
    } finally {
      setLoadingModel(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true)
    try {
      if (selectedTeam?.id) {
        const selectedLead = userData.find(
          (e) => `${e.firstName} ${e.lastName}` === formData?.teamLeadId
        );

        const data = {
          ...formData,
          teamLeadId: selectedLead ? selectedLead.id : null, // overwrite with numeric ID
          vendorId: user?.vendorId,
        };


        const response = await apiService.updateTeam(
          selectedTeam?.id,
          data
        );
        showSuccess("Team updated successfully!");
        if (response?.data?.id && selectMember?.length > 0) {
          const merged = [...new Map([...formData.members, ...selectMember].map(m => [m.userId || m.userName, m])).values()];

          await apiService.AddTeamInMember(response?.data?.id, merged)
          showSuccess("Team member added successfully");
          setLoading(false)

        }
      } else {

        const selectedLead = userData.find(
          (e) => `${e.firstName} ${e.lastName}` === formData?.teamLeadId
        );

        const data = {
          ...formData,
          teamLeadId: selectedLead ? selectedLead.id : null, // overwrite with numeric ID
          vendorId: user?.vendorId,

        };

        const response = await apiService.createTeam(data);
        showSuccess("Team created successfully!");
        if (response?.data?.id) {
          await apiService.AddTeamInMember(response?.data?.id, selectMember)

          showSuccess("Team member added successfully");
          setLoading(false)
        }
      }

      // ✅ success
      setShowModal(false);

      GetTeamList()
    } catch (err: any) {
      console.error("Error creating user:", err);
      showError(err?.response?.data?.message || "Failed to create team");
      setLoading(false)
      // toast.error("Failed to create user");
    } finally {
      setShowModal(false);
      setLoading(false)
    }

  };



  const handleDeleteTeam = (teamId: number) => {
    setOpenModal(true)
    setDeleteTeamId(teamId)
  };
  console.log("deleteTeamId", deleteTeamId);

  const handleDelete = async () => {
    try {

      await apiService.deleteTeam(deleteTeamId)
      showSuccess("Team deleted successfully!");
      GetTeamList()
      setOpenModal(false)
      setLoading(false)
    } catch (error) {
      showError(error.message)
    }



  }
  // const filteredTeams = React.useMemo(() => {
  //   const norm = (v: any) => (v ?? "").toString().toLowerCase();

  //   return (teamsData ?? []).filter((team: any) => {
  //     // 🔎 Search
  //     const query = norm(searchTerm);
  //     const matchesSearch =
  //       !query ||
  //       norm(team.name).includes(query) ||
  //       norm(team.vendorId).includes(query) ||
  //       norm(team.vendorName).includes(query);

  //     // ✅ Status
  //     const matchesStatus =
  //       statusFilter === "all" || norm(team.status) === norm(statusFilter);

  //     return matchesSearch && matchesStatus;
  //   });
  // }, [teamsData, searchTerm, statusFilter]);
 return (
     <div className="w-full ">

    {/* ===== Mobile Header ===== */}
    {/* ================= HEADER (APK STYLE) ================= */}

  <div className=" flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

    {/* Title Section */}
    <div>
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
        Team Management
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        Manage field teams & assignments
      </p>
    </div>

    {/* Action Button */}
    <button
      onClick={handleAddTeam}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm active:scale-[0.99] transition"
    >
      <Plus className="w-4 h-4" />
      Add Team
    </button>

  </div>


    {/* ===== Module Tabs ===== */}
    
      <ModuleStatsTabs moduleId={4} />
    

    {/* ===== Search + Filters (Mobile Card) ===== */}
    <div className="mt-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search teams..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 px-3 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_break">On Break</option>
          </select>

          <button className="px-4 py-3 border border-gray-200 rounded-xl flex items-center justify-center text-sm font-medium text-gray-700 active:scale-95 transition">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>
    </div>

    {/* ===== Teams List ===== */}
   <div className="px-3 py-4 space-y-4">
  {loading ? (
    <TableSkeleton />
  ) : teamsData?.items?.length > 0 ? (
    teamsData.items.map((team) => (
      <div
        key={team.id}
        className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm overflow-hidden"
      >
        {/* ================= TOP SECTION ================= */}
        <div className="p-4 space-y-3">

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {team?.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                Supplier: {team?.vendorName || "N/A"}
              </p>
            </div>

            <div className="shrink-0">
              {getStatusBadge(team?.statusName)}
            </div>
          </div>

          {/* Team Lead */}
          <div className="flex items-center gap-3 pt-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 overflow-hidden flex items-center justify-center">
              {team?.profileImage ? (
                <img
                  src={`${BASE_URL}/${team.profileImage}`}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-blue-600 uppercase">
                  {team?.teamLeadName?.charAt(0)}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {team?.teamLeadName || "N/A"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Team Lead
              </p>
            </div>
          </div>
        </div>

        <div className="h-px bg-gray-100 dark:bg-gray-800" />

        {/* ================= STATS ================= */}
        <div className="px-4 py-4 grid grid-cols-3 gap-2 sm:gap-3 text-xs">
          <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-900 px-3 py-3">
            <span className="text-gray-500">Members</span>
            <span className="font-semibold text-gray-900 dark:text-white mt-1">
              {team?.memberCount || 0}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-900 px-3 py-3">
            <span className="text-gray-500">Active Jobs</span>
            <span className="font-semibold text-gray-900 dark:text-white mt-1">
              {team?.activeJobs || 0}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-900 px-3 py-3">
            <span className="text-gray-500">Rating</span>
            <span className="font-semibold text-gray-900 dark:text-white mt-1">
              ⭐ {team?.rating || 0}/5
            </span>
          </div>
        </div>

        <div className="h-px bg-gray-100 dark:bg-gray-800" />

        {/* ================= ACTIONS ================= */}
        <div className="px-4 py-3 flex items-center gap-2">

          <button
            onClick={() => handleViewTeam(team)}
            className="flex-1 py-2.5 rounded-xl bg-blue-50 dark:bg-gray-900 hover:bg-blue-100 dark:hover:bg-gray-800 text-blue-700 dark:text-blue-400 text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" />
            View
          </button>

          <button
            onClick={() => handleEditTeam(team)}
            className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>

          <button
            onClick={() => handleDeleteTeam(team.id)}
            className="w-11 h-11 rounded-xl bg-red-50 dark:bg-gray-900 hover:bg-red-100 dark:hover:bg-gray-800 text-red-600 dark:text-red-400 border border-red-200 dark:border-gray-800 flex items-center justify-center transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    ))
  ) : (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm p-14 flex flex-col items-center text-gray-500">
      <Users className="w-7 h-7 mb-2" />
      <p className="text-sm font-medium">No teams found</p>
      <p className="text-xs text-gray-400 mt-1">
        Try changing filters or search.
      </p>
    </div>
  )}
</div>

    {/* ===== Pagination (Mobile Style) ===== */}
    {!loading && totalCount > 0 && (
      <div className="px-4 mt-6">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 space-y-3">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {(pageNumber - 1) * pageSize + 1}
            </span>{" "}
            -{" "}
            <span className="font-semibold text-gray-800">
              {Math.min(pageNumber * pageSize, totalCount)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800">{totalCount}</span>
          </p>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
              disabled={pageNumber === 1}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 disabled:opacity-50"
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
              className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium disabled:opacity-50"
            >
              Next
            </button>
          </div>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageNumber(1);
              setPageSize(Number(e.target.value));
            }}
            className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
          </select>
        </div>
      </div>
    )}

    {/* ===== Floating Create Button (APK Style) ===== */}
    <button
      onClick={handleAddTeam}
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 lg:bottom-6 lg:right-6 w-13 h-13 p-3.5 rounded-2xl bg-blue-600 text-white shadow-xl flex items-center justify-center active:scale-95 transition z-40"
    >
      <Plus className="w-6 h-6" />
    </button>

    {/* ===== Delete Modal (same logic) ===== */}
    {openModal && deleteTeamId !== null && (
      <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-3 sm:p-4">
        <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-lg p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            🗑️ Delete Team
          </h2>
          <p className="mt-3 text-sm text-gray-600">
            Are you sure you want to delete this team? This action cannot be undone.
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setOpenModal(false)}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-red-600 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ===== Team Modal (Bottom Sheet style) ===== */}
     {showModal && (
<div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm p-3 sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800">
            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-950 z-10">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                {modalType === "add"
                  ? "Create New Team"
                  : modalType === "edit"
                    ? "Edit Team"
                    : "Team Details"}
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
                  <p className="text-gray-700 text-sm font-medium">Loading team details...</p>
                </div>
              ) : modalType === "view" ? (
                <>
                  {/* ====== Team & Performance Info ====== */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Team Information */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">
                        👥 Team Information
                      </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li>
                          <strong>Name:</strong> {selectedTeam?.name}
                        </li>
                        <li>
                          <strong>Supplier:</strong> {selectedTeam?.vendorName}
                        </li>
                        <li>
                          <strong>Specialization:</strong> {selectedTeam?.specialization}
                        </li>
                        <li>
                          <strong>Location:</strong> {selectedTeam?.location}
                        </li>
                        <li>
                          <strong>Status:</strong>{" "}
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${selectedTeam?.statusName === "Active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                              }`}
                          >
                            {selectedTeam?.statusName}
                          </span>
                        </li>
                      </ul>
                    </div>

                    {/* Performance */}
                    <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">
                        📊 Performance
                      </h4>
                      <ul className="space-y-1 text-sm text-gray-700">
                        <li>
                          <strong>Team Lead:</strong> {selectedTeam?.teamLeadName}
                        </li>
                        <li>
                          <strong>Members:</strong> {selectedTeam?.memberCount}
                        </li>
                        <li>
                          <strong>Active Jobs:</strong> {selectedTeam?.activeJobs}
                        </li>
                        <li>
                          <strong>Completed Jobs:</strong> {selectedTeam?.completedJobs}
                        </li>
                        <li>
                          <strong>Rating:</strong>{" "}
                          <span className="text-yellow-600 font-medium">
                            ⭐ {selectedTeam?.rating}/5.0
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* ====== Members ====== */}
                  <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                    <h4 className="font-medium text-gray-900 mb-3 border-b pb-2">
                      🧑‍🤝‍🧑 Team Members
                    </h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {selectedTeam?.members?.map((member: string, index: number) => (
                        <div
                          key={index}
                          className="flex items-center p-3 bg-white border rounded-lg hover:bg-gray-50 transition"
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-bold mr-3">
                            {member?.userName
                              ?.split(" ")
                              ?.map((n) => n[0])
                              .join("")}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">
                              {member?.userName}
                            </span>

                            <span className="text-xs text-blue-600 font-medium">
                              {member?.role}
                            </span>

                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                // ====== Add/Edit Form ======
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Team Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Team Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    {/* Vendor */}
                    {/* <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Supplier
                      </label>
                      <select
                        value={formData.vendorId}
                        onChange={(e) =>
                          setFormData({ ...formData, vendorId: Number(e.target.value) })
                        }
                                               className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option disabled value="all">
                          Select Supplier
                        </option>
                        {vendor?.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e?.firstName} {e?.lastName}
                          </option>
                        ))}
                      </select>
                    </div> */}

                    {/* Team Lead */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Team Lead
                      </label>
                      <input
                        type="text"
                        value={formData.teamLeadId}
                        onChange={(e) =>
                          setFormData({ ...formData, teamLeadId: e.target.value })
                        }
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    {/* Specialization */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Specialization
                      </label>
                      <input
                        type="text"
                        value={formData.specialization}
                        onChange={(e) =>
                          setFormData({ ...formData, specialization: e.target.value })
                        }
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Location
                      </label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) =>
                          setFormData({ ...formData, location: e.target.value })
                        }
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>

                    {/* Status */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({ ...formData, status: Number(e.target.value) })
                        }
                        className="mt-1 block w-full border rounded-lg px-3 py-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">
                          Select status
                        </option>
                        {status?.map((role) => {
                          return (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          )
                        }
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Members Table */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Team Members
                    </label>
                    <div className="overflow-x-auto max-h-60 overflow-y-auto border border-gray-200 rounded-md">
                      <table className="min-w-full table-auto text-sm text-left">
                        <thead className="bg-gray-100 sticky top-0">
                          <tr>
                            <th className="px-3 py-2">Select</th>
                            <th className="px-3 py-2">Team Lead</th>
                            <th className="px-3 py-2">Name</th>
                            <th className="px-3 py-2">Role</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {userData?.map((user) => {
                            const fullName = `${user.firstName} ${user.lastName}`;
                            const isChecked =
                              selectMember?.some((m) => m?.userId === user?.id) || formData?.members?.some((m) => m?.userId === user?.id)

                            
                            const isLead = formData?.teamLeadId === fullName;

                            return (
                              <tr key={user.id} className="bg-white hover:bg-gray-50">
                                <td className="px-3 py-2">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() =>
                                      setMember((prev) => {
                                        const fullName = `${user.firstName} ${user.lastName}`;

                                        const exists =
                                          selectMember?.some((m) => m?.userId === user?.id) ||
                                          formData?.members?.some((m) => m?.userId === user?.id);

                                        if (exists) {
                                          // REMOVE from BOTH STATES
                                          setFormData((prevForm) => ({
                                            ...prevForm,
                                            members: prevForm.members?.filter((m) => m?.userId !== user?.id),
                                          }));

                                          return prev.filter((m) => m?.userId !== user?.id); // return updated member list
                                        }

                                        // ADD
                                        const newMember = {
                                          userId: user?.id,
                                          userName: fullName,
                                          role: user?.userTypeName,
                                        };

                                        setFormData((prevForm) => ({
                                          ...prevForm,
                                          members: [...(prevForm.members || []), newMember],
                                        }));

                                        return [...prev, newMember];
                                      })
                                    }





                                    className="h-4 w-4 accent-blue-600"
                                  />
                                </td>
                                <td className="px-3 py-2">
                                  <input
                                    type="radio"
                                    name="teamLeadId"
                                    checked={isLead}
                                    onChange={() =>
                                      setFormData((prev) => ({
                                        ...prev,
                                        teamLeadId: fullName,
                                      }))
                                    }
                                    className="h-4 w-4 accent-green-600"
                                  />
                                </td>
                                <td className="px-3 py-2 font-medium text-gray-900">
                                  {fullName}
                                </td>
                                <td className="px-3 py-2">{user?.userTypeName}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white transition-all duration-200 ${loading
                        ? "bg-blue-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                        }`}
                    >
                      {loading ? (
                        <>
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
                          <span>Processing...</span>
                        </>
                      ) : modalType === "add" ? (
                        "Create Team"
                      ) : (
                        "Update Team"
                      )}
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

export default TeamManagement;
