import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  History,
  Info,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { apiService } from "../../services/api";
import { showInfo, showSuccess } from "../../services/toast";
import {
  computePreviewExpiryIso,
  deriveTenantSettingStatus,
  formatLocalTimestamp,
  formatUtcTimestamp,
  getTenantTypeLabel,
  isSubscriptionBypassType,
  TENANT_TYPE_OPTIONS,
  TenantSettingRecord,
  TenantType,
} from "../../types/tenantSettings";

interface TenantSettingsPanelProps {
  tenantId: number | string;
  tenantName?: string;
  onUpdated?: (active: TenantSettingRecord | null) => void;
}

const StatusBadge: React.FC<{ status: "no_setting" | "active" | "expired" }> = ({
  status,
}) => {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Active
      </span>
    );
  }
  if (status === "expired") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
        <XCircle className="w-3.5 h-3.5" />
        Expired
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
      <Info className="w-3.5 h-3.5" />
      No setting configured
    </span>
  );
};

const TenantSettingsPanel: React.FC<TenantSettingsPanelProps> = ({
  tenantId,
  tenantName,
  onUpdated,
}) => {
  const [activeSetting, setActiveSetting] = useState<TenantSettingRecord | null>(null);
  const [history, setHistory] = useState<TenantSettingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedType, setSelectedType] = useState<TenantType>(2);
  const [limitMode, setLimitMode] = useState<"days" | "unlimited">("days");
  const [usageDaysInput, setUsageDaysInput] = useState<string>("30");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [noChangeBanner, setNoChangeBanner] = useState<string | null>(null);

  const syncFormFromSetting = useCallback((setting: TenantSettingRecord | null) => {
    if (!setting) {
      setSelectedType(2);
      setLimitMode("days");
      setUsageDaysInput("30");
      return;
    }
    setSelectedType(setting.tenantType);
    if (setting.usageLimitDays === null || setting.usageLimitDays === undefined) {
      setLimitMode("unlimited");
      setUsageDaysInput("30");
    } else {
      setLimitMode("days");
      setUsageDaysInput(String(setting.usageLimitDays));
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiService.getTenantSettings(tenantId);
      const data = res?.data;
      const active = data?.active ?? null;
      const hist = Array.isArray(data?.history) ? data.history : [];
      setActiveSetting(active);
      setHistory(hist);
      syncFormFromSetting(active);
      onUpdated?.(active);
    } catch (err: any) {
      const msg =
        err?.code === "TENANT_SETTING_INTEGRITY_ERROR"
          ? "Integrity error: multiple active settings exist for this tenant. Contact support immediately."
          : err?.message || "Failed to load tenant settings.";
      setLoadError(msg);
    } finally {
      setLoading(false);
    }
  }, [tenantId, syncFormFromSetting, onUpdated]);

  useEffect(() => {
    setSaveError(null);
    setNoChangeBanner(null);
    fetchSettings();
  }, [fetchSettings]);

  const currentStatus = useMemo(
    () => deriveTenantSettingStatus(activeSetting),
    [activeSetting],
  );

  const parsedUsageLimitDays = useMemo((): number | null | "invalid" => {
    if (limitMode === "unlimited") return null;
    if (!/^\d+$/.test(usageDaysInput.trim())) return "invalid";
    const num = Number(usageDaysInput.trim());
    if (!Number.isInteger(num) || num < 1 || num > 365000) return "invalid";
    return num;
  }, [limitMode, usageDaysInput]);

  const previewExpiryIso = useMemo(() => {
    if (parsedUsageLimitDays === "invalid" || parsedUsageLimitDays === null) return null;
    return computePreviewExpiryIso(parsedUsageLimitDays);
  }, [parsedUsageLimitDays]);

  const warnings = useMemo(() => {
    const list: Array<{ key: string; tone: "amber" | "red"; text: string }> = [];

    if (
      activeSetting &&
      isSubscriptionBypassType(activeSetting.tenantType) &&
      selectedType === 2
    ) {
      list.push({
        key: "client-switch",
        tone: "amber",
        text: `Changing Tenant Type from ${getTenantTypeLabel(activeSetting.tenantType)} to Client will immediately re-enable subscription validation and subscription-based entry limits.`,
      });
    }

    if (
      activeSetting &&
      activeSetting.usageLimitDays !== null &&
      parsedUsageLimitDays !== "invalid" &&
      parsedUsageLimitDays !== null &&
      parsedUsageLimitDays < activeSetting.usageLimitDays
    ) {
      list.push({
        key: "shorten-window",
        tone: "amber",
        text: `Reducing usage duration (${activeSetting.usageLimitDays}d -> ${parsedUsageLimitDays}d) creates a new version anchored to the save timestamp in UTC and may shorten remaining access.`,
      });
    }

    if (currentStatus === "expired") {
      list.push({
        key: "currently-expired",
        tone: "red",
        text: "This tenant's current access window is Expired. Protected requests are currently blocked. Submit a changed Tenant Type or Usage Limit to issue a new active grant version.",
      });
    }

    return list;
  }, [activeSetting, selectedType, parsedUsageLimitDays, currentStatus]);

  const isExactSameEffectiveInput = useMemo(() => {
    if (!activeSetting || parsedUsageLimitDays === "invalid") return false;
    const activeDays =
      activeSetting.usageLimitDays === undefined ? null : activeSetting.usageLimitDays;
    return (
      activeSetting.tenantType === selectedType &&
      activeDays === parsedUsageLimitDays
    );
  }, [activeSetting, selectedType, parsedUsageLimitDays]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (parsedUsageLimitDays === "invalid") {
      setSaveError("Usage limit must be a whole number between 1 and 365,000 days.");
      return;
    }

    setSaving(true);
    setSaveError(null);
    setNoChangeBanner(null);

    try {
      const res = await apiService.updateTenantSettings(tenantId, {
        tenantType: selectedType,
        usageLimitDays: parsedUsageLimitDays,
      });

      const result = res?.data;
      if (result && result.changed === false) {
        const msg =
          result.message ||
          "No changes detected. Existing active tenant settings were retained.";
        setNoChangeBanner(msg);
        showInfo(msg);
      } else {
        const updatedSetting = result?.setting ?? null;
        if (updatedSetting) {
          setActiveSetting(updatedSetting);
          syncFormFromSetting(updatedSetting);
          onUpdated?.(updatedSetting);
        }
        showSuccess(
          result?.message || "Tenant settings updated and new version recorded.",
        );
        await fetchSettings();
      }
    } catch (err: any) {
      const msg =
        err?.message || "Failed to save tenant settings. No changes were applied.";
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 rounded-xl bg-gray-100 dark:bg-gray-700/60" />
        <div className="h-56 rounded-xl bg-gray-100 dark:bg-gray-700/60" />
        <div className="h-44 rounded-xl bg-gray-100 dark:bg-gray-700/60" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-800 dark:text-red-200">
              Unable to load Tenant Settings
            </h3>
            <p className="text-sm text-red-700 dark:text-red-300 mt-1">{loadError}</p>
            <button
              type="button"
              onClick={fetchSettings}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. Active Status Summary */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 p-3.5 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex flex-wrap items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Active Governance Configuration</span>
              {tenantName ? (
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                  ({tenantName})
                </span>
              ) : null}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Authoritative UTC state evaluated across protected tenant APIs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={currentStatus} />
            <button
              type="button"
              onClick={fetchSettings}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800"
              title="Refresh settings"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
            <span className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 font-medium">
              Tenant Type
            </span>
            <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
              {activeSetting
                ? `${getTenantTypeLabel(activeSetting.tenantType)} (${activeSetting.tenantType})`
                : "Not Configured"}
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              {activeSetting
                ? isSubscriptionBypassType(activeSetting.tenantType)
                  ? "Subscription checks bypassed"
                  : "Subscription checks enforced"
                : "Standard subscription flow"}
            </p>
          </div>

          <div className="rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
            <span className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 font-medium">
              Usage Duration
            </span>
            <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
              {activeSetting
                ? activeSetting.usageLimitDays !== null
                  ? `${activeSetting.usageLimitDays} Days`
                  : "No time limit"
                : "—"}
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              Anchored from active version CreatedAt
            </p>
          </div>

          <div className="rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
            <span className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 font-medium">
              Authoritative Expiry (UTC)
            </span>
            <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1 break-words">
              {activeSetting?.expiryDate
                ? formatUtcTimestamp(activeSetting.expiryDate)
                : activeSetting
                  ? "Unlimited"
                  : "—"}
            </p>
            {activeSetting?.expiryDate && (
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Local: {formatLocalTimestamp(activeSetting.expiryDate)}
              </p>
            )}
          </div>

          <div className="rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
            <span className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400 font-medium">
              Active Version Created
            </span>
            <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1 break-words">
              {activeSetting ? formatUtcTimestamp(activeSetting.createdAt) : "—"}
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              {activeSetting?.createdByName
                ? `By ${activeSetting.createdByName}`
                : activeSetting?.createdBy
                  ? `Admin ID #${activeSetting.createdBy}`
                  : "Historical fallback active"}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Update / Version Configuration Form */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 custom:bg-custom-surface p-3.5 sm:p-5 space-y-4 sm:space-y-5"
      >
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
            Update Tenant Classification &amp; Access Window
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Any effective change deactivates the previous version and records a new immutable active version.
          </p>
        </div>

        {/* Tenant Type Radio Cards */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-2">
            Tenant Type
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
            {TENANT_TYPE_OPTIONS.map((opt) => {
              const selected = selectedType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelectedType(opt.value);
                    setSaveError(null);
                    setNoChangeBanner(null);
                  }}
                  className={`text-left p-3 sm:p-3.5 rounded-xl border transition-all ${
                    selected
                      ? "border-blue-600 bg-blue-50/70 dark:bg-blue-900/25 dark:border-blue-500 ring-1 ring-blue-600"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {opt.label}
                    </span>
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                      {opt.value}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                    {opt.description}
                  </p>
                  <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-1.5 font-medium">
                    {opt.subscriptionPolicy}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Usage Limit Mode & Value */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-2">
              Access Time Limit
            </label>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
                <input
                  type="radio"
                  name={`limitMode-${tenantId}`}
                  checked={limitMode === "days"}
                  onChange={() => {
                    setLimitMode("days");
                    setSaveError(null);
                    setNoChangeBanner(null);
                  }}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>Fixed Duration (Days)</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
                <input
                  type="radio"
                  name={`limitMode-${tenantId}`}
                  checked={limitMode === "unlimited"}
                  onChange={() => {
                    setLimitMode("unlimited");
                    setSaveError(null);
                    setNoChangeBanner(null);
                  }}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span>No time limit</span>
              </label>
            </div>

            {limitMode === "days" ? (
              <div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={365000}
                    step={1}
                    value={usageDaysInput}
                    onChange={(e) => {
                      setUsageDaysInput(e.target.value);
                      setSaveError(null);
                      setNoChangeBanner(null);
                    }}
                    placeholder="e.g. 30"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0">
                    days (1–365,000)
                  </span>
                </div>
                {parsedUsageLimitDays === "invalid" && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    Enter a whole number between 1 and 365,000.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-600 dark:text-gray-300 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 p-2.5">
                Sends <code className="font-mono">usageLimitDays: null</code>. No time-based expiry cutoff will be enforced for this version.
              </p>
            )}
          </div>

          {/* Live Estimated Expiry Preview */}
          <div className="rounded-xl border border-blue-200 dark:border-blue-800/70 bg-blue-50/50 dark:bg-blue-900/15 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 dark:text-blue-200">
              <Clock className="w-4 h-4" />
              Estimated Expiry Preview
            </div>
            {limitMode === "unlimited" ? (
              <p className="text-sm font-medium text-gray-900 dark:text-white mt-1.5">
                No time limit (unlimited window)
              </p>
            ) : previewExpiryIso ? (
              <div className="mt-1.5 space-y-0.5">
                <p className="text-sm font-semibold text-gray-900 dark:text-white break-words">
                  {formatUtcTimestamp(previewExpiryIso)}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  Local: {formatLocalTimestamp(previewExpiryIso)}
                </p>
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                Enter valid days to preview expiry timestamp.
              </p>
            )}
            <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80 mt-2">
              Preview only — the server calculates the authoritative UTC expiry from save time (<code className="font-mono">CreatedAt + UsageLimitDays</code>).
            </p>
          </div>
        </div>

        {/* Warnings */}
        {warnings.length > 0 && (
          <div className="space-y-2">
            {warnings.map((w) => (
              <div
                key={w.key}
                className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
                  w.tone === "red"
                    ? "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200"
                    : "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-200"
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{w.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Inline No-Change & Error Feedback */}
        {noChangeBanner && (
          <div className="flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 dark:bg-sky-900/25 dark:border-sky-800 dark:text-sky-200 p-3 text-xs">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{noChangeBanner}</span>
          </div>
        )}

        {saveError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 text-red-800 dark:bg-red-900/25 dark:border-red-800 dark:text-red-200 p-3 text-xs">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {isExactSameEffectiveInput
              ? currentStatus === "expired"
                ? "Current values match the expired grant. Change Tenant Type or Duration to create a renewed version."
                : "Matches the active configuration. Saving now will retain the current version."
              : "Submitting will create a new active version and deactivate the prior version."}
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                syncFormFromSetting(activeSetting);
                setSaveError(null);
                setNoChangeBanner(null);
              }}
              disabled={saving}
              className="px-3.5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={saving || parsedUsageLimitDays === "invalid"}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving..." : "Update Tenant Settings"}
            </button>
          </div>
        </div>
      </form>

      {/* 3. Read-Only Setting Version History */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 custom:bg-custom-surface overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
              Setting Version History
            </h4>
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
              {history.length}
            </span>
          </div>
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            Newest first &bull; Read-only audit trail
          </span>
        </div>

        {history.length === 0 ? (
          <div className="p-6 text-center text-xs text-gray-500 dark:text-gray-400">
            No setting versions recorded yet for this tenant.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="sm:hidden divide-y divide-gray-200 dark:divide-gray-700">
              {history.map((item, idx) => {
                const rowStatus = deriveTenantSettingStatus(item);
                return (
                  <div
                    key={item.id ?? `m-${item.createdAt}-${idx}`}
                    className={`p-3.5 space-y-2 text-xs ${
                      item.isActive ? "bg-blue-50/40 dark:bg-blue-900/10" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {item.isActive ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            rowStatus === "expired"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                          }`}
                        >
                          {rowStatus === "expired" ? "Active (Expired)" : "Current Active"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          Historical
                        </span>
                      )}
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {getTenantTypeLabel(item.tenantType)} ({item.tenantType})
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 dark:text-gray-300">
                      <div>
                        <span className="text-gray-400 block">Duration</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {item.usageLimitDays !== null && item.usageLimitDays !== undefined
                            ? `${item.usageLimitDays} Days`
                            : "No time limit"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Expiry (UTC)</span>
                        <span className="font-medium text-gray-900 dark:text-white break-words">
                          {item.expiryDate ? formatUtcTimestamp(item.expiryDate) : "Unlimited"}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block">Created</span>
                        <span>{formatUtcTimestamp(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300">
                    <th className="px-4 py-2.5 font-semibold">State</th>
                    <th className="px-4 py-2.5 font-semibold">Tenant Type</th>
                    <th className="px-4 py-2.5 font-semibold">Duration</th>
                    <th className="px-4 py-2.5 font-semibold">Expiry Date (UTC)</th>
                    <th className="px-4 py-2.5 font-semibold">Created At / By</th>
                    <th className="px-4 py-2.5 font-semibold">Updated At / By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {history.map((item, idx) => {
                    const rowStatus = deriveTenantSettingStatus(item);
                    return (
                      <tr
                        key={item.id ?? `${item.createdAt}-${idx}`}
                        className={
                          item.isActive
                            ? "bg-blue-50/40 dark:bg-blue-900/10"
                            : "hover:bg-gray-50 dark:hover:bg-gray-800/60"
                        }
                      >
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {item.isActive ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                rowStatus === "expired"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                              }`}
                            >
                              {rowStatus === "expired" ? "Active (Expired)" : "Current Active"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                              Historical
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                          {getTenantTypeLabel(item.tenantType)} ({item.tenantType})
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-gray-700 dark:text-gray-300">
                          {item.usageLimitDays !== null && item.usageLimitDays !== undefined
                            ? `${item.usageLimitDays} Days`
                            : "No time limit"}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-gray-700 dark:text-gray-300">
                          {item.expiryDate ? formatUtcTimestamp(item.expiryDate) : "Unlimited"}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          <div>{formatUtcTimestamp(item.createdAt)}</div>
                          <div className="text-[11px] text-gray-400">
                            {item.createdByName
                              ? item.createdByName
                              : item.createdBy
                                ? `Admin #${item.createdBy}`
                                : "—"}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          <div>{item.updatedAt ? formatUtcTimestamp(item.updatedAt) : "—"}</div>
                          {item.updatedBy || item.updatedByName ? (
                            <div className="text-[11px] text-gray-400">
                              {item.updatedByName ? item.updatedByName : `Admin #${item.updatedBy}`}
                            </div>
                          ) : null}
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
    </div>
  );
};

export default TenantSettingsPanel;
