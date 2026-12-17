
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  GitBranch,
  Loader2,
  Eye,
  X,
  CheckCheck,
  Ban,
  RotateCcw,
  PauseCircle,
  XCircle,
  Play,
  CheckCircle2,
  Send,
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import PhaseSkeleton from "../../services/PhaseSkeleton";

type CreatePhaseInput = {
  projectId: string;
  phaseName: string;
  description: string;
  budget: string;
  plannedStartDate: string;
  plannedEndDate: string;
  actualStartDate: string;
  actualEndDate: string;
};

const emptyPhaseInput: CreatePhaseInput = {
  projectId: "",
  phaseName: "",
  description: "",
  budget: "",
  plannedStartDate: "",
  plannedEndDate: "",
  actualStartDate: "",
  actualEndDate: "",
};

type Phase = {
  id: number;
  projectId: number;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  progress: number;
  status: string;
  startDate: string;
  endDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
};

type ProjectOption = {
  id: number;
  code: string;
  name: string;
  status: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  actualStartDate?: string;
  actualEndDate?: string;
};

/* -------------------- */
/* Dummy Data */
/* -------------------- */

const projects = [
  {
    id: 1,
    code: "PRJ-001",
    name: "Metro Rail Development",
    status: "Active",
  },
  {
    id: 2,
    code: "PRJ-002",
    name: "Solar Power Plant",
    status: "Active",
  },
  {
    id: 3,
    code: "PRJ-003",
    name: "Commercial Tower",
    status: "Completed",
  },
];


/* -------------------- */
/* Status Chip */
/* -------------------- */

