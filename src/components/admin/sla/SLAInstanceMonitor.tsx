import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  CheckCircle,
  Search,
  Filter,
  RefreshCw,
  X,
  History,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Loader2,
  Plus,
} from "lucide-react";
import { apiService } from "../../../services/api";
import { showError, showSuccess } from "../../../services/toast";
import { SLAInstance, SLAPauseRecord, SLAPolicy, extractItems, extractTotalCount } from "../../../types/sla";
import TableSkeleton from "../../../services/TableSkeleton";

interface SLAInstanceMonitorProps {
  onRefreshStats?: () => void;
}

const SLA_STATUS_LABELS: Record<number, { text: string; color: string; icon: any }> = {
  1: { text: "In Progress", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300", icon: Activity },
  2: { text: "Paused", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300", icon: PauseCircle },
  3: { text: "Response Met", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300", icon: CheckCircle2 },
  4: { text: "Breached", color: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300", icon: AlertTriangle },
  5: { text: "Resolved", color: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300", icon: CheckCircle },
  6: { text: "Cancelled", color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300", icon: XCircle },
};

const SLAInstanceMonitor: React.FC<SLAInstanceMonitorProps> = ({ onRefreshStats }) => {
  const [instances, setInstances] = useState<SLAInstance[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [breachedOnly, setBreachedOnly] = useState<boolean>(false);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>("all");
  const [policies, setPolicies] = useState<SLAPolicy[]>([]);
  const [slaStatusList, setSlaStatusList] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Start SLA Instance Modal
  const [startModalOpen, setStartModalOpen] = useState(false);
  const [startForm, setStartForm] = useState({
    slaPolicyId: "" as string | number,
    entityType: "Job",
    entityId: "",
  });
  const [startingInstance, setStartingInstance] = useState(false);
  const [pendingJobs, setPendingJobs] = useState<any[]>([]);
  const [loadingPendingJobs, setLoadingPendingJobs] = useState(false);

  const fetchPendingJobs = async () => {
    try {
      setLoadingPendingJobs(true);
      const [jobsRes, slaRes] = await Promise.all([
        apiService.getJobs({ Status: "Pending" }),
        apiService.getSLAInstances({ PageSize: 500 }),
      ]);
      const items = jobsRes?.data?.items || (Array.isArray(jobsRes?.data) ? jobsRes?.data : []);
      const slaItems = slaRes?.data?.items || (Array.isArray(slaRes?.data) ? slaRes?.data : (Array.isArray(slaRes) ? slaRes : []));
      const activeJobIdsWithSLA = new Set(
        slaItems
          .filter((s: any) => s.entityType?.toLowerCase() === "job" && s.status !== 3 && s.status !== 5)
          .map((s: any) => Number(s.entityId))
      );
      const availablePendingJobs = items.filter((j: any) => !activeJobIdsWithSLA.has(Number(j.id)));
      setPendingJobs(availablePendingJobs);
    } catch (err) {
      console.error("Failed to load pending jobs", err);
    } finally {
      setLoadingPendingJobs(false);
    }
  };

  // Pause Modal
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [selectedInstanceForPause, setSelectedInstanceForPause] = useState<SLAInstance | null>(null);
  const [pauseReason, setPauseReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Pause History Modal
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [pauseHistory, setPauseHistory] = useState<SLAPauseRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyInstance, setHistoryInstance] = useState<SLAInstance | null>(null);

  // Start SLA Instance Action
  const handleStartInstance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startForm.slaPolicyId) {
      showError("Please select an SLA Policy");
      return;
    }
    if (!startForm.entityId) {
      showError("Please enter Entity ID (e.g. Job or Ticket ID)");
      return;
    }

    setStartingInstance(true);
    try {
      await apiService.startSLAInstance({
        slaPolicyId: Number(startForm.slaPolicyId),
        entityType: startForm.entityType,
        entityId: Number(startForm.entityId),
        startedAt: new Date().toISOString(),
      });
      showSuccess("SLA Instance tracking started successfully!");
      setStartModalOpen(false);
      setStartForm({
        slaPolicyId: policies.length > 0 ? policies[0].id : "",
        entityType: "Job",
        entityId: "",
      });
      fetchInstances();
    } catch (err: any) {
      console.error("Failed to start SLA instance:", err);
    } finally {
      setStartingInstance(false);
    }
  };

  // Fetch Policies for Filter
  const fetchPolicies = async () => {
    try {
      const res = await apiService.getSLAPolicies({ PageSize: 100 });
      setPolicies(extractItems<SLAPolicy>(res));
    } catch (err) {
      console.warn("Could not load policies for instance monitor:", err);
    }
  };

  // Fetch SLA Status List from settingdata
  const fetchStatusList = async () => {
    try {
      const res = await apiService.getSLAStatusList();
      setSlaStatusList(extractItems(res));
    } catch (err) {
      console.warn("Could not load SLA status list:", err);
    }
  };

  // Fetch SLA Instances
  const fetchInstances = async () => {
    setLoading(true);
    try {
      if (breachedOnly) {
        const res = await apiService.getBreachedSLAInstances();
        const items = extractItems<SLAInstance>(res);
        setInstances(items);
        setTotalCount(extractTotalCount(res, items.length));
      } else {
        const filters: Record<string, any> = {
          PageNumber: pageNumber,
          PageSize: pageSize,
        };

        if (searchTerm.trim()) filters.Search = searchTerm.trim();
        if (statusFilter !== "all") filters.Status = Number(statusFilter);
        if (selectedPolicyId !== "all") filters.SLAPolicyId = Number(selectedPolicyId);

        const res = await apiService.getSLAInstances(filters);
        const items = extractItems<SLAInstance>(res);
        const count = extractTotalCount(res, items.length);

        setInstances(items);
        setTotalCount(count);
      }
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error("Error fetching SLA instances:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
    fetchStatusList();
    fetchInstances();
  }, []);

  useEffect(() => {
    fetchInstances();
  }, [pageNumber, pageSize, statusFilter, breachedOnly, selectedPolicyId]);

  useEffect(() => {
    if (startModalOpen && startForm.entityType === "Job") {
      fetchPendingJobs();
    }
  }, [startModalOpen, startForm.entityType]);

  // Pause Action
  const handlePause = async () => {
    if (!selectedInstanceForPause) return;
    setActionLoading(true);
    try {
      await apiService.pauseSLAInstance({
        slaInstanceId: selectedInstanceForPause.id,
        reason: pauseReason.trim() || undefined,
      });
      showSuccess(`SLA Instance #${selectedInstanceForPause.id} paused`);
      setPauseModalOpen(false);
      setPauseReason("");
      setSelectedInstanceForPause(null);
      fetchInstances();
    } catch (err) {
      console.error("Failed to pause SLA instance:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // Resume Action
  const handleResume = async (inst: SLAInstance) => {
    setActionLoading(true);
    try {
      await apiService.resumeSLAInstance(inst.id);
      showSuccess(`SLA Instance #${inst.id} resumed`);
      fetchInstances();
    } catch (err) {
      console.error("Failed to resume SLA instance:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // Resolve Action
  const handleResolve = async (inst: SLAInstance) => {
    setActionLoading(true);
    try {
      await apiService.resolveSLAInstance({
        slaInstanceId: inst.id,
        resolvedAt: new Date().toISOString(),
      });
      showSuccess(`SLA Instance #${inst.id} marked as resolved`);
      fetchInstances();
    } catch (err) {
      console.error("Failed to resolve SLA instance:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // Mark Response Complete Action
  const handleCompleteResponse = async (inst: SLAInstance) => {
    setActionLoading(true);
    try {
      await apiService.completeSLAResponse({
        slaInstanceId: inst.id,
        completedAt: new Date().toISOString(),
      });
      showSuccess(`Response completed for SLA Instance #${inst.id}`);
      fetchInstances();
    } catch (err) {
      console.error("Failed to mark response complete:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // View Pause History
  const handleOpenHistory = async (inst: SLAInstance) => {
    setHistoryInstance(inst);
    setHistoryModalOpen(true);
    setLoadingHistory(true);
    try {
      const res = await apiService.getSLAPauseByInstance(inst.id);
      const items = res?.data || (Array.isArray(res) ? res : []);
      setPauseHistory(items);
    } catch (err) {
      console.error("Error fetching pause history:", err);
      setPauseHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  // Helper to dynamically match status from /sla-status API
  const getStatusConfig = (statusId: number, statusName?: string) => {
    const dynamicMatch = slaStatusList?.find((st: any) => Number(st.id) === Number(statusId));
    const label = dynamicMatch?.name || dynamicMatch?.statusName || dynamicMatch?.title || statusName || SLA_STATUS_LABELS[statusId]?.text || `Status #${statusId}`;

    const baseConfig = SLA_STATUS_LABELS[statusId] || {
      text: label,
      color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
      icon: Activity,
    };

    return {
      text: label,
      color: baseConfig.color,
      icon: baseConfig.icon,
    };
  };

  return (
    <div className="space-y-4">
      {/* Top Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by entity / ticket..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Policy Selector */}
          <select
            value={selectedPolicyId}
            onChange={(e) => {
              setSelectedPolicyId(e.target.value);
              setPageNumber(1);
            }}
            className="w-full sm:w-auto max-w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="all">All Policies</option>
            {policies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} - {p.name}
              </option>
            ))}
          </select>

          {/* Status Filter (Integrated with /sla-status API) */}
          <select
            value={statusFilter}
            disabled={breachedOnly}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPageNumber(1);
            }}
            className="w-full sm:w-auto max-w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 disabled:opacity-50"
          >
            <option value="all">All Statuses</option>
            {slaStatusList && slaStatusList.length > 0 ? (
              slaStatusList.map((st: any) => (
                <option key={st.id} value={st.id}>
                  {st.name || st.statusName || st.title || `Status #${st.id}`}
                </option>
              ))
            ) : (
              <>
                <option value="1">In Progress</option>
                <option value="2">Paused</option>
                <option value="3">Response Met</option>
                <option value="4">Breached</option>
                <option value="5">Resolved</option>
                <option value="6">Cancelled</option>
              </>
            )}
          </select>

          {/* Breached Only Switch */}
          <label className="inline-flex items-center gap-2 cursor-pointer bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300">
            <input
              type="checkbox"
              checked={breachedOnly}
              onChange={(e) => {
                setBreachedOnly(e.target.checked);
                setPageNumber(1);
              }}
              className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
            />
            <span>Breached Only</span>
          </label>

          <button
            onClick={() => fetchInstances()}
            className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600"
            title="Refresh instances"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => {
              setStartForm({
                slaPolicyId: policies.length > 0 ? policies[0].id : "",
                entityType: "Job",
                entityId: "",
              });
              setStartModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Start SLA Tracker
          </button>
        </div>
      </div>

      {/* Instances Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-6">
            <TableSkeleton />
          </div>
        ) : instances.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Activity className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              No SLA Instances Found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md mx-auto">
              {breachedOnly
                ? "Excellent! There are currently no breached SLA instances."
                : "SLA instances are automatically initiated when jobs or tickets are created with SLA policies."}
            </p>
            <div className="mt-4">
              <button
                onClick={() => {
                  setStartForm({
                    slaPolicyId: policies.length > 0 ? policies[0].id : "",
                    entityType: "Job",
                    entityId: "",
                  });
                  setStartModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Start First SLA Tracker
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
              {instances.map((inst) => {
                const statusConfig = getStatusConfig(inst.status, inst.statusName);
                const StatusIcon = statusConfig.icon;
                return (
                  <div key={inst.id} className="p-4 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {inst.entityType || "Job"} #{inst.entityId}
                        </div>
                        {inst.entityTitle && (
                          <div className="text-gray-500 truncate">{inst.entityTitle}</div>
                        )}
                        <div className="font-mono text-[11px] text-blue-600 mt-0.5">
                          {inst.slaPolicyCode || inst.slaPolicyName || `Policy #${inst.slaPolicyId}`}
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${statusConfig.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig.text}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <span className="text-gray-400 block">Response</span>
                        <span className="font-semibold">
                          {inst.responseBreached ? "Breached" : inst.responseCompletedAt ? "Met" : inst.responseDueAt ? new Date(inst.responseDueAt).toLocaleTimeString() : "-"}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <span className="text-gray-400 block">Resolution</span>
                        <span className="font-semibold">
                          {inst.resolutionBreached ? "Breached" : inst.resolutionCompletedAt ? "Resolved" : inst.resolutionDueAt ? new Date(inst.resolutionDueAt).toLocaleDateString() : "-"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      {inst.status === 1 && (
                        <button
                          onClick={() => {
                            setSelectedInstanceForPause(inst);
                            setPauseModalOpen(true);
                          }}
                          className="p-1.5 text-amber-600 bg-amber-50 rounded-lg"
                          title="Pause SLA"
                        >
                          <PauseCircle className="w-4 h-4" />
                        </button>
                      )}
                      {inst.status === 2 && (
                        <button
                          onClick={() => handleResume(inst)}
                          className="p-1.5 text-green-600 bg-green-50 rounded-lg"
                          title="Resume SLA"
                        >
                          <PlayCircle className="w-4 h-4" />
                        </button>
                      )}
                      {(inst.status === 1 || inst.status === 2 || inst.status === 3 || inst.status === 4) && (
                        <button
                          onClick={() => handleResolve(inst)}
                          className="p-1.5 text-emerald-600 bg-emerald-50 rounded-lg"
                          title="Mark Resolved"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenHistory(inst)}
                        className="p-1.5 text-gray-600 bg-gray-100 rounded-lg"
                        title="View Pause History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700/50 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                  <th className="py-3.5 px-4">Instance / Entity</th>
                  <th className="py-3.5 px-4">SLA Policy</th>
                  <th className="py-3.5 px-4">Started At</th>
                  <th className="py-3.5 px-4">Response Target</th>
                  <th className="py-3.5 px-4">Resolution Target</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {instances.map((inst) => {
                  const statusConfig = getStatusConfig(inst.status, inst.statusName);
                  const StatusIcon = statusConfig.icon;

                  return (
                    <tr
                      key={inst.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors"
                    >
                      {/* Entity */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {inst.entityType || "Job"} #{inst.entityId}
                        </div>
                        {inst.entityTitle && (
                          <div className="text-xs text-gray-500 truncate max-w-xs">
                            {inst.entityTitle}
                          </div>
                        )}
                      </td>

                      {/* Policy */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                          {inst.slaPolicyCode || inst.slaPolicyName || `Policy #${inst.slaPolicyId}`}
                        </span>
                      </td>

                      {/* Started */}
                      <td className="py-3.5 px-4 text-xs text-gray-600 dark:text-gray-300">
                        {inst.startedAt ? new Date(inst.startedAt).toLocaleString() : "-"}
                      </td>

                      {/* Response Target */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {inst.responseBreached ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                              <AlertTriangle className="w-3 h-3" />
                              Breached
                            </span>
                          ) : inst.responseCompletedAt ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                              <CheckCircle className="w-3 h-3" />
                              Met
                            </span>
                          ) : (
                            <span className="text-xs text-gray-600 dark:text-gray-300">
                              Due: {inst.responseDueAt ? new Date(inst.responseDueAt).toLocaleTimeString() : "-"}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Resolution Target */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {inst.resolutionBreached ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
                              <AlertTriangle className="w-3 h-3" />
                              Breached
                            </span>
                          ) : inst.resolutionCompletedAt ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
                              <CheckCircle className="w-3 h-3" />
                              Resolved
                            </span>
                          ) : (
                            <span className="text-xs text-gray-600 dark:text-gray-300">
                              Due: {inst.resolutionDueAt ? new Date(inst.resolutionDueAt).toLocaleString() : "-"}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusConfig.color}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.text}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {/* Pause / Resume */}
                          {inst.status === 1 && (
                            <button
                              onClick={() => {
                                setSelectedInstanceForPause(inst);
                                setPauseModalOpen(true);
                              }}
                              className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg"
                              title="Pause SLA"
                            >
                              <PauseCircle className="w-4 h-4" />
                            </button>
                          )}

                          {inst.status === 2 && (
                            <button
                              onClick={() => handleResume(inst)}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                              title="Resume SLA"
                            >
                              <PlayCircle className="w-4 h-4" />
                            </button>
                          )}

                          {/* Complete Response */}
                          {inst.status === 1 && !inst.responseCompletedAt && (
                            <button
                              onClick={() => handleCompleteResponse(inst)}
                              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                              title="Mark Response Completed"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* Resolve */}
                          {(inst.status === 1 || inst.status === 2 || inst.status === 3 || inst.status === 4) && (
                            <button
                              onClick={() => handleResolve(inst)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                              title="Mark Resolved"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          {/* Pause History */}
                          <button
                            onClick={() => handleOpenHistory(inst)}
                            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg"
                            title="View Pause History"
                          >
                            <History className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Pagination */}
        {instances.length > 0 && !breachedOnly && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap justify-between items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <div>
              Showing {instances.length} of {totalCount} SLA instances
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber === 1}
                className="p-1.5 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs">
                {pageNumber} / {totalPages}
              </span>
              <button
                onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
                disabled={pageNumber >= totalPages}
                className="p-1.5 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pause SLA Modal */}
      {pauseModalOpen && selectedInstanceForPause && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 mx-auto">
              <PauseCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-center text-gray-900 dark:text-white">
              Pause SLA Timer
            </h3>
            <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-1">
              Pausing will freeze the countdown clock for {selectedInstanceForPause.entityType} #
              {selectedInstanceForPause.entityId}.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Reason for Pause
              </label>
              <textarea
                rows={3}
                placeholder="e.g., Awaiting customer feedback / Parts on order..."
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setPauseModalOpen(false);
                  setSelectedInstanceForPause(null);
                }}
                className="px-4 py-2 text-sm text-gray-700 bg-gray-100 dark:bg-gray-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={actionLoading}
                onClick={handlePause}
                className="px-5 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow disabled:opacity-50"
              >
                {actionLoading ? "Pausing..." : "Pause Clock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause History Modal */}
      {historyModalOpen && historyInstance && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Pause History: {historyInstance.entityType} #{historyInstance.entityId}
                </h3>
              </div>
              <button onClick={() => setHistoryModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingHistory ? (
              <TableSkeleton />
            ) : pauseHistory.length === 0 ? (
              <p className="text-center py-8 text-sm text-gray-400">
                This SLA instance has never been paused.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto text-xs">
                {pauseHistory.map((rec) => (
                  <div key={rec.id} className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-xl border border-gray-200 dark:border-gray-600">
                    <div className="flex justify-between items-center text-gray-500 mb-1">
                      <span>Paused: {new Date(rec.pausedAt).toLocaleString()}</span>
                      {rec.durationMinutes !== undefined && (
                        <span className="font-semibold text-amber-600">
                          {rec.durationMinutes} mins
                        </span>
                      )}
                    </div>
                    {rec.resumedAt && (
                      <p className="text-gray-500">
                        Resumed: {new Date(rec.resumedAt).toLocaleString()}
                      </p>
                    )}
                    {rec.reason && (
                      <p className="text-gray-800 dark:text-gray-200 mt-1 font-medium">
                        Reason: {rec.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Start SLA Instance Modal */}
      {startModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Start SLA Tracker
                </h3>
              </div>
              <button
                onClick={() => setStartModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStartInstance} className="space-y-4">
              {/* Policy Selection */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  SLA Policy *
                </label>
                <select
                  value={startForm.slaPolicyId}
                  onChange={(e) => setStartForm({ ...startForm, slaPolicyId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select SLA Policy</option>
                  {policies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} - {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Entity Type */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Entity Type *
                </label>
                <select
                  value={startForm.entityType}
                  onChange={(e) => setStartForm({ ...startForm, entityType: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Job">Job</option>
                  <option value="Ticket">Ticket</option>
                  <option value="Project">Project</option>
                  <option value="WorkOrder">Work Order</option>
                </select>
              </div>

              {/* Entity Selection */}
              {startForm.entityType === "Job" ? (
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Select Pending Job *
                    </label>
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                      Only Pending Jobs
                    </span>
                  </div>
                  {loadingPendingJobs ? (
                    <div className="text-xs text-gray-500 py-2">Loading pending jobs...</div>
                  ) : pendingJobs.length > 0 ? (
                    <select
                      value={startForm.entityId}
                      onChange={(e) => setStartForm({ ...startForm, entityId: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">-- Choose a Pending Job --</option>
                      {pendingJobs.map((j) => (
                        <option key={j.id} value={j.id}>
                          #{j.id} - {j.title} {j.priorityName ? `(${j.priorityName})` : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div>
                      <input
                        type="number"
                        min="1"
                        placeholder="No pending jobs found. Enter Job ID manually"
                        value={startForm.entityId}
                        onChange={(e) => setStartForm({ ...startForm, entityId: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                        required
                      />
                      <p className="text-[11px] text-gray-500 mt-1">
                        No jobs currently marked as &quot;Pending&quot; in the system.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {startForm.entityType} ID *
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder={`e.g. 101`}
                    value={startForm.entityId}
                    onChange={(e) => setStartForm({ ...startForm, entityId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setStartModalOpen(false)}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={startingInstance}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50"
                >
                  {startingInstance && <Loader2 className="w-4 h-4 animate-spin" />}
                  {startingInstance ? "Starting..." : "Start Tracking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SLAInstanceMonitor;

