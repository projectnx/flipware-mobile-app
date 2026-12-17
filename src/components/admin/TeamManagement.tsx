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
  X,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { string } from "yup";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";

const TeamManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false)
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
  const [loadingModel, setLoadingModel] = useState(false)
  const [status, setStatus] = useState([])
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    vendorId: "",
    teamLeadId: "",
    specialization: "",
    location: "",
    status: ""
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
    GetTeamList({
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


  const GetTeamList = async ({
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
    try {
      const filters: any = {};

      if (Status && Status !== "all") filters.Status = Status;
      if (Search) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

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
      console.log(response?.data)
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
    });
  }, [statusFilter, debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder]);


  useEffect(() => {
    
    if (formData?.vendorId) {
      GetUserList(formData?.vendorId)
    }
  }, [formData])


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
      OnBreak: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "On Break",
      },
    };

    // ✅ Fallback config for unknown or undefined statuses
    const defaultConfig = {
      color: "bg-gray-100 text-gray-800 dark:text-white",
      icon: HelpCircle,
      text: "Unknown",
    };

    // ✅ Use fallback safely
    const config = statusConfig[status as keyof typeof statusConfig] || defaultConfig;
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
      status: ""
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
  console.log(formData, selectMember)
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


  return (
   <div className="">
  {/* ================= HEADER ================= */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
        Team Management
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Manage field teams and their assignments
      </p>
    </div>

    <button
      onClick={handleAddTeam}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 text-sm font-medium shadow-sm"
    >
      <Plus className="w-4 h-4" />
      Create Team
    </button>
  </div>

  {/* ================= MODULE STATS ================= */}
  <div className="mt-4">
    <ModuleStatsTabs moduleId={4} />
  </div>

  {/* ================= LOADING ================= */}
  {loading ? (
    <TableSkeleton />
  ) : (
    <>
      {/* ================= DESKTOP TABLE VIEW ================= */}
      <div className="hidden md:block bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mt-4 overflow-hidden">
        {/* Filters */}
        <div className="p-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            {/* Search */}
            <div className="w-full lg:max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search teams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm min-w-[140px]
                bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                {status?.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>

              <button className="px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl flex items-center text-sm
              bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {teamsData?.items?.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {[
                    { key: "Name", label: "Team" },
                    { key: "Supplier", label: "Supplier" },
                    { key: "TeamLead", label: "Team Lead" },
                    { key: "memberCount", label: "Members", sortable: true },
                    { key: "Status", label: "Status" },
                    { key: "ActiveJobs", label: "Active Jobs" },
                    { key: "Rating", label: "Rating" },
                    { key: "Actions", label: "Actions", sortable: false },
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() => col.sortable !== false && handleSort(col.key)}
                      className={`px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider
                      ${col.sortable !== false ? "cursor-pointer select-none" : ""}`}
                    >
                      {col.label}
                      {col.sortable !== false && sortColumn === col.key && (
                        <span className="ml-1 text-[10px]">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                {teamsData?.items?.map((team) => (
                  <tr
                    key={team.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    {/* Team */}
                    <td className="px-6 py-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {team?.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {team?.specialization || "General"} • {team?.location || "N/A"}
                        </p>
                      </div>
                    </td>

                    {/* Supplier */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      {team?.vendorName || "N/A"}
                    </td>

                    {/* Team Lead */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center overflow-hidden mr-3 shrink-0">
                          {team?.profileImage ? (
                            <img
                              src={`${BASE_URL}/${team.profileImage}`}
                              alt="Profile"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase">
                              {team?.teamLeadName?.charAt(0)}
                              {team?.lastName?.charAt(0)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {team?.teamLeadName || "N/A"}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Team Lead
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Members */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
                      bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
                        <Users className="w-3.5 h-3.5" />
                        {team?.memberCount || 0}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(team?.statusName)}
                    </td>

                    {/* Active Jobs */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                      bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                        {team?.activeJobs ?? "N/A"}
                      </span>
                    </td>

                    {/* Rating */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                      ⭐ {team?.rating ?? 0}/5
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewTeam(team)}
                          className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300
                          hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleEditTeam(team)}
                          className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300
                          hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteTeam(team.id)}
                          className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300
                          hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                          title="Delete"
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
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
              <Users className="w-7 h-7 mb-2" />
              <p className="text-sm">No teams found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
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

      {/* ================= MOBILE APK CARD VIEW ================= */}
      <div className="block md:hidden mt-4">
        {teamsData?.items?.length > 0 ? (
          <div className="space-y-3">
            {teamsData?.items?.map((team) => (
              <div
                key={team.id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
              >
                <div className="p-4">
                  {/* Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {team?.name}
                      </p>

                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                        Supplier:{" "}
                        <span className="font-medium text-gray-700 dark:text-gray-200">
                          {team?.vendorName || "N/A"}
                        </span>
                      </p>

                      {/* Chips */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          👥 {team?.memberCount || 0} Members
                        </span>

                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200 truncate max-w-[140px]">
                          🧰 {team?.specialization || "General"}
                        </span>

                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200 truncate max-w-[160px]">
                          📍 {team?.location || "N/A"}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">{getStatusBadge(team?.statusName)}</div>
                  </div>

                  {/* Lead */}
                  <div className="mt-4 flex items-center gap-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center overflow-hidden shrink-0">
                      {team?.profileImage ? (
                        <img
                          src={`${BASE_URL}/${team.profileImage}`}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase">
                          {team?.teamLeadName?.charAt(0)}
                          {team?.lastName?.charAt(0)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        Team Lead
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {team?.teamLeadName || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Active
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {team?.activeJobs ?? "N/A"}
                      </p>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Completed
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {team?.completedJobs ?? 0}
                      </p>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Rating
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        ⭐ {team?.rating ?? 0}/5
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between">
                  <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate max-w-[55%]">
                    {team?.location || "No location added"}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewTeam(team)}
                      className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleEditTeam(team)}
                      className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDeleteTeam(team.id)}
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
            <p className="text-sm">No teams found</p>
          </div>
        )}
      </div>
    </>
  )}

  {/* ================= DELETE CONFIRM MODAL ================= */}
  {openModal && deleteTeamId !== null && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm p-3 sm:items-center sm:p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          🗑️ Delete Team
        </h2>

        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          Are you sure you want to delete this team? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => setOpenModal(false)}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 transition disabled:opacity-50"
          >
            {loading && (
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
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  )}

  {/* ================= TEAM MODAL (VIEW / ADD / EDIT) ================= */}
  {showModal && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            {modalType === "add"
              ? "Create New Team"
              : modalType === "edit"
              ? "Edit Team"
              : "Team Details"}
          </h3>

          <button
            onClick={() => setShowModal(false)}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {loadingModel ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-700 dark:text-gray-300 text-sm font-medium mt-3">
                Loading team details...
              </p>
            </div>
          ) : modalType === "view" ? (
            <>
              {/* View UI */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Team Info */}
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                    👥 Team Information
                  </h4>

                  <div className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Name:</span>{" "}
                      <span className="font-medium">{selectedTeam?.name}</span>
                    </p>

                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Supplier:</span>{" "}
                      <span className="font-medium">{selectedTeam?.vendorName}</span>
                    </p>

                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Specialization:</span>{" "}
                      <span className="font-medium">{selectedTeam?.specialization}</span>
                    </p>

                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Location:</span>{" "}
                      <span className="font-medium">{selectedTeam?.location}</span>
                    </p>

                    <div className="pt-1">
                      <span className="text-gray-500 dark:text-gray-400">Status:</span>{" "}
                      {getStatusBadge(selectedTeam?.statusName)}
                    </div>
                  </div>
                </div>

                {/* Performance */}
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                    📊 Performance
                  </h4>

                  <div className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Team Lead:</span>{" "}
                      <span className="font-medium">{selectedTeam?.teamLeadName}</span>
                    </p>

                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Members:</span>{" "}
                      <span className="font-medium">{selectedTeam?.memberCount}</span>
                    </p>

                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Active Jobs:</span>{" "}
                      <span className="font-medium">{selectedTeam?.activeJobs}</span>
                    </p>

                    <p>
                      <span className="text-gray-500 dark:text-gray-400">Completed Jobs:</span>{" "}
                      <span className="font-medium">{selectedTeam?.completedJobs}</span>
                    </p>

                    <p className="font-semibold text-yellow-600">
                      ⭐ {selectedTeam?.rating}/5.0
                    </p>
                  </div>
                </div>
              </div>

              {/* Members */}
              <div className="mt-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  🧑‍🤝‍🧑 Team Members
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedTeam?.members?.map((member, index) => (
                    <div
                      key={index}
                      className="flex items-center p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl"
                    >
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-700 dark:text-blue-300 text-sm font-bold mr-3">
                        {member?.userName
                          ?.split(" ")
                          ?.map((n) => n[0])
                          .join("")}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {member?.userName}
                        </p>
                        <p className="text-xs text-blue-600 dark:text-blue-300 font-medium">
                          {member?.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Add/Edit Form - SAME LOGIC */
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Team Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Vendor */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Supplier
                  </label>
                  <select
                    value={formData.vendorId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        vendorId: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Select Supplier</option>
                    {vendor?.filter((e) => e.status === 2).map((e) => (
                      <option key={e.id} value={e.id}>
                        {e?.firstName} {e?.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Team Lead */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Team Lead
                  </label>
                  <input
                    type="text"
                    value={formData.teamLeadId}
                    onChange={(e) =>
                      setFormData({ ...formData, teamLeadId: e.target.value })
                    }
                    className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Specialization */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specialization: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Location
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select status</option>
                    {status?.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Members Table (same logic) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                  Select Team Members
                </label>

                <div className="overflow-x-auto max-h-72 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-2xl">
                  <table className="min-w-full table-auto text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
                      <tr>
                        <th className="px-3 py-2">Select</th>
                        <th className="px-3 py-2">Team Lead</th>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2">Role</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                      {userData?.map((user) => {
                        const fullName = `${user.firstName} ${user.lastName}`;

                        const isChecked =
                          selectMember?.some((m) => m?.userId === user?.id) ||
                          formData?.members?.some((m) => m?.userId === user?.id);

                        const isLead =
                          formData?.teamLeadId === user?.id ||
                          formData?.teamLeadId === fullName;

                        return (
                          <tr
                            key={user.id}
                            className="hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            <td className="px-3 py-2">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                  setMember((prev) => {
                                    const exists =
                                      selectMember?.some(
                                        (m) => m?.userId === user?.id
                                      ) ||
                                      formData?.members?.some(
                                        (m) => m?.userId === user?.id
                                      );

                                    if (exists) {
                                      setFormData((prevForm) => ({
                                        ...prevForm,
                                        members: prevForm.members?.filter(
                                          (m) => m?.userId !== user?.id
                                        ),
                                      }));

                                      return prev.filter(
                                        (m) => m?.userId !== user?.id
                                      );
                                    }

                                    const newMember = {
                                      userId: user?.id,
                                      userName: fullName,
                                      role: user?.userTypeName,
                                    };

                                    setFormData((prevForm) => ({
                                      ...prevForm,
                                      members: [
                                        ...(prevForm.members || []),
                                        newMember,
                                      ],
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

                            <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">
                              {fullName}
                            </td>

                            <td className="px-3 py-2 text-gray-700 dark:text-gray-300">
                              {user?.userTypeName}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700
                  text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`px-4 py-2 rounded-xl text-white font-medium transition flex items-center gap-2 ${
                    loading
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
                      Processing...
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
