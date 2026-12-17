import React, { useEffect, useState } from "react";
import {
  GitBranch,
  Plus,
  Edit,
  Trash2,
  Clock,
  User,
  Users,
  Bell,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ShieldAlert,
  Loader2,
  RefreshCw,
  X,
  ArrowRight,
  UserCheck,
  RotateCcw,
} from "lucide-react";
import { apiService } from "../../../services/api";
import { showError, showSuccess } from "../../../services/toast";
import {
  SLAEscalationLevel,
  CreateSLAEscalationLevelDto,
  UpdateSLAEscalationLevelDto,
  SLAPolicy,
  extractItems,
} from "../../../types/sla";
import { formatMinutesToReadable } from "./SLAPolicyMaster";
import TableSkeleton from "../../../services/TableSkeleton";

interface SLAEscalationMasterProps {
  initialPolicyId?: number | null;
  onRefreshStats?: () => void;
}

const SLAEscalationMaster: React.FC<SLAEscalationMasterProps> = ({
  initialPolicyId,
  onRefreshStats,
}) => {
  const [policies, setPolicies] = useState<SLAPolicy[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState<number | null>(
    initialPolicyId || null
  );
  const [selectedPolicy, setSelectedPolicy] = useState<SLAPolicy | null>(null);

  const [levels, setLevels] = useState<SLAEscalationLevel[]>([]);
  const [loadingPolicies, setLoadingPolicies] = useState(false);
  const [loadingLevels, setLoadingLevels] = useState(false);

  // Dropdown options
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [escalationActions, setEscalationActions] = useState<any[]>([]);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit">("add");
  const [selectedLevel, setSelectedLevel] = useState<SLAEscalationLevel | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [levelToDelete, setLevelToDelete] = useState<SLAEscalationLevel | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form Data
  const initialForm = {
    slaPolicyId: selectedPolicyId || 0,
    level: 1,
    triggerBeforeMinutes: 30,
    triggerAfterBreach: false,
    escalateToUserId: "" as string | number,
    escalateToRoleId: "" as string | number,
    notifyAssignedUser: true,
    notifyManager: true,
    reassign: false,
    isActive: true,
  };
  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch Levels for selected policy
  const fetchLevels = async (policyId: number) => {
    if (!policyId) return;
    setLoadingLevels(true);
    try {
      const res = await apiService.getSLAEscalationLevelsByPolicy(policyId);
      const items = extractItems<SLAEscalationLevel>(res);
      const sorted = [...items].sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
      setLevels(sorted);
      if (onRefreshStats) onRefreshStats();
    } catch (err) {
      console.error("Error fetching SLA escalation levels:", err);
      setLevels([]);
    } finally {
      setLoadingLevels(false);
    }
  };

  // Fetch Policies
  const fetchPolicies = async () => {
    setLoadingPolicies(true);
    try {
      const res = await apiService.getSLAPolicies({ PageSize: 100, SortColumn: "name", SortOrder: "asc" });
      const items: SLAPolicy[] = extractItems<SLAPolicy>(res);
      setPolicies(items);

      const targetId = selectedPolicyId || initialPolicyId || (items.length > 0 ? items[0].id : null);
      if (targetId) {
        setSelectedPolicyId(targetId);
        const match = items.find((p) => p.id === targetId);
        if (match) setSelectedPolicy(match);
        // Direct call to ensure /api/slaescalation/policy/{targetId}/levels is called immediately
        fetchLevels(targetId);
      }
    } catch (err) {
      console.error("Error fetching policies for escalation:", err);
    } finally {
      setLoadingPolicies(false);
    }
  };

  // Fetch Users, Roles & Escalation Actions for dropdowns
  const fetchDropdownData = async () => {
    try {
      const [usersRes, rolesRes, actionsRes] = await Promise.allSettled([
        apiService.getUsers({ PageSize: 100 }),
        apiService.getUserRoles(8),
        apiService.getEscalationActions(),
      ]);

      if (usersRes.status === "fulfilled") {
        const val = usersRes.value;
        const uList =
          extractItems(val) ||
          val?.data?.items ||
          val?.items ||
          (Array.isArray(val?.data) ? val.data : Array.isArray(val) ? val : []);

        if (Array.isArray(uList) && uList.length > 0) {
          setUsers(uList);
        } else {
          try {
            const fallbackRes = await apiService.getUser();
            const fList =
              extractItems(fallbackRes) ||
              fallbackRes?.data?.items ||
              fallbackRes?.items ||
              (Array.isArray(fallbackRes?.data) ? fallbackRes.data : Array.isArray(fallbackRes) ? fallbackRes : []);
            if (Array.isArray(fList) && fList.length > 0) {
              setUsers(fList);
            }
          } catch (e) {}
        }
      }
      if (rolesRes.status === "fulfilled") {
        const rList = extractItems(rolesRes.value);
        setRoles(rList);
      }
      if (actionsRes.status === "fulfilled") {
        const aList = extractItems(actionsRes.value);
        setEscalationActions(aList);
      }
    } catch (err) {
      console.warn("Could not load users/roles/actions dropdown data:", err);
    }
  };

  useEffect(() => {
    fetchPolicies();
    fetchDropdownData();
  }, []);

  useEffect(() => {
    if (initialPolicyId) {
      setSelectedPolicyId(initialPolicyId);
      fetchLevels(initialPolicyId);
    }
  }, [initialPolicyId]);

  useEffect(() => {
    if (selectedPolicyId) {
      const policy = policies.find((p) => p.id === selectedPolicyId);
      setSelectedPolicy(policy || null);
      fetchLevels(selectedPolicyId);
    } else {
      setLevels([]);
    }
  }, [selectedPolicyId]);

  // Open Add Level Modal
  const handleOpenAdd = () => {
    if (!selectedPolicyId) {
      showError("Please select an SLA Policy first");
      return;
    }
    const nextLevelNumber = levels.length > 0 ? Math.max(...levels.map((l) => l.level)) + 1 : 1;

    setModalType("add");
    setSelectedLevel(null);
    setFormData({
      ...initialForm,
      slaPolicyId: selectedPolicyId,
      level: nextLevelNumber,
    });
    setErrors({});
    setModalOpen(true);
  };

  // Open Edit Level Modal
  const handleOpenEdit = (lvl: SLAEscalationLevel) => {
    setModalType("edit");
    setSelectedLevel(lvl);
    setFormData({
      slaPolicyId: lvl.slaPolicyId || selectedPolicyId || 0,
      level: lvl.level ?? 1,
      triggerBeforeMinutes: lvl.triggerBeforeMinutes ?? 0,
      triggerAfterBreach: !!lvl.triggerAfterBreach,
      escalateToUserId: lvl.escalateToUserId || "",
      escalateToRoleId: lvl.escalateToRoleId || "",
      notifyAssignedUser: lvl.notifyAssignedUser ?? true,
      notifyManager: lvl.notifyManager ?? true,
      reassign: !!lvl.reassign,
      isActive: lvl.isActive ?? true,
    });
    setErrors({});
    setModalOpen(true);
  };

  // Validation
  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.level || Number(formData.level) < 1) {
      errs.level = "Escalation tier level must be at least 1";
    }
    if (!formData.triggerAfterBreach && Number(formData.triggerBeforeMinutes) < 0) {
      errs.triggerBeforeMinutes = "Minutes before breach cannot be negative";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit Level
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!selectedPolicyId) return;

    setSubmitting(true);
    try {
      if (modalType === "add") {
        const payload: CreateSLAEscalationLevelDto = {
          slaPolicyId: selectedPolicyId,
          level: Number(formData.level),
          triggerBeforeMinutes: formData.triggerAfterBreach ? 0 : Number(formData.triggerBeforeMinutes) || 0,
          triggerAfterBreach: Boolean(formData.triggerAfterBreach),
          escalateToUserId: formData.escalateToUserId ? Number(formData.escalateToUserId) : null,
          escalateToRoleId: formData.escalateToRoleId ? Number(formData.escalateToRoleId) : null,
          notifyAssignedUser: Boolean(formData.notifyAssignedUser),
          notifyManager: Boolean(formData.notifyManager),
          reassign: Boolean(formData.reassign),
          isActive: Boolean(formData.isActive),
        };

        await apiService.createSLAEscalationLevel(payload);
        showSuccess(`Level ${formData.level} escalation rule created`);
      } else if (modalType === "edit" && selectedLevel) {
        const payload: UpdateSLAEscalationLevelDto = {
          id: selectedLevel.id,
          level: Number(formData.level),
          triggerBeforeMinutes: formData.triggerAfterBreach ? 0 : Number(formData.triggerBeforeMinutes) || 0,
          triggerAfterBreach: Boolean(formData.triggerAfterBreach),
          escalateToUserId: formData.escalateToUserId ? Number(formData.escalateToUserId) : null,
          escalateToRoleId: formData.escalateToRoleId ? Number(formData.escalateToRoleId) : null,
          notifyAssignedUser: Boolean(formData.notifyAssignedUser),
          notifyManager: Boolean(formData.notifyManager),
          reassign: Boolean(formData.reassign),
          isActive: Boolean(formData.isActive),
        };

        await apiService.updateSLAEscalationLevel(selectedLevel.id, payload);
        showSuccess(`Level ${formData.level} escalation rule updated`);
      }

      setModalOpen(false);
      fetchLevels(selectedPolicyId);
    } catch (err: any) {
      console.error("Error saving escalation level:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Level
  const handleDeleteConfirm = async () => {
    if (!levelToDelete || !selectedPolicyId) return;
    setDeleting(true);
    try {
      await apiService.deleteSLAEscalationLevel(levelToDelete.id);
      showSuccess(`Escalation Level ${levelToDelete.level} deleted successfully`);
      setDeleteModalOpen(false);
      setLevelToDelete(null);
      fetchLevels(selectedPolicyId);
    } catch (err: any) {
      console.error("Error deleting escalation level:", err);
    } finally {
      setDeleting(false);
    }
  };

  // Helper names
  const getUserName = (userId?: number | string | null) => {
    if (!userId) return null;
    const found = users.find((u) => Number(u.id) === Number(userId));
    if (!found) return `User #${userId}`;
    const fullName = [found.firstName, found.lastName].filter(Boolean).join(" ");
    return fullName || found.name || found.userName || found.email || `User #${userId}`;
  };

  const getRoleName = (roleId?: number | null) => {
    if (!roleId) return null;
    const found = roles.find((r) => r.id === roleId);
    return found ? found.name || found.roleName : `Role #${roleId}`;
  };

  return (
    <div className="space-y-6">
      {/* Policy Selector Banner */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
            Target SLA Policy
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedPolicyId || ""}
              onChange={(e) => setSelectedPolicyId(Number(e.target.value) || null)}
              className="w-full sm:w-auto min-w-0 sm:min-w-[280px] px-3.5 py-2 text-sm font-medium border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} - {p.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => selectedPolicyId && fetchLevels(selectedPolicyId)}
              disabled={loadingLevels}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600"
              title="Refresh levels"
            >
              <RefreshCw className={`w-4 h-4 ${loadingLevels ? "animate-spin" : ""}`} />
            </button>

            {selectedPolicy && (
              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800 font-medium">
                  <Clock className="w-3 h-3" />
                  Response: {formatMinutesToReadable(selectedPolicy.responseTimeMinutes)}
                </span>
                <span className="inline-flex items-center gap-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800 font-medium">
                  <Clock className="w-3 h-3" />
                  Resolution: {formatMinutesToReadable(selectedPolicy.resolutionTimeMinutes)}
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <button
            onClick={handleOpenAdd}
            disabled={!selectedPolicyId}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow transition disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            Add Escalation Level
          </button>
        </div>
      </div>

      {/* Visual Escalation Hierarchy Pipeline */}
      {levels.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800 rounded-xl p-5 border border-blue-100 dark:border-gray-700 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Escalation Flow Progression
            </h4>
            <span className="text-xs text-blue-700 dark:text-blue-400 font-medium">
              {levels.length} {levels.length === 1 ? "Tier" : "Tiers"} Configured
            </span>
          </div>

          <div className="flex items-center gap-3 min-w-max py-2">
            {levels.map((lvl, index) => {
              const targetRole = getRoleName(lvl.escalateToRoleId);
              const targetUser = getUserName(lvl.escalateToUserId);

              return (
                <React.Fragment key={lvl.id}>
                  <div className="bg-white dark:bg-gray-700 rounded-xl p-3 border border-blue-200 dark:border-gray-600 shadow-sm w-60 shrink-0 hover:shadow-md transition">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                        Tier {lvl.level}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          lvl.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {lvl.isActive ? "Active" : "Disabled"}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1">
                      {lvl.triggerAfterBreach ? (
                        <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          On Target Breach
                        </span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {lvl.triggerBeforeMinutes}m Before Breach
                        </span>
                      )}
                    </p>

                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-300 space-y-1">
                      {targetUser && (
                        <div className="flex items-center gap-1 truncate" title={`User: ${targetUser}`}>
                          <User className="w-3 h-3 text-gray-400 shrink-0" />
                          <span className="truncate">{targetUser}</span>
                        </div>
                      )}
                      {targetRole && (
                        <div className="flex items-center gap-1 truncate" title={`Role: ${targetRole}`}>
                          <Users className="w-3 h-3 text-gray-400 shrink-0" />
                          <span className="truncate">{targetRole}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-600 flex items-center justify-between text-[11px] text-gray-500">
                      <div className="flex items-center gap-1">
                        {lvl.notifyAssignedUser && <Bell className="w-3 h-3 text-blue-500" title="Notifies Assignee" />}
                        {lvl.notifyManager && <UserCheck className="w-3 h-3 text-indigo-500" title="Notifies Manager" />}
                        {lvl.reassign && <RotateCcw className="w-3 h-3 text-orange-500" title="Auto Reassigns" />}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(lvl)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 p-0.5"
                          title="Edit"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            setLevelToDelete(lvl);
                            setDeleteModalOpen(true);
                          }}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 p-0.5"
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {index < levels.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-blue-400 dark:text-gray-500 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Escalation Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-base">
              Escalation Tiers
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Rules execute in order of tier level when threshold times or breaches are reached.
            </p>
          </div>
        </div>

        {loadingLevels ? (
          <div className="p-6">
            <TableSkeleton />
          </div>
        ) : levels.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <GitBranch className="w-8 h-8" />
            </div>
            <h4 className="text-base font-semibold text-gray-900 dark:text-white">
              No Escalation Rules for this Policy
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
              Configure tiered escalation levels to automatically alert managers or reassign tickets
              before or after an SLA breach occurs.
            </p>
            <button
              onClick={handleOpenAdd}
              disabled={!selectedPolicyId}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow"
            >
              <Plus className="w-4 h-4" />
              Add Tier 1 Escalation
            </button>
          </div>
        ) : (
          <>
            <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
              {levels.map((lvl) => {
                const targetUser = getUserName(lvl.escalateToUserId);
                const targetRole = getRoleName(lvl.escalateToRoleId);
                return (
                  <div key={lvl.id} className="p-4 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 font-bold shrink-0">
                          L{lvl.level}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-gray-900 dark:text-white truncate">
                            {lvl.triggerAfterBreach
                              ? "Immediately Upon Breach"
                              : `${lvl.triggerBeforeMinutes} mins before breach`}
                          </div>
                          <div className="text-[11px] text-gray-500 truncate">
                            {[targetUser, targetRole && `Role: ${targetRole}`].filter(Boolean).join(" • ") || "No target assigned"}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          lvl.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {lvl.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(lvl)}
                        className="p-1.5 text-blue-600 bg-blue-50 rounded-lg"
                        title="Edit Level"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setLevelToDelete(lvl);
                          setDeleteModalOpen(true);
                        }}
                        className="p-1.5 text-red-600 bg-red-50 rounded-lg"
                        title="Delete Level"
                      >
                        <Trash2 className="w-4 h-4" />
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
                  <th className="py-3.5 px-4 text-center">Tier</th>
                  <th className="py-3.5 px-4">Trigger Condition</th>
                  <th className="py-3.5 px-4">Escalate Destination</th>
                  <th className="py-3.5 px-4">Actions Triggered</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {levels.map((lvl) => {
                  const targetUser = getUserName(lvl.escalateToUserId);
                  const targetRole = getRoleName(lvl.escalateToRoleId);

                  return (
                    <tr
                      key={lvl.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors"
                    >
                      {/* Tier */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200 font-bold text-xs">
                          L{lvl.level}
                        </span>
                      </td>

                      {/* Trigger Condition */}
                      <td className="py-3.5 px-4">
                        {lvl.triggerAfterBreach ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                            Immediately Upon Breach
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            {lvl.triggerBeforeMinutes} mins before breach
                          </div>
                        )}
                      </td>

                      {/* Escalate Destination */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {targetUser && (
                            <div className="inline-flex items-center gap-1.5 text-xs text-gray-800 dark:text-gray-200 font-medium">
                              <User className="w-3.5 h-3.5 text-blue-500" />
                              <span>{targetUser}</span>
                            </div>
                          )}
                          {targetRole && (
                            <div className="inline-flex items-center gap-1.5 text-xs text-gray-800 dark:text-gray-200 font-medium ml-2">
                              <Users className="w-3.5 h-3.5 text-purple-500" />
                              <span>Role: {targetRole}</span>
                            </div>
                          )}
                          {!targetUser && !targetRole && (
                            <span className="text-xs text-gray-400 italic">No target user/role assigned</span>
                          )}
                        </div>
                      </td>

                      {/* Actions Triggered */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {lvl.notifyAssignedUser && (
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              Notify Assignee
                            </span>
                          )}
                          {lvl.notifyManager && (
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                              Notify Manager
                            </span>
                          )}
                          {lvl.reassign && (
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                              Auto-Reassign
                            </span>
                          )}
                          {!lvl.notifyAssignedUser && !lvl.notifyManager && !lvl.reassign && (
                            <span className="text-xs text-gray-400">None</span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            lvl.isActive
                              ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {lvl.isActive ? (
                            <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />
                          ) : (
                            <XCircle className="w-3 h-3 text-gray-500" />
                          )}
                          {lvl.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(lvl)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded-lg transition"
                            title="Edit Level"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setLevelToDelete(lvl);
                              setDeleteModalOpen(true);
                            }}
                            className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition"
                            title="Delete Level"
                          >
                            <Trash2 className="w-4 h-4" />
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
      </div>

      {/* Add / Edit Escalation Level Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 transform transition-all animate-in fade-in zoom-in-95 pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto mt-3 mb-1 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {modalType === "add"
                    ? "Add Escalation Rule"
                    : `Edit Escalation Level ${selectedLevel?.level}`}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              {/* Target Policy Info */}
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-xs">
                <span className="font-semibold text-blue-800 dark:text-blue-300 uppercase">
                  Policy:
                </span>{" "}
                <span className="font-medium text-blue-900 dark:text-blue-200">
                  {selectedPolicy?.code} - {selectedPolicy?.name}
                </span>
              </div>

              {/* Level Number */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Escalation Tier Level (1, 2, 3...) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
                  className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.level ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                  }`}
                />
                {errors.level && <p className="text-xs text-red-500 mt-1">{errors.level}</p>}
              </div>

              {/* Trigger Configuration */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Trigger Timing
                </span>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="triggerType"
                      checked={!formData.triggerAfterBreach}
                      onChange={() => setFormData({ ...formData, triggerAfterBreach: false })}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-gray-800 dark:text-gray-200">Trigger Before Breach</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="triggerType"
                      checked={formData.triggerAfterBreach}
                      onChange={() =>
                        setFormData({ ...formData, triggerAfterBreach: true, triggerBeforeMinutes: 0 })
                      }
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-gray-800 dark:text-gray-200">Trigger After Breach</span>
                  </label>
                </div>

                {!formData.triggerAfterBreach && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Minutes Before Target Expiry
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.triggerBeforeMinutes}
                      onChange={(e) =>
                        setFormData({ ...formData, triggerBeforeMinutes: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., 30"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Equivalent: {formatMinutesToReadable(formData.triggerBeforeMinutes)}
                    </p>
                  </div>
                )}
              </div>

              {/* Escalation Destination */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Escalate to User */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Escalate to Specific User
                  </label>
                  <select
                    value={formData.escalateToUserId}
                    onChange={(e) => setFormData({ ...formData, escalateToUserId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">None (Optional)</option>
                    {users.map((u) => {
                      const fullName = [u.firstName, u.lastName].filter(Boolean).join(" ");
                      const label = fullName && u.email ? `${fullName} (${u.email})` : fullName || u.name || u.userName || u.email || `User #${u.id}`;
                      return (
                        <option key={u.id} value={u.id}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Escalate to Role */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Escalate to Role
                  </label>
                  <select
                    value={formData.escalateToRoleId}
                    onChange={(e) => setFormData({ ...formData, escalateToRoleId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">None (Optional)</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name || r.roleName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Action Checkboxes */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700/40 rounded-xl space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Escalation Actions
                </span>

                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.notifyAssignedUser}
                      onChange={(e) =>
                        setFormData({ ...formData, notifyAssignedUser: e.target.checked })
                      }
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-gray-800 dark:text-gray-200">
                      Notify assigned technician / user
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.notifyManager}
                      onChange={(e) =>
                        setFormData({ ...formData, notifyManager: e.target.checked })
                      }
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-gray-800 dark:text-gray-200">
                      Notify department / branch manager
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.reassign}
                      onChange={(e) => setFormData({ ...formData, reassign: e.target.checked })}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-gray-800 dark:text-gray-200">
                      Auto-reassign job to target user / role
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer pt-2 border-t border-gray-200 dark:border-gray-600">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="rounded text-green-600 focus:ring-green-500 w-4 h-4"
                    />
                    <span className="text-gray-800 dark:text-gray-200 font-medium">
                      Rule Active
                    </span>
                  </label>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow transition disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {modalType === "add" ? "Save Escalation Rule" : "Update Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && levelToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-md w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mb-4 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-center text-gray-900 dark:text-white">
              Delete Escalation Tier
            </h3>
            <p className="text-sm text-center text-gray-500 dark:text-gray-400 mt-2">
              Are you sure you want to delete Escalation Level {levelToDelete.level} for policy{" "}
              <strong>{selectedPolicy?.code}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setLevelToDelete(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow transition disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Tier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SLAEscalationMaster;

