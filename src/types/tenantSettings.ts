export type TenantType = 1 | 2 | 3;
export type PilotTenantType = 1 | 3;

export const PILOT_TENANT_TYPE_OPTIONS: Array<{
  value: PilotTenantType;
  label: string;
  description: string;
}> = [
  {
    value: 1,
    label: "Owner",
    description: "Internal / platform-owned tenant workspace.",
  },
  {
    value: 3,
    label: "Partner",
    description: "Strategic partner / reseller tenant workspace.",
  },
];

export interface CreatePilotTenantPayload {
  orgName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tenantType: PilotTenantType;
  usageLimitDays: number;
}

export const TENANT_TYPE_OPTIONS: Array<{
  value: TenantType;
  label: string;
  description: string;
  subscriptionPolicy: string;
}> = [
  {
    value: 1,
    label: "Owner",
    description: "Internal / platform-owned tenant workspace.",
    subscriptionPolicy: "Subscription bypassed; time limit enforced if configured.",
  },
  {
    value: 2,
    label: "Client",
    description: "Standard subscribing customer organization.",
    subscriptionPolicy: "Existing subscription & limits enforced; time limit checked first.",
  },
  {
    value: 3,
    label: "Partner",
    description: "Strategic partner / reseller tenant workspace.",
    subscriptionPolicy: "Subscription bypassed; time limit enforced if configured.",
  },
];

export interface TenantSettingRecord {
  id?: number;
  tenantId: number | string;
  tenantType: TenantType;
  usageLimitDays: number | null;
  expiryDate: string | null;
  isActive: boolean;
  isDelete?: boolean;
  createdAt: string;
  createdBy?: number | string | null;
  createdByName?: string | null;
  updatedAt?: string | null;
  updatedBy?: number | string | null;
  updatedByName?: string | null;
}

export interface TenantSettingsReadData {
  active: TenantSettingRecord | null;
  history: TenantSettingRecord[];
}

export interface UpdateTenantSettingPayload {
  tenantType: TenantType;
  usageLimitDays: number | null;
}

export interface UpdateTenantSettingResult {
  changed: boolean;
  message: string;
  setting?: TenantSettingRecord | null;
}

export interface TenantListItem {
  id: number | string;
  orgName?: string | null;
  code?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  companyName?: string | null;
  email?: string | null;
  contactEmail?: string | null;
  phone?: string | null;
  contactPhone?: string | null;
  address?: string | null;
  subscriptionPlanId?: number | string | null;
  accountProvider?: number | null;
  accountProviderName?: string | null;
  status?: number | string | null;
  isActive?: boolean | null;
  createdAt?: string | null;
  tenantType?: TenantType | null;
  usageLimitDays?: number | null;
  expiryDate?: string | null;
  subscriptionPlanName?: string | null;
}

export type DerivedTenantSettingStatus = "no_setting" | "active" | "expired";

export function getTenantTypeLabel(type?: number | null): string {
  if (type === 1) return "Owner";
  if (type === 2) return "Client";
  if (type === 3) return "Partner";
  return "Unconfigured";
}

export function normalizeTenantType(type?: number | string | null): TenantType | null {
  if (type === null || type === undefined || type === "") return null;
  if (typeof type === "number") {
    return type === 1 || type === 2 || type === 3 ? type : null;
  }
  const normalized = String(type).trim().toLowerCase();
  if (normalized === "1" || normalized === "owner") return 1;
  if (normalized === "2" || normalized === "client") return 2;
  if (normalized === "3" || normalized === "partner") return 3;
  return null;
}

export function isSubscriptionBypassType(type?: number | string | null): boolean {
  const normalized = normalizeTenantType(type);
  return normalized === 1 || normalized === 3;
}

export function deriveTenantSettingStatus(
  setting: TenantSettingRecord | null | undefined,
  nowMs: number = Date.now(),
): DerivedTenantSettingStatus {
  if (!setting) return "no_setting";
  if (setting.expiryDate) {
    const expMs = Date.parse(setting.expiryDate);
    if (!Number.isNaN(expMs) && nowMs >= expMs) {
      return "expired";
    }
  }
  return "active";
}

export function computePreviewExpiryIso(usageLimitDays: number | null): string | null {
  if (usageLimitDays === null || !Number.isFinite(usageLimitDays) || usageLimitDays < 1) {
    return null;
  }
  const d = new Date(Date.now() + usageLimitDays * 86400000);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return d.toISOString();
  } catch {
    return null;
  }
}

export function formatUtcTimestamp(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().replace("T", " ").replace(/\.\d{3}Z$/, " UTC");
}

export function formatLocalTimestamp(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

export function getExpiryWarningDaysRemaining(
  expiryDate?: string | null,
  thresholdDays: number = 7,
  nowMs: number = Date.now(),
): number | null {
  if (!expiryDate || typeof expiryDate !== "string") return null;
  const trimmed = expiryDate.trim();
  if (!trimmed) return null;

  // Treat ISO timestamps without an explicit timezone suffix as UTC (ASP.NET convention)
  const normalizedIso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(trimmed)
    ? `${trimmed}Z`
    : trimmed;

  const expiryMs = Date.parse(normalizedIso);
  if (Number.isNaN(expiryMs)) return null;

  const msRemaining = expiryMs - nowMs;
  if (msRemaining <= 0) return null;

  const daysRemaining = Math.ceil(msRemaining / 86400000);
  return daysRemaining >= 1 && daysRemaining <= thresholdDays ? daysRemaining : null;
}
