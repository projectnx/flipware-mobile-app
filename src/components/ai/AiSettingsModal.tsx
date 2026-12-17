import React, { useState, useEffect } from "react";
import { X, Sliders, Zap, Activity, Save, Loader2, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { apiService } from "../../services/api";
import { showSuccess, showError } from "../../services/toast";
import type { AiTenantSettings, AiUsage } from "../../types/aiChat";

interface AiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId?: number | string | null;
}

export const AiSettingsModal: React.FC<AiSettingsModalProps> = ({
  isOpen,
  onClose,
  tenantId,
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshingUsage, setRefreshingUsage] = useState(false);

  const [settings, setSettings] = useState<AiTenantSettings>({
    isEnabled: true,
    monthlyRequestLimit: 100000,
    maxRequestsPerMinute: 60,
  });

  const [usage, setUsage] = useState<AiUsage | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, tenantId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settingsRes, usageRes] = await Promise.allSettled([
        apiService.getAiTenantSettings(tenantId),
        apiService.getAiUsage(tenantId),
      ]);

      if (settingsRes.status === "fulfilled" && settingsRes.value) {
        const val = settingsRes.value;
        const data = val.data || val;
        if (data && typeof data === "object") {
          setSettings({
            isEnabled: data.isEnabled ?? true,
            monthlyRequestLimit: data.monthlyRequestLimit ?? 100000,
            maxRequestsPerMinute: data.maxRequestsPerMinute ?? 60,
            allowedModels: data.allowedModels,
            retentionDays: data.retentionDays,
          });
        }
      }

      if (usageRes.status === "fulfilled" && usageRes.value) {
        const val = usageRes.value;
        const data = val.data || val;
        if (data && typeof data === "object") {
          setUsage(data);
        }
      }
    } catch (err: any) {
      console.warn("Error loading AI settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshUsage = async () => {
    setRefreshingUsage(true);
    try {
      const res = await apiService.getAiUsage(tenantId);
      const data = res?.data || res;
      if (data && typeof data === "object") {
        setUsage(data);
        showSuccess("Usage stats updated");
      }
    } catch (err) {
      showError("Failed to refresh usage");
    } finally {
      setRefreshingUsage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiService.updateAiTenantSettings(tenantId, {
        isEnabled: settings.isEnabled,
        monthlyRequestLimit: Number(settings.monthlyRequestLimit),
        maxRequestsPerMinute: Number(settings.maxRequestsPerMinute),
      });
      showSuccess("AI Tenant settings saved successfully");
      onClose();
    } catch (err: any) {
      showError(err?.message || "Failed to save AI tenant settings");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const totalReqs = usage?.totalRequests ?? 0;
  const limitReqs = usage?.monthlyRequestLimit || settings.monthlyRequestLimit || 1;
  const usagePercent = Math.min(Math.round((totalReqs / limitReqs) * 100), 100);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto mt-3 mb-1 h-1.5 w-12 shrink-0 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                AI Assistant Settings & Quota
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Configure generative model access, rate limits & view monthly usage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-gray-500 dark:text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-sm">Loading AI settings & quota...</p>
            </div>
          ) : (
            <form id="ai-settings-form" onSubmit={handleSave} className="space-y-6">
              {/* Enabled toggle card */}
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/40 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      Enable AI Assistant
                    </span>
                    {settings.isEnabled ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-600">
                        Paused
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Allow users in this organization to query the RAG assistant
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.isEnabled}
                    onChange={(e) => setSettings({ ...settings, isEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Usage Meter Card */}
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                      Monthly Usage Quota
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshUsage}
                    disabled={refreshingUsage}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    <RefreshCw className={`w-3 h-3 ${refreshingUsage ? "animate-spin" : ""}`} />
                    Refresh
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      {totalReqs.toLocaleString()} of {limitReqs.toLocaleString()} requests used
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {usagePercent}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        usagePercent > 85 ? "bg-rose-500" : usagePercent > 60 ? "bg-amber-500" : "bg-blue-600"
                      }`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Total Tokens</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {(usage?.totalTokens ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Remaining Reqs</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {(usage?.remainingRequests ?? (limitReqs - totalReqs)).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Status</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Operational
                    </span>
                  </div>
                </div>
              </div>

              {/* Rate Limits */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Rate & Quota Limits
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Monthly Request Limit
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={10000000}
                      value={settings.monthlyRequestLimit}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          monthlyRequestLimit: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Max queries allowed per calendar month</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Max Requests Per Minute
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={settings.maxRequestsPerMinute}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          maxRequestsPerMinute: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">Throttling safeguard to prevent spam</p>
                  </div>
                </div>
              </div>

              {/* Notice */}
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  Adjusting these limits takes effect immediately across all users within this tenant.
                  Exceeding limits returns HTTP 429 quota errors.
                </span>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/90 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 sm:h-auto px-4 py-2 text-xs font-semibold rounded-xl sm:rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="ai-settings-form"
            disabled={saving || loading}
            className="h-11 sm:h-auto px-4 py-2 text-xs font-semibold rounded-xl sm:rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" /> Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