function StatusChip({
  label,
}: {
  label?: string;
}) {
  const styles: Record<string, string> = {
    Draft: "bg-slate-100 text-slate-700 ring-slate-200",

    PendingApproval:
      "bg-amber-100 text-amber-700 ring-amber-200",

    Approved:
      "bg-sky-100 text-sky-700 ring-sky-200",

    Active:
      "bg-emerald-100 text-emerald-700 ring-emerald-200",

    OnHold:
      "bg-orange-100 text-orange-700 ring-orange-200",

    Completed:
      "bg-green-100 text-green-700 ring-green-200",

    Rejected:
      "bg-red-100 text-red-700 ring-red-200",

    Cancelled:
      "bg-gray-200 text-gray-700 ring-gray-300",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${styles[label || ""] ||
        "bg-slate-100 text-slate-700 ring-slate-200"
        }`}
    >
      {label || "-"}
    </span>
  );
}

const toDateInput = (value?: string) => {
  if (!value) return "";
  return value.slice(0, 10);
};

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

export default function PhasesPage() {
  const [openDialog, setOpenDialog] =
    useState(false);

  const [filterProject, setFilterProject] =
    useState("all");

  const [phaseList, setPhaseList] =
    useState<Phase[]>([]);

  const [projectOptions, setProjectOptions] =
    useState<ProjectOption[]>(projects);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { user, logout } = useAuth();

  const [loading, setLoading] = useState(false);
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editingPhaseId, setEditingPhaseId] =
    useState<number | null>(null);

  const [phaseToDelete, setPhaseToDelete] =
    useState<Phase | null>(null);

  const [phaseInput, setPhaseInput] =
    useState<CreatePhaseInput>(emptyPhaseInput);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState(null);

  const handleViewPhase = (phase: any) => {

    setSelectedPhase(phase);
    setOpenDetailDialog(true);
  };

  const closeDetailDialog = () => {
    setOpenDetailDialog(false);
    setSelectedPhase(null);
  };
  const updatePhaseInput = (
    field: keyof CreatePhaseInput,
    value: string
  ) => {
    setPhaseInput((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const selectedProject = projectOptions.find(
    ({ id }) => id === Number(phaseInput.projectId)
  );

  const projectMinDate = selectedProject?.plannedStartDate
    ? toDateInput(selectedProject.plannedStartDate)
    : undefined;
  const projectMaxDate = selectedProject?.plannedEndDate
    ? toDateInput(selectedProject.plannedEndDate)
    : undefined;
  const projectActualMinDate = selectedProject?.actualStartDate
    ? toDateInput(selectedProject.actualStartDate)
    : undefined;
  const projectActualMaxDate = selectedProject?.actualEndDate
    ? toDateInput(selectedProject.actualEndDate)
    : undefined;

  const handleProjectChange = async (projectId: string) => {
    setPhaseInput((current) => ({
      ...current,
      projectId,
      plannedStartDate: "",
      plannedEndDate: "",
      actualStartDate: "",
      actualEndDate: "",
    }));

    try {
      const response = await apiService.getProjectById(projectId);
      const project = response?.data;
      if (project) {
        setProjectOptions((current) =>
          current.map((item) =>
            item.id === Number(projectId)
              ? {
                ...item,
                plannedStartDate: project.plannedStartDate,
                plannedEndDate: project.plannedEndDate,
                actualStartDate: project.actualStartDate,
                actualEndDate: project.actualEndDate,
              }
              : item
          )
        );
      }
    } catch (error: any) {
      showError(error?.message || "Failed to load project date range");
    }
  };

  const handleProjectPhaseAction = async (action: string) => {
    setActionLoading(action);

    try {
      const response = await apiService.updateProjectPhaseStatus(
        selectedPhase.id,
        action
      );

      if (response.isSuccess) {
        showSuccess(response.message || `Project ${action} successfully`);
        closeDetailDialog();
        fetchPhases();

      } else {
        showError(response.message || `Failed to ${action} project`);
      }
    } catch (error: any) {
      showError(error.message || `Failed to ${action} project`);
    } finally {
      setActionLoading(null);
    }
  };


  const closeDialog = () => {
    setOpenDialog(false);
    setIsLoadingEdit(false);
    setEditingPhaseId(null);
    setPhaseInput(emptyPhaseInput);
  };

  const openCreateDialog = () => {
    setEditingPhaseId(null);
    setPhaseInput(emptyPhaseInput);
    setOpenDialog(true);
  };

  const mapPhase = (phase: any): Phase => ({
    id: phase.id,
    projectId: phase.projectId,
    name: phase.phaseName ?? phase.name ?? "Unnamed Phase",
    description: phase.description ?? "",
    budget: Number(phase.budget ?? 0),
    spent: Number(phase.spent ?? phase.actualCost ?? 0),
    progress: Number(phase.progress ?? phase.progressPercentage ?? 0),
    status: phase.statusName ?? phase.status ?? "Draft",
    startDate: (phase.plannedStartDate ?? phase.startDate ?? "").slice(0, 10),
    endDate: (phase.plannedEndDate ?? phase.endDate ?? "").slice(0, 10),
    actualStartDate: phase.actualStartDate?.slice(0, 10),
    actualEndDate: phase.actualEndDate?.slice(0, 10),
  });

  const fetchPhases = async () => {
    setLoading(true);
    try {
      const response = await apiService.getProjectPhaseList({
        PageNumber: 1,
        PageSize: 100,
        SortColumn: "id",
        SortOrder: "desc",
      });
      const data = response?.data?.items ?? response?.data ?? [];
      setPhaseList(Array.isArray(data) ? data.map(mapPhase) : []);
    } catch (error: any) {
      showError(error?.message || "Failed to load project phases");
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await apiService.getProjectList({
        PageNumber: 1,
        PageSize: 100,
      });
      const items = response?.data?.items ?? [];
      if (Array.isArray(items)) {
        setProjectOptions(
          items.map((project: any) => ({
            id: project.id,
            code: project.projectCode ?? project.code ?? `#${project.id}`,
            name: project.projectName ?? project.name,
            status: project.statusName ?? project.status ?? "Active",
            plannedStartDate: project.plannedStartDate,
            plannedEndDate: project.plannedEndDate,
            actualStartDate: project.actualStartDate,
            actualEndDate: project.actualEndDate,
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load projects", error);
    }
  };

  useEffect(() => {
    fetchPhases();
    fetchProjects();
  }, []);

  const openEditDialog = async (phase: Phase) => {
    setEditingPhaseId(phase.id);
    setPhaseInput(emptyPhaseInput);
    setIsLoadingEdit(true);
    setOpenDialog(true);
    try {
      const response = await apiService.getProjectPhaseById(phase.id);
      const data = response?.data ?? phase;
      setPhaseInput({
        projectId: String(data.projectId ?? phase.projectId),
        phaseName: data.phaseName ?? data.name ?? phase.name,
        description: data.description ?? phase.description ?? "",
        budget: String(data.budget ?? phase.budget),
        plannedStartDate: toDateInput(data.plannedStartDate ?? phase.startDate),
        plannedEndDate: toDateInput(data.plannedEndDate ?? phase.endDate),
        actualStartDate: toDateInput(data.actualStartDate),
        actualEndDate: toDateInput(data.actualEndDate),
      });
    } catch (error: any) {
      showError(error?.message || "Failed to load phase details");
      closeDialog();
    } finally {
      setIsLoadingEdit(false);
    }
  };

  const handleSavePhase = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const plannedStart = new Date(phaseInput.plannedStartDate);
    const plannedEnd = new Date(phaseInput.plannedEndDate);
    const actualStart = new Date(phaseInput.actualStartDate);
    const actualEnd = new Date(phaseInput.actualEndDate);

    if (plannedEnd < plannedStart) {
      showError("Planned end date must be after the planned start date");
      return;
    }

    if (actualEnd < actualStart) {
      showError("Actual end date must be after the actual start date");
      return;
    }

    if (selectedProject?.plannedStartDate && selectedProject?.plannedEndDate) {
      const projectStart = new Date(
        `${selectedProject.plannedStartDate.slice(0, 10)}T00:00:00`
      );
      const projectEnd = new Date(
        `${selectedProject.plannedEndDate.slice(0, 10)}T23:59:59`
      );
      if (plannedEnd > projectEnd) {
        showError("Phase End Date cannot be later than Project End Date");
        return;
      }

      if (plannedStart < projectStart) {
        showError("Phase Planned Start Date cannot be earlier than Project Planned Start Date");
        return;
      }

      if (plannedEnd < projectStart) {
        showError("Phase Planned End Date cannot be earlier than Project Planned Start Date");
        return;
      }
    }

    if (selectedProject?.actualStartDate) {
      const projectActualStart = new Date(
        `${selectedProject.actualStartDate.slice(0, 10)}T00:00:00`
      );
      if (actualStart < projectActualStart) {
        showError("Phase Actual Start Date cannot be earlier than Project Actual Start Date");
        return;
      }
    }

    if (selectedProject?.actualEndDate) {
      const projectActualEnd = new Date(
        `${selectedProject.actualEndDate.slice(0, 10)}T23:59:59`
      );
      if (actualEnd > projectActualEnd) {
        showError("Phase Actual End Date cannot be later than Project Actual End Date");
        return;
      }
    }

    const payload = {
      projectId: Number(phaseInput.projectId),
      phaseName: phaseInput.phaseName.trim(),
      description: phaseInput.description.trim(),
      budget: Number(phaseInput.budget),
      plannedStartDate: new Date(
        phaseInput.plannedStartDate
      ).toISOString(),
      plannedEndDate: new Date(
        phaseInput.plannedEndDate
      ).toISOString(),
      actualStartDate: new Date(
        phaseInput.actualStartDate
      ).toISOString(),
      actualEndDate: new Date(
        phaseInput.actualEndDate
      ).toISOString(),
    };

    setIsSaving(true);
    try {
      const response = editingPhaseId
        ? await apiService.updateProjectPhase(editingPhaseId, payload)
        : await apiService.createProjectPhase(payload);

      if (response?.isSuccess === false) {
        showError(response?.message || "Failed to save project phase");
        return;
      }

      showSuccess(
        response?.message ||
        `Project phase ${editingPhaseId ? "updated" : "created"} successfully`
      );
      closeDialog();
      await fetchPhases();
    } catch (error: any) {
      showError(error?.message || "Failed to save project phase");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePhase = async () => {
    if (!phaseToDelete) return;
    setIsDeleting(true);
    try {
      const response = await apiService.deleteProjectPhase(phaseToDelete.id);
      if (response?.isSuccess === false) {
        showError(response?.message || "Failed to delete project phase");
        return;
      }
      showSuccess(response?.message || "Project phase deleted successfully");
      setPhaseToDelete(null);
      await fetchPhases();
    } catch (error: any) {
      showError(error?.message || "Failed to delete project phase");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredPhases =
    filterProject === "all"
      ? phaseList
      : phaseList.filter(
        (phase) =>
          phase.projectId === Number(filterProject)
      );

  const filteredActions = actions.filter((action) => {
    // Show actions only for the current project status

    const isVisibleForStatus = action.status.includes(selectedPhase?.status);

    // Project Manager can only perform Submit
    if (user?.userRoleName === "ProjectManager") {
      return isVisibleForStatus;
    }

    return isVisibleForStatus;
  });

  return (
    <div className="space-y-6 pb-8">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Phase Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {loading ? (
              <span className="inline-block h-4 w-36 animate-pulse rounded bg-gray-200 dark:bg-gray-700 align-middle" />
            ) : (
              `${phaseList.length} total phases across all projects`
            )}
          </p>
        </div>

        <button
          onClick={openCreateDialog}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          New Phase
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <span className="hidden text-sm font-medium text-slate-600 sm:block">
          Filter phases by project
        </span>
        <select
          value={filterProject}
          onChange={(e) =>
            setFilterProject(e.target.value)
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-72"
        >
          <option value="all">
            All Projects
          </option>

          {projectOptions.map((project) => (
            <option
              key={project.id}
              value={project.id}
            >
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Projects & Phases */}
      {loading ? (
        <PhaseSkeleton projectCount={2} cardsPerProject={3} />
      ) : filteredPhases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <GitBranch className="mx-auto mb-3 text-slate-300" size={36} />
          <h3 className="font-semibold text-slate-800">No phases found</h3>
          <p className="mt-1 text-sm text-slate-500">
            Create a phase or choose a different project filter.
          </p>
        </div>
      ) : (
        projectOptions
          .filter((project) =>
            filteredPhases.some(
              (phase) =>
                phase.projectId === project.id
            )
          )
          .map((project) => (
            <div
              key={project.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
            >
              {/* Project Header */}
              <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 pb-3">
                <span className="rounded-lg bg-blue-100 p-2 text-blue-600">
                  <GitBranch size={18} />
                </span>

                <h2 className="mr-auto text-base font-semibold text-slate-900 sm:text-lg">
                  {project.name}
                </h2>

                <span className="text-xs px-2 py-1 border rounded-md">
                  {project.code}
                </span>

                <StatusChip
                  label={project.status}
                />
              </div>

              {/* Phase Cards */}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPhases
                  .filter(
                    (phase) =>
                      phase.projectId ===
                      project.id
                  )
                  .map((phase) => (
                    <div
                      key={phase.id}
                      className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                    >
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <h3 className="line-clamp-2 font-semibold text-slate-900">
                          {phase.name}
                        </h3>

                        <div className="flex shrink-0 gap-1 opacity-80 transition group-hover:opacity-100">
                          <button
                            onClick={() => openEditDialog(phase)}
                            aria-label={`Edit ${phase.name}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewPhase(phase)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"

                          >
                            <Eye size={16} />

                          </button>

                          <button
                            onClick={() => setPhaseToDelete(phase)}
                            aria-label={`Delete ${phase.name}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <StatusChip
                        label={phase.status}
                      />

                      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-slate-50 p-3 text-sm">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">
                            Budget
                          </p>

                          <p className="font-semibold">
                            $
                            {(
                              phase.budget /
                              1000000
                            ).toFixed(2)}
                            M
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">
                            Spent
                          </p>

                          <p
                            className={`font-semibold ${phase.spent >
                              phase.budget
                              ? "text-red-500"
                              : ""
                              }`}
                          >
                            $
                            {(
                              phase.spent /
                              1000000
                            ).toFixed(2)}
                            M
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">
                            Start Date
                          </p>

                          <p className="truncate font-medium text-slate-700">
                            {phase.startDate}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">
                            End Date
                          </p>

                          <p className="truncate font-medium text-slate-700">
                            {phase.endDate}
                          </p>
                        </div>
                      </div>

                      {/* Progress */}
                      <div className="mt-auto pt-4">
                        <div className="flex justify-between mb-1 text-sm">
                          <span>
                            Progress
                          </span>

                          <span>
                            {phase.progress}%
                          </span>
                        </div>

                        <div className="h-2 bg-slate-200 rounded-full">
                          <div
                            className="h-2 bg-blue-600 rounded-full"
                            style={{
                              width: `${phase.progress}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))
      )}


      {/* Modal */}
      {openDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSavePhase}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <h2 className="mb-5 border-b border-slate-100 pb-4 text-xl font-semibold text-slate-900">
              {editingPhaseId ? "Edit Phase" : "Create New Phase"}
            </h2>

            {isLoadingEdit ? (

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-pulse py-2">
                <div className="sm:col-span-2 space-y-2">
                  <div className="h-4 w-28 rounded bg-gray-300 dark:bg-gray-700" />
                  <div className="h-11 w-full rounded-lg bg-gray-200 dark:bg-gray-700" />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <div className="h-4 w-24 rounded bg-gray-300 dark:bg-gray-700" />
                  <div className="h-11 w-full rounded-lg bg-gray-200 dark:bg-gray-700" />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <div className="h-4 w-24 rounded bg-gray-300 dark:bg-gray-700" />
                  <div className="h-20 w-full rounded-lg bg-gray-200 dark:bg-gray-700" />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <div className="h-4 w-20 rounded bg-gray-300 dark:bg-gray-700" />
                  <div className="h-11 w-full rounded-lg bg-gray-200 dark:bg-gray-700" />
                </div>

                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="space-y-2">
                    <div className="h-4 w-32 rounded bg-gray-300 dark:bg-gray-700" />
                    <div className="h-11 w-full rounded-lg bg-gray-200 dark:bg-gray-700" />
                  </div>
                ))}
              </div>

            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <select
                  value={phaseInput.projectId}
                  onChange={(event) => handleProjectChange(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:col-span-2"
                  required
                >
                  <option value="" disabled>
                    Select Project
                  </option>

                  {projectOptions.map((project) => (
                    <option
                      key={project.id}
                      value={project.id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>

                {selectedProject?.plannedStartDate &&
                  selectedProject?.plannedEndDate && (
                    <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 sm:col-span-2">
                      Planned dates: {selectedProject.plannedStartDate.slice(0, 10)} to {selectedProject.plannedEndDate.slice(0, 10)}
                      {selectedProject.actualStartDate && selectedProject.actualEndDate
                        ? ` | Actual dates: ${selectedProject.actualStartDate.slice(0, 10)} to ${selectedProject.actualEndDate.slice(0, 10)}`
                        : ""}
                    </p>
                  )}

                <input
                  placeholder="Phase Name"
                  value={phaseInput.phaseName}
                  onChange={(event) =>
                    updatePhaseInput("phaseName", event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />

                <textarea
                  placeholder="Description"
                  value={phaseInput.description}
                  onChange={(event) =>
                    updatePhaseInput("description", event.target.value)
                  }
                  className="min-h-24 w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:col-span-2"
                  required
                />

                <input
                  placeholder="Budget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={phaseInput.budget}
                  onChange={(event) =>
                    updatePhaseInput("budget", event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />

                <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                  {([
                    ["plannedStartDate", "Planned Start Date"],
                    ["plannedEndDate", "Planned End Date"],
                    ["actualStartDate", "Actual Start Date"],
                    ["actualEndDate", "Actual End Date"],
                  ] as const).map(([field, label]) => (
                    <label key={field} className="text-sm text-slate-600">
                      <span className="block mb-1">{label}</span>
                      <input
                        type="date"
                        value={phaseInput[field]}
                        min={
                          field === "plannedEndDate"
                            ? phaseInput.plannedStartDate || projectMinDate
                            : field === "actualEndDate"
                              ? phaseInput.actualStartDate || projectActualMinDate
                              : field === "actualStartDate"
                                ? projectActualMinDate
                                : projectMinDate
                        }
                        max={
                          field === "plannedStartDate"
                            ? phaseInput.plannedEndDate || projectMaxDate
                            : field === "actualStartDate"
                              ? phaseInput.actualEndDate || projectActualMaxDate
                              : field === "actualEndDate"
                                ? projectActualMaxDate
                                : projectMaxDate
                        }
                        onChange={(event) =>
                          updatePhaseInput(field, event.target.value)
                        }
                        onInput={(event) =>
                          event.currentTarget.setCustomValidity("")
                        }
                        onInvalid={(event) => {
                          const input = event.currentTarget;
                          if (input.validity.rangeOverflow) {
                            input.setCustomValidity(
                              field === "actualStartDate" || field === "actualEndDate"
                                ? `${label} cannot be later than Project Actual End Date`
                                : `${label} cannot be later than Project Planned End Date`
                            );
                          } else if (input.validity.rangeUnderflow) {
                            input.setCustomValidity(
                              field === "plannedEndDate" || field === "actualEndDate"
                                ? `${label} cannot be earlier than its Start Date`
                                : field === "actualStartDate"
                                  ? `${label} cannot be earlier than Project Actual Start Date`
                                  : `${label} cannot be earlier than Project Planned Start Date`
                            );
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none disabled:cursor-not-allowed disabled:bg-slate-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        disabled={!phaseInput.projectId}
                        required
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {!isLoadingEdit && (
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={closeDialog}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {isSaving
                    ? "Saving..."
                    : editingPhaseId
                      ? "Update Phase"
                      : "Create Phase"}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* View Phase Details Modal */}
      {openDetailDialog && selectedPhase && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-3/4 lg:w-2/3 max-h-[90dvh] flex flex-col overflow-hidden animate-fadeIn relative">

            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-200 rounded-t-2xl bg-gray-50 shrink-0">

              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Phase Details
                </h3>


              </div>

              <button
                onClick={() => setOpenDetailDialog(false)}
                className="h-10 w-10 rounded-full hover:bg-gray-200 text-gray-600 flex items-center justify-center text-2xl"
              >
                ×
              </button>
            </div>



            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <p className="text-sm text-gray-500">Phase Name</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.name || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Budget</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {user?.currencySymbol || "R"} {Number(selectedPhase.budget || 0).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.status || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Priority</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.priority || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Planned Start</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.startDate?.slice(0, 10) || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Planned End</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.endDate?.slice(0, 10) || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Actual Start</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.actualStartDate?.slice(0, 10) || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Actual End</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedPhase.actualEndDate?.slice(0, 10) || "-"}
                  </p>
                </div>

                <div className="md:col-span-2">
                  <p className="text-sm text-gray-500">Description</p>

                  <div className="mt-2 rounded-lg border bg-gray-50 p-4 whitespace-pre-wrap text-gray-700">
                    {selectedPhase.description || "No description available"}
                  </div>
                </div>

              </div>

              {/* Actions */}
              <div className="mt-8 border-t pt-6">

                <h3 className="mb-4 text-base font-semibold text-gray-900">
                  Actions
                </h3>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

                  {filteredActions.map((action) => {
                    const Icon = action.icon;

                    return (
                      <button
                        key={action.key}
                        onClick={() => handleProjectPhaseAction(action.key)}
                        disabled={actionLoading !== null}
                        className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 ${action.className}`}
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
                  })}

                </div>

              </div>
            </div>
          </div>
        </div>



      )}

      {phaseToDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-phase-title"
            className="bg-white rounded-xl p-6 w-full max-w-md"
          >
            <h2 id="delete-phase-title" className="text-xl font-semibold">
              Delete Phase
            </h2>
            <p className="text-slate-600 mt-2">
              Are you sure you want to delete “{phaseToDelete.name}”? This action
              cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPhaseToDelete(null)}
                className="border px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePhase}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg"
              >
                {isDeleting ? "Deleting..." : "Delete Phase"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

