import { getUserAddons, isModuleActive } from "./utils";

export type NotificationEntityCategory =
  | "quotation"
  | "invoice"
  | "day-planner"
  | "schedule"
  | "support"
  | "sla"
  | "ai-billing"
  | "subscription"
  | "tenant"
  | "bulk-import"
  | "asset"
  | "product"
  | "project"
  | "vendor"
  | "customer"
  | "client"
  | "branch"
  | "team"
  | "user"
  | "settings"
  | "job"
  | "dashboard";

export interface NotificationTarget {
  path: string;
  category: NotificationEntityCategory;
  state: Record<string, any>;
}

const ROLE_PREFIX: Record<string, string> = {
  SuperAdmin: "/admin",
  TenantAdmin: "/admin",
  VendorAdmin: "/vendor",
  BranchAdmin: "/branch-Admin",
  BranchManager: "/branch-Manager",
  FieldTechnician: "/technician",
  Customer: "/customer",
  Client: "/client",
  CallCenterSupport: "/call-center-support",
  Supervisor: "/supervisor",
  Auditor: "/auditor",
  ProjectManager: "/project-manager",
  TeamLead: "/team-lead",
};

/**
 * Exact mounted route table per role + notification entity category.
 * Only lists verified routes that exist in each role dashboard's <Routes>.
 */
const ROLE_CATEGORY_ROUTES: Record<
  string,
  Partial<Record<NotificationEntityCategory, string>> & { default: string }
> = {
  SuperAdmin: {
    job: "/admin/jobs",
    quotation: "/admin/quotation",
    invoice: "/admin/invoices",
    schedule: "/admin/schedule",
    "day-planner": "/admin/day-planner",
    support: "/admin/support",
    sla: "/admin/sla",
    "ai-billing": "/admin/ai-billing",
    subscription: "/admin/subscription",
    tenant: "/admin/tenants",
    "bulk-import": "/admin/bulk-import",
    asset: "/admin/asset-tracking",
    product: "/admin/products",
    project: "/admin/projects",
    vendor: "/admin/vendors",
    customer: "/admin/customers",
    client: "/admin/client",
    branch: "/admin/branches",
    team: "/admin/teams",
    user: "/admin/users",
    settings: "/admin/settings",
    dashboard: "/admin",
    default: "/admin/jobs",
  },
  TenantAdmin: {
    job: "/admin/jobs",
    quotation: "/admin/quotation",
    invoice: "/admin/invoices",
    schedule: "/admin/schedule",
    "day-planner": "/admin/day-planner",
    support: "/admin/support",
    sla: "/admin/sla",
    "ai-billing": "/admin/ai-billing",
    subscription: "/admin/subscription",
    tenant: "/admin/subscription",
    "bulk-import": "/admin/bulk-import",
    asset: "/admin/asset-tracking",
    product: "/admin/products",
    project: "/admin/projects",
    vendor: "/admin/vendors",
    customer: "/admin/customers",
    client: "/admin/client",
    branch: "/admin/branches",
    team: "/admin/teams",
    user: "/admin/users",
    settings: "/admin/settings",
    dashboard: "/admin",
    default: "/admin/jobs",
  },
  VendorAdmin: {
    job: "/vendor/jobs",
    quotation: "/vendor/client",
    invoice: "/vendor/invoices",
    schedule: "/vendor/schedule",
    "day-planner": "/vendor/day-planner",
    support: "/vendor/support",
    asset: "/vendor/asset-tracking",
    product: "/vendor/product",
    client: "/vendor/client",
    team: "/vendor/teams",
    user: "/vendor/users",
    settings: "/vendor/settings",
    dashboard: "/vendor",
    default: "/vendor/jobs",
  },
  BranchAdmin: {
    job: "/branch-Admin/jobs",
    product: "/branch-Admin/product",
    branch: "/branch-Admin/branches",
    settings: "/branch-Admin/settings",
    dashboard: "/branch-Admin",
    default: "/branch-Admin/jobs",
  },
  BranchManager: {
    job: "/branch-Manager/jobs",
    product: "/branch-Manager/product",
    branch: "/branch-Manager/branches",
    settings: "/branch-Manager/settings",
    dashboard: "/branch-Manager",
    default: "/branch-Manager/jobs",
  },
  FieldTechnician: {
    job: "/technician/jobs",
    schedule: "/technician",
    "day-planner": "/technician",
    product: "/technician/products",
    asset: "/technician/device",
    settings: "/technician/settings",
    dashboard: "/technician",
    default: "/technician/jobs",
  },
  Customer: {
    job: "/customer/jobs",
    quotation: "/customer/jobs",
    product: "/customer/product",
    invoice: "/customer/invoices",
    settings: "/customer/settings",
    dashboard: "/customer",
    default: "/customer/jobs",
  },
  Client: {
    job: "/client/jobs",
    quotation: "/client/jobs",
    client: "/client/jobs",
    invoice: "/client/invoices",
    settings: "/client/settings",
    dashboard: "/client/jobs",
    default: "/client/jobs",
  },
  CallCenterSupport: {
    quotation: "/call-center-support/quotation",
    client: "/call-center-support/client",
    job: "/call-center-support/client",
    settings: "/call-center-support/settings",
    dashboard: "/call-center-support/client",
    default: "/call-center-support/client",
  },
  Supervisor: {
    job: "/supervisor/jobs",
    schedule: "/supervisor/schedule",
    settings: "/supervisor/settings",
    dashboard: "/supervisor/jobs",
    default: "/supervisor/jobs",
  },
  Auditor: {
    job: "/auditor/jobs",
    settings: "/auditor/settings",
    dashboard: "/auditor/jobs",
    default: "/auditor/jobs",
  },
  ProjectManager: {
    project: "/project-manager/projects",
    settings: "/project-manager/settings",
    dashboard: "/project-manager/projects",
    default: "/project-manager/projects",
  },
  TeamLead: {
    asset: "/team-lead/device",
    settings: "/team-lead/settings",
    dashboard: "/team-lead",
    default: "/team-lead",
  },
};

