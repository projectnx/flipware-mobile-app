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
    <div className="">
      {/* Header */}
     <div className="bg-white rounded-xl p-4 sm:p-0 shadow-sm sm:shadow-none">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

    {/* Title */}
    <div className="space-y-1">
      <h1 className="text-lg sm:text-2xl font-semibold text-gray-900">
        Team Management
      </h1>
      <p className="text-xs sm:text-base text-gray-500">
        Manage field teams and their assignments
      </p>
    </div>

    {/* Action Button */}
    <button
      onClick={handleAddTeam}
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
      <span className="font-medium">Create Team</span>
    </button>

  </div>
</div>


    
      <ModuleStatsTabs moduleId={4} />

      {/* Filters and Search */}
       {loading ? (
            // Loader
            <TableSkeleton />
          ) : ( <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search teams..."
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
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_break">On Break</option>
              </select>
              {/* <button className="px-3 py-2 border border-gray-300 rounded-lg : flex items-center text-sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </button> */}
              <button className="px-3 py-2 border border-gray-300 rounded-lg h flex items-center text-sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Teams Table */}
        <div className="overflow-x-auto">
          { teamsData?.items?.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    { key: "Name", label: "Team" },
                    { key: "vendorName", label: "Supplier" },
                    { key: "teamLeadName", label: "Team Lead" },
                    { key: "memberCount", label: "Members", sortable: false },
                    { key: "statusName", label: "Status" },
                    { key: "ActiveJobs", label: "Active Jobs" },
                    { key: "Rating", label: "Rating" },
                    { key: "Actions", label: "Actions", sortable: false },
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() => col.sortable !== false && handleSort(col.key)}
                      className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.sortable !== false ? "cursor-pointer" : ""
                        }`}
                    >
                      {col.label}
                      {col.sortable !== false && sortColumn === col.key && (
                        <span className="ml-1">{sortOrder === "asc" ? "▲" : "▼"}</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teamsData?.items?.map((team) => (
                  <tr
                    key={team.id}
                    className="hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {team?.name}
                        </div>
                       
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {team?.vendorName
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden mr-3">
                                                 {team?.profileImage ? (
                                                   <img
                                                     src={`${BASE_URL}/${team.profileImage}`}
                                                     alt="Profile"
                                                     className="w-full h-full object-cover"
                                                   />
                                                 ) : (
                                                   <span className="text-xs font-semibold text-blue-600 uppercase">
                                                     {team?.teamLeadName?.charAt(0)}
                                                     {team?.lastName?.charAt(0)}
                                                   </span>
                                                 )}
                                               </div>
                        <div className="text-sm text-gray-900">
                          {team?.teamLeadName
                          }
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1 text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {team?.memberCount}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(team?.statusName)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {team?.activeJobs|| "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {team?.rating|| 0}/5.0
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewTeam(team)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditTeam(team)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTeam(team.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        {/* <button className="text-gray-400 hover:text-gray-600">
                          <MoreHorizontal className="w-4 h-4" />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>) : (
            // 🔹 Empty State
            <div className="flex flex-col items-center justify-center py-10 text-gray-500">
              <Users className="w-6 h-6 mb-2" />
              <p className="text-sm">No teams found</p>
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

      {openModal && deleteTeamId !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              🗑️ Delete Team
            </h2>
            <p className="mt-4 text-gray-600">
              Are you sure you want to delete this team? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setOpenModal(false)}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 transition disabled:opacity-50"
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

      {/* Team Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-start justify-center overflow-y-auto z-50">
          <div className="relative top-20 w-11/12 md:w-3/4 lg:w-1/2 bg-white rounded-md shadow-lg border flex flex-col max-h-[85vh]">

            {/* ===== Header (Fixed) ===== */}
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white z-10">
              <h3 className="text-lg font-medium text-gray-900">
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
