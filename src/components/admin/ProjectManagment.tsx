
// ProjectsPage.tsx
// Tailwind + Lucide + Dummy Data
// FlipAware Style Project Management

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  FolderOpen,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  MapPin,
  Edit,
  Mail,
  Phone,
  Users,
  Trash2,
  XCircle,
  Play,
  PauseCircle,
  RotateCcw,
  CheckCheck,
  Ban,
  Send,
  Loader2,
  Wallet,
  IndianRupee,
  Clock3,
  FileText,
  PlayCircle,
  FolderKanban,
} from "lucide-react";
import { apiService } from "../../services/api";
import TableSkeleton from "../../services/TableSkeleton";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import { Icon } from "leaflet";

interface Project {
  id: number;
  code: string;
  name: string;
  client: string;
  budget: number;
  progress: number;
  status: string;
}

const projects: Project[] = [
  {
    id: 1,
    code: "PRJ-001",
    name: "Metro Rail Development",
    client: "Government Authority",
    budget: 15000000,
    progress: 72,
    status: "Active",
  },
  {
    id: 2,
    code: "PRJ-002",
    name: "Solar Power Plant",
    client: "Green Energy Ltd",
    budget: 8500000,
    progress: 45,
    status: "Active",
  },
  {
    id: 3,
    code: "PRJ-003",
    name: "Commercial Tower",
    client: "Skyline Builders",
    budget: 12000000,
    progress: 100,
    status: "Completed",
  },
  {
    id: 4,
    code: "PRJ-004",
    name: "Airport Expansion",
    client: "Airport Authority",
    budget: 25000000,
    progress: 18,
    status: "On Hold",
  },
  {
    id: 5,
    code: "PRJ-005",
    name: "Water Treatment Plant",
    client: "City Council",
    budget: 6200000,
    progress: 30,
    status: "Draft",
  },
];