function detectCategoryFromTypeAndIds(note: any): NotificationEntityCategory | null {
  if (!note || typeof note !== "object") return null;

  const rawType = [
    note.entityType,
    note.referenceType,
    note.notificationType,
    note.module,
    note.moduleName,
    note.category,
    note.type,
    note.actionType,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (rawType) {
    if (/(quotation|quote|boq|estimate)/.test(rawType)) return "quotation";
    if (/(invoice|payment|billing|receipt)/.test(rawType)) return "invoice";
    if (/(day[-_\s]?planner|route|dispatch)/.test(rawType)) return "day-planner";
    if (/(schedule|calendar)/.test(rawType)) return "schedule";
    if (/(support|ticket|complaint)/.test(rawType)) return "support";
    if (/\bsla\b|breach|escalation/.test(rawType)) return "sla";
    if (/(ai[-_\s]?billing|credit|wallet)/.test(rawType)) return "ai-billing";
    if (/(subscription|plan|renewal|trial)/.test(rawType)) return "subscription";
    if (/tenant/.test(rawType)) return "tenant";
    if (/bulk[-_\s]?import/.test(rawType)) return "bulk-import";
    if (/(asset|device|equipment)/.test(rawType)) return "asset";
    if (/(product|inventory|stock|order|cart)/.test(rawType)) return "product";
    if (/(project|phase|milestone)/.test(rawType)) return "project";
    if (/(vendor|supplier|contractor)/.test(rawType)) return "vendor";
    if (/customer/.test(rawType)) return "customer";
    if (/(client|service[-_\s]?request)/.test(rawType)) return "client";
    if (/branch/.test(rawType)) return "branch";
    if (/team/.test(rawType)) return "team";
    if (/(user|staff|employee|technician)/.test(rawType)) return "user";
    if (/(setting|profile|password|security)/.test(rawType)) return "settings";
    if (/(job|task|work[-_\s]?order|assignment|completion)/.test(rawType)) return "job";
  }

  // Specific entity ID hints if backend sends them directly
  if (note.quotationId) return "quotation";
  if (note.invoiceId) return "invoice";
  if (note.ticketId || note.supportId) return "support";
  if (note.scheduleId) return "schedule";
  if (note.assetId || note.deviceId) return "asset";
  if (note.productId || note.orderId) return "product";
  if (note.projectId || note.phaseId) return "project";
  if (note.slaId) return "sla";
  if (note.jobId) return "job";
  if (note.vendorId && !note.jobId) return "vendor";
  if (note.customerId && !note.jobId) return "customer";
  if (note.clientId && !note.jobId) return "client";

  return null;
}

function detectCategoryFromText(note: any): NotificationEntityCategory | null {
  if (!note || typeof note !== "object") return null;

  const text = `${note.title ?? ""} ${note.message ?? ""} ${note.description ?? ""}`
    .toLowerCase()
    .trim();
  if (!text) return null;

  if (/\b(quotation|quote|boq|estimate)\b/.test(text)) return "quotation";
  if (/\b(invoice|invoices|payment|paid|billing|receipt|overdue)\b/.test(text)) return "invoice";
  if (/\b(day\s*planner|route\s*plan|dispatched|dispatch)\b/.test(text)) return "day-planner";
  if (/\b(schedule|scheduled|rescheduled|calendar)\b/.test(text)) return "schedule";
  if (/\b(support|ticket|complaint|helpdesk)\b/.test(text)) return "support";
  if (/\b(sla|breach|escalation)\b/.test(text)) return "sla";
  if (/\b(ai\s*credit|ai\s*plan|ai\s*billing|wallet)\b/.test(text)) return "ai-billing";
  if (/\b(subscription|plan\s*expir|trial|renewal|upgrade)\b/.test(text)) return "subscription";
  if (/\b(bulk\s*import|import\s*batch|csv\s*import)\b/.test(text)) return "bulk-import";
  if (/\b(asset|device|equipment|tracker|serial)\b/.test(text)) return "asset";
  if (/\b(product|inventory|stock|cart|order\s*placed|purchase\s*order)\b/.test(text)) return "product";
  if (/\b(project|phase|milestone)\b/.test(text)) return "project";
  if (/\b(job|jobs|work\s*order|task|completion\s*report|checklist|check-?in|check-?out)\b/.test(text)) {
    return "job";
  }
  if (/\b(vendor|supplier|contractor)\b/.test(text)) return "vendor";
  if (/\b(customer|customers)\b/.test(text)) return "customer";
  if (/\b(client|clients|service\s*request)\b/.test(text)) return "client";
  if (/\b(tenant|tenants)\b/.test(text)) return "tenant";
  if (/\b(branch|branches)\b/.test(text)) return "branch";
  if (/\b(team|teams)\b/.test(text)) return "team";
  if (/\b(staff|user|technician|member)\b/.test(text)) return "user";
  if (/\b(password|profile|security|account|setting|settings)\b/.test(text)) return "settings";

  // Broad fallback if text mentions assignment/status update without saying "job"
  if (/\b(assigned|completed|in\s*progress|inprogress|started|rejected|accepted)\b/.test(text)) {
    return "job";
  }

  return null;
}

function getExplicitRouteForRole(note: any, roleName: string): string | null {
  const rawRoute =
    note?.route || note?.url || note?.redirectUrl || note?.link || note?.targetUrl;
  if (typeof rawRoute !== "string" || !rawRoute.trim()) return null;

  let pathname = rawRoute.trim();
  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname;
    } catch {
      return null;
    }
  }
  if (!pathname.startsWith("/")) return null;

  const expectedPrefix = ROLE_PREFIX[roleName];
  if (!expectedPrefix) return null;
  if (pathname === expectedPrefix || pathname.startsWith(`${expectedPrefix}/`)) {
    return pathname;
  }
  return null;
}