function StatusChip({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Active: "bg-green-100 text-green-700",
    Completed: "bg-blue-100 text-blue-700",
    Draft: "bg-gray-100 text-gray-700",
    "On Hold": "bg-yellow-100 text-yellow-700",
    Cancelled: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status] || "bg-gray-100 text-gray-700"
        }`}
    >
      {status}
    </span>
  );
}

const actions = [
  {
    key: "submit",
    label: "Submit",
    loading: "Submitting...",
    icon: Send,
    className: "border-cyan-500 text-cyan-600 hover:bg-cyan-50",
    status: ["Draft", "Rejected"],
  },
  {
    key: "approve",
    label: "Approve",
    loading: "Approving...",
    icon: CheckCircle2,
    className: "border-green-500 text-green-600 hover:bg-green-50",
    status: ["PendingApproval"],
  },
  {
    key: "reject",
    label: "Reject",
    loading: "Rejecting...",
    icon: XCircle,
    className: "border-red-500 text-red-600 hover:bg-red-50",
    status: ["PendingApproval"],
  },
  {
    key: "activate",
    label: "Activate",
    loading: "Activating...",
    icon: Play,
    className: "border-blue-500 text-blue-600 hover:bg-blue-50",
    status: ["Approved"],
  },
  {
    key: "hold",
    label: "Hold",
    loading: "Holding...",
    icon: PauseCircle,
    className: "border-yellow-500 text-yellow-600 hover:bg-yellow-50",
    status: ["Active"],
  },
  {
    key: "resume",
    label: "Resume",
    loading: "Resuming...",
    icon: RotateCcw,
    className: "border-indigo-500 text-indigo-600 hover:bg-indigo-50",
    status: ["OnHold"],
  },
  {
    key: "complete",
    label: "Complete",
    loading: "Completing...",
    icon: CheckCheck,
    className: "border-emerald-500 text-emerald-600 hover:bg-emerald-50",
    status: ["Active"],
  },
  {
    key: "cancel",
    label: "Cancel",
    loading: "Cancelling...",
    icon: Ban,
    className: "border-gray-500 text-gray-700 hover:bg-gray-100",
    status: ["Active", "OnHold"],
  },
];
export default function ProjectsPage() {



  const [search, setSearch] = useState("");
  const [projectManagers, setProjectManagers] = useState([]);
  const [selectedManager, setSelectedManager] = useState("");
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user, logout } = useAuth();
  const [summery, setSummery] = useState()
  const [isCreating, setIsCreating] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [searchterm, setSearchTerm] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [plannedStartFrom, setPlannedStartFrom] = useState("");
  const [plannedStartTo, setPlannedStartTo] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [plannedEndFrom, setPlannedEndFrom] = useState("");
  const [plannedEndTo, setPlannedEndTo] = useState("");
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mode, setMode] = useState<"create" | "edit" | "view">("create");
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [projectData, setProjectData] = useState({
    projectName: "",
    description: "",
    projectManagerId: "",
    clientName: "",
    totalBudget: "",
    plannedStartDate: "",
    plannedEndDate: "",
    actualStartDate: "",
    actualEndDate: "",
  });
  const dashboardCards = [
    {
      title: "Total Projects",
      value: summery?.totalProjects ?? 0,
      icon: FolderKanban,
      bg: "bg-blue-100",
      color: "text-blue-600",
    },
    {
      title: "Active Projects",
      value: summery?.activeProjects ?? 0,
      icon: PlayCircle,
      bg: "bg-green-100",
      color: "text-green-600",
    },
    {
      title: "Approved",
      value: summery?.approvedProjects ?? 0,
      icon: CheckCircle2,
      bg: "bg-emerald-100",
      color: "text-emerald-600",
    },
    {
      title: "Draft",
      value: summery?.draftProjects ?? 0,
      icon: FileText,
      bg: "bg-yellow-100",
      color: "text-yellow-600",
    },
    {
      title: "Pending Approval",
      value: summery?.pendingApprovalProjects ?? 0,
      icon: Clock3,
      bg: "bg-orange-100",
      color: "text-orange-600",
    },
    {
      title: "Completed",
      value: summery?.completedProjects ?? 0,
      icon: CheckCircle2,
      bg: "bg-green-100",
      color: "text-green-700",
    },
    {
      title: "Rejected",
      value: summery?.rejectedProjects ?? 0,
      icon: XCircle,
      bg: "bg-red-100",
      color: "text-red-600",
    },
    {
      title: "Cancelled",
      value: summery?.cancelledProjects ?? 0,
      icon: Ban,
      bg: "bg-gray-100",
      color: "text-gray-600",
    },
    {
      title: "On Hold",
      value: summery?.onHoldProjects ?? 0,
      icon: PauseCircle,
      bg: "bg-purple-100",
      color: "text-purple-600",
    },
    {
      title: "Total Budget",
      value: `${user?.currencySymbol || "R"}${summery?.totalBudget ?? 0}`,
      icon: IndianRupee,
      bg: "bg-cyan-100",
      color: "text-cyan-600",
    },
    {
      title: "Allocated Budget",
      value: `${user?.currencySymbol || "R"}${summery?.allocatedBudget ?? 0}`,
      icon: Wallet,
      bg: "bg-indigo-100",
      color: "text-indigo-600",
    },
    {
      title: "Overall Progress",
      value: `${summery?.overallProgress ?? 0}%`,
      icon: TrendingUp,
      bg: "bg-pink-100",
      color: "text-pink-600",
    },
  ];

  const filteredActions = actions.filter((action) => {
    // Show actions only for the current project status

    const isVisibleForStatus = action.status.includes(projectData?.statusName);

    // Project Manager can only perform Submit
    if (user?.userRoleName === "ProjectManager") {
      return isVisibleForStatus;
    }

    return isVisibleForStatus;
  });

  const getProjectManagers = async () => {
    try {
      setLoadingManagers(true);

      const res = await apiService.getUserByRoles(19); // Same API used in Flipware

      setProjectManagers(res || []);

    } catch (error) {
      console.error(error);
    } finally {
      setLoadingManagers(false);
    }
  };

  const getProjectSummery = async () => {
    try {
      setLoadingManagers(true);

      const res = await apiService.getProjectDashboard(); // Same API used in Flipware

      setSummery(res?.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingManagers(false);
    }
  };
  useEffect(() => {
    getProjectManagers();
    getProjectSummery()
  }, []);

  const handleProjectAction = async (action: string) => {
    setActionLoading(action);

    try {
      const response = await apiService.updateProjectStatus(
        projectData.id,
        action
      );

      if (response.isSuccess) {
        showSuccess(response.message || `Project ${action} successfully`);
        fetchProjects();
        setOpenDialog(false);
      } else {
        showError(response.message || `Failed to ${action} project`);
      }
    } catch (error: any) {
      showError(error.message || `Failed to ${action} project`);
    } finally {
      setActionLoading(null);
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
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchterm);
    }, 1000);

    return () => clearTimeout(handler); // cleanup old timers
  }, [searchterm]);

  const fetchProjects = async ({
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
    setTotalCount(0);
    try {
      const filters: any = {};

      if (selectedManager !== "")
        filters.projectManagerId = selectedManager ? Number(selectedManager) : '';

      if (plannedStartFrom)
        filters.plannedStartFrom = plannedStartFrom;


      if (plannedStartTo)
        filters.plannedStartTo = plannedStartTo;


      if (plannedEndFrom)
        filters.plannedEndFrom = plannedEndFrom;


      if (plannedEndTo)
        filters.plannedEndTo = plannedEndTo;

      if (Search) filters.Search = debouncedSearch.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (SortOrder) filters.SortOrder = SortOrder;

      const response = await apiService.getProjectList(filters);

      console.log("Project List:", response?.data);
      setProjects(response?.data?.items || []);
      setTotalCount(response?.data?.totalCount || 0);

      return response;
    } catch (error: any) {
      console.error("Error fetching vendor list:", error.message || error);
      return null;
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProjectData((prev) => ({
      ...prev,
      [name]:
        name === "projectManagerId" || name === "totalBudget"
          ? Number(value)
          : value,
    }));
  }

  const handleViewProject = async (id: number) => {
    setDetailsLoading(true);
    setMode("view");
    setOpenDialog(true);

    try {
      const res = await apiService.getProjectById(id);

      if (res?.isSuccess) {
        setProjectData(res.data);
        setSelectedProjectId(id);
        // Optional
        // showSuccess(res.message || "Project details loaded successfully");
      } else {
        showError(res?.message || "Failed to load project details");
        setOpenDialog(false);
      }
    } catch (error: any) {
      console.error(error);
      showError(
        error?.message || "Something went wrong while loading project details."
      );
      setOpenDialog(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleOpenDelete = (id: any) => {
    setSelectedProjectId(id);
    setOpenDeleteModal(true);
  };

  const handleUpdateProject = async () => {
    try {
      setIsCreating(true);

      const payload = {
        id: projectData?.id,
        ...projectData,
        projectManagerId: Number(projectData.projectManagerId),
        totalBudget: Number(projectData.totalBudget),
      };

      const res = await apiService.updateProject(projectData?.id, payload);

      if (res?.isSuccess === true) {
        showSuccess("Project updated successfully");
        setOpenDialog(false);
        fetchProjects();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditProject = async (id: number) => {
    setDetailsLoading(true);
    setMode("edit");
    setOpenDialog(true);

    try {
      const res = await apiService.getProjectById(id);

      if (res?.isSuccess) {
        const data = res.data;

        setProjectData({
          ...data,
          plannedStartDate: data.plannedStartDate
            ? data.plannedStartDate.split("T")[0]
            : "",
          plannedEndDate: data.plannedEndDate
            ? data.plannedEndDate.split("T")[0]
            : "",
          actualStartDate: data.actualStartDate
            ? data.actualStartDate.split("T")[0]
            : "",
          actualEndDate: data.actualEndDate
            ? data.actualEndDate.split("T")[0]
            : "",
          statusName: data.statusName || data.status || "",
        });

        // Optional
        // showSuccess(res.message || "Project details loaded successfully");
      } else {
        showError(res?.message || "Failed to load project details");
        setOpenDialog(false);
      }
    } catch (error: any) {
      console.error(error);
      showError(
        error?.message || "Something went wrong while loading project details."
      );
      setOpenDialog(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    setIsDeleting(true);
    try {
      const res = await apiService.deleteProject(id?.id);

      if (res?.isSuccess === true) {
        showSuccess("Project deleted successfully");
        fetchProjects();
        setIsDeleting(false);

        setOpenDeleteModal(false);
      } else {
        showError(res?.message || "Failed to delete project");
        setIsDeleting(false);


      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProject = async () => {
    try {
      setIsCreating(true);

      const payload = {
        ...projectData,
        projectManagerId: Number(projectData.projectManagerId),
        totalBudget: Number(projectData.totalBudget),
      };

      const res = await apiService.createProject(payload);

      if (res?.isSuccess === true) {
        showSuccess("Project created successfully");
        setOpenDialog(false);
        await fetchProjects();
      } else {
        showError(res?.message || "Failed to create project");
      }
    } catch (error: any) {

    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Project Management
          </h1>

          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Manage projects, budgets and progress
          </p>
        </div>

        <button
          onClick={() => {
            setMode("create");
            setProjectData({})
            setOpenDialog(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-6 mt-4">
        {dashboardCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-3.5 sm:p-5 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div
                  className={`${card.bg} h-11 w-11 sm:h-14 sm:w-14 shrink-0 rounded-xl flex items-center justify-center`}
                >
                  <Icon className={`h-5 w-5 sm:h-7 sm:w-7 ${card.color}`} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-300 truncate">{card.title}</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {loading ? (
        // Loader
        <TableSkeleton />
      ) : (
        <div className="card mt-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-end mb-6">

            {/* Search */}
            <div className="w-full lg:flex-1 lg:max-w-sm">
              <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Search
              </label>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchterm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            {/* Project Manager */}
            <div className="w-full lg:w-64">
              <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Project Manager
              </label>

              <select
                value={selectedManager}
                onChange={(e) => setSelectedManager(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Project Managers</option>

                {projectManagers?.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Planned Start From */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Planned Start From
              </label>
              <input
                type="date"
                value={plannedStartFrom}
                onChange={(e) => setPlannedStartFrom(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Planned Start To */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Planned Start To
              </label>
              <input
                type="date"
                value={plannedStartTo}
                onChange={(e) => setPlannedStartTo(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Planned End From */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Planned End From
              </label>
              <input
                type="date"
                value={plannedEndFrom}
                onChange={(e) => setPlannedEndFrom(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Planned End To */}
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Planned End To
              </label>
              <input
                type="date"
                value={plannedEndTo}
                onChange={(e) => setPlannedEndTo(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>

          </div>

          {/* Vendors Table */}
                    {/* Projects Card View */}
          <div className="p-3 sm:p-4 bg-gray-50/50 dark:bg-gray-900/30">
            {projects?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex flex-col justify-between"
                  >
                    <div>
                      {/* Top: Code & Status */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {project.projectCode || `#${project.id}`}
                          </span>
                          <h4 className="text-base font-semibold text-gray-900 dark:text-white mt-1.5 line-clamp-1" title={project.projectName}>
                            {project.projectName || "Unnamed Project"}
                          </h4>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          {project.statusName || "Active"}
                        </span>
                      </div>

                      {/* Client */}
                      <div className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                        <span className="text-gray-400 font-medium">Client: </span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">{project.clientName || "N/A"}</span>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-xl border border-gray-100 dark:border-gray-700/60 mb-3">
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-semibold tracking-wider">Total Budget</span>
                          <span className="font-bold text-gray-900 dark:text-white text-sm mt-0.5 block">
                            {project.totalBudget ? `$${project.totalBudget}` : "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-semibold tracking-wider">Schedule</span>
                          <span className="font-medium text-gray-700 dark:text-gray-300 text-[11px] mt-0.5 block">
                            {project.plannedStartDate ? new Date(project.plannedStartDate).toLocaleDateString() : "TBD"} - {project.plannedEndDate ? new Date(project.plannedEndDate).toLocaleDateString() : "TBD"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="pt-3 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setMode("view");
                          handleViewProject(project.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 transition"
                      >
                        <Eye size={14} />
                        <span>View</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setMode("edit");
                            handleEditProject(project.id);
                          }}
                          className="p-1.5 rounded-xl text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          onClick={() => handleOpenDelete(project)}
                          className="p-1.5 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Users className="w-8 h-8 mb-2 text-gray-400" />
                <p className="text-sm font-medium">No projects found</p>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 sm:px-6">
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
                className="sm:ml-3 px-3 py-2 border rounded-md text-sm dark:text-white dark:bg-gray-700 dark:border-gray-600"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {openDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col animate-fadeIn relative">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 rounded-t-2xl bg-gray-50 sticky top-0 z-10">

              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {mode === "create"
                    ? "Create Project"
                    : mode === "edit"
                      ? "Edit Project"
                      : "Project Details"}
                </h3>


              </div>

              <button
                onClick={() => setOpenDialog(false)}
                className="h-10 w-10 rounded-full hover:bg-white/20 flex items-center justify-center text-2xl"
              >
                Ã—
              </button>
            </div>

            {detailsLoading && (
              <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-50 rounded-2xl">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="text-gray-700 text-sm font-medium">
                    Loading project details...
                  </p>
                </div>
              </div>
            )}
            {mode === "view" ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div>
                    <p className="text-sm text-gray-500">Project Name</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectData.projectName || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Client Name</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectData.clientName || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Project Manager</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectManagers.find(
                        (m) => m.id === Number(projectData.projectManagerId)
                      )?.name || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Total Budget</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {user?.currencySymbol || "R"} {projectData.totalBudget || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Planned Start</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectData.plannedStartDate || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Planned End</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectData.plannedEndDate || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Actual Start</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectData.actualStartDate || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Actual End</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {projectData.actualEndDate || "-"}
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Description</p>

                    <div className="mt-2 rounded-lg border bg-gray-50 p-4 text-gray-700 whitespace-pre-wrap">
                      {projectData.description || "No description available"}
                    </div>
                  </div>



                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 mt-6 gap-3">
                  {
                    filteredActions?.map((action) => {
                      const Icon = action.icon;

                      return (
                        <button
                          key={action.key}
                          onClick={() => handleProjectAction(action.key)}
                          disabled={actionLoading !== null}
                          className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2 transition disabled:opacity-60 disabled:cursor-not-allowed ${action.className}`}
                        >
                          {actionLoading === action.key ? (
                            <>
                              <Loader2 size={18} className="animate-spin" />
                              {action.loading}
                            </>
                          ) : (
                            <>
                              <Icon size={18} />
                              {action.label}
                            </>
                          )}
                        </button>
                      );
                    })
                  }
                </div>
              </div>
            ) : (

              <div>
                <div className="p-6 overflow-y-auto max-h-[70vh]">

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    {/* Project Name */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Project Name *
                      </label>

                      <input
                        type="text"
                        name="projectName"

                        value={projectData.projectName}
                        onChange={handleChange}
                        placeholder="Enter Project Name"
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Client */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Client Name *
                      </label>

                      <input
                        type="text"
                        name="clientName"

                        value={projectData.clientName}
                        onChange={handleChange}
                        placeholder="Client Name"
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Manager */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Project Manager *
                      </label>

                      <select
                        name="projectManagerId"
                        value={projectData.projectManagerId}

                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      >
                        <option value="">
                          {loadingManagers
                            ? "Loading..."
                            : "Select Manager"}
                        </option>

                        {projectManagers.map((manager) => (
                          <option
                            key={manager.id}
                            value={manager.id}
                          >
                            {manager.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Budget */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Total Budget
                      </label>

                      <input
                        type="number"
                        name="totalBudget"

                        value={projectData.totalBudget}
                        onChange={handleChange}
                        placeholder="0.00"
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Planned Start */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Planned Start
                      </label>

                      <input
                        type="date"
                        name="plannedStartDate"

                        value={projectData.plannedStartDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Planned End */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Planned End
                      </label>

                      <input
                        type="date"
                        name="plannedEndDate"

                        value={projectData.plannedEndDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Actual Start */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Actual Start
                      </label>

                      <input
                        type="date"
                        name="actualStartDate"

                        value={projectData.actualStartDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Actual End */}
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        Actual End
                      </label>

                      <input
                        type="date"
                        name="actualEndDate"

                        value={projectData.actualEndDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 disabled:bg-gray-100"
                      />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold mb-2">
                        Description
                      </label>

                      <textarea
                        rows={5}
                        name="description"

                        value={projectData.description}
                        onChange={handleChange}
                        placeholder="Write project description..."
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 resize-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                  </div>
                </div>

                {/* Footer */}
                <div className="border-t px-6 py-5 flex justify-end gap-3 bg-gray-50">

                  <button
                    onClick={() => setOpenDialog(false)}
                    className="px-6 py-2.5 rounded-xl border hover:bg-gray-100"
                  >
                    Close
                  </button>

                  {mode !== "view" && (
                    <button
                      onClick={
                        mode === "create"
                          ? handleCreateProject
                          : handleUpdateProject
                      }
                      disabled={isCreating}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl min-w-[170px] flex justify-center items-center"
                    >
                      {isCreating
                        ? "Saving..."
                        : mode === "create"
                          ? "Create Project"
                          : "Update Project"}
                    </button>
                  )}
                </div>
              </div>)}
          </div>
        </div>
      )}

      {openDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

            {/* Header */}
            <div className="bg-red-600 px-6 py-5 text-white">
              <h2 className="text-xl font-bold">
                Delete Project
              </h2>


            </div>

            {/* Body */}
            <div className="p-6">

              <div className="flex justify-center">
                <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center">

                  <Trash2 className="w-10 h-10 text-red-600" />

                </div>
              </div>

              <h3 className="text-xl font-semibold text-center mt-5">
                Are you sure?
              </h3>

              <p className="text-center text-gray-500 mt-2">
                You are about to delete this project.
              </p>



            </div>

            {/* Footer */}
            <div className="border-t px-6 py-5 flex justify-end gap-3">

              <button
                onClick={() => setOpenDeleteModal(false)}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg border hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={() => handleDeleteProject(selectedProjectId)}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg min-w-[140px]"
              >
                {isDeleting ? "Deleting..." : "Delete Project"}
              </button>

            </div>

          </div>

        </div>
      )}
    </div>
  );
}