/**
 * Resolves a notification item to the user role's corresponding page path and navigation state.
 */
export function resolveNotificationTarget(
  note: any,
  roleName: string,
  user?: any,
): NotificationTarget {
  const roleMap = ROLE_CATEGORY_ROUTES[roleName] ?? ROLE_CATEGORY_ROUTES.VendorAdmin;
  const detectedCategory =
    detectCategoryFromTypeAndIds(note) ?? detectCategoryFromText(note) ?? "job";

  const explicitRoute = getExplicitRouteForRole(note, roleName);
  let resolvedPath = explicitRoute ?? roleMap[detectedCategory] ?? roleMap.default;

  // Respect addon gating on admin/PM routes so users aren't bounced to home
  if (roleName === "SuperAdmin" || roleName === "TenantAdmin") {
    const addons = getUserAddons(user);
    if (resolvedPath === "/admin/projects" && !isModuleActive(addons, 2)) {
      resolvedPath = "/admin/jobs";
    }
    if (resolvedPath === "/admin/sla" && !isModuleActive(addons, 13)) {
      resolvedPath = "/admin/jobs";
    }
    if (roleName === "TenantAdmin" && resolvedPath === "/admin/tenants") {
      resolvedPath = "/admin/subscription";
    }
  }

  const refId =
    note?.jobId ??
    note?.referenceId ??
    note?.entityId ??
    note?.quotationId ??
    note?.invoiceId ??
    note?.ticketId ??
    note?.id;

  const state: Record<string, any> = {
    notificationId: note?.id,
    referenceId: refId,
    entityType: detectedCategory,
    openDetail: Boolean(refId),
  };

  if (detectedCategory === "job" || note?.jobId) {
    state.jobId = note?.jobId ?? note?.referenceId ?? note?.entityId;
  }

  return {
    path: resolvedPath,
    category: detectedCategory,
    state,
  };
}
