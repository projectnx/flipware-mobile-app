import { Briefcase, Building2, Clock, Users } from "lucide-react";

export const UserType = {
  SuperAdmin: 1,
  Vendor: 2,
  User: 3,
};

export const UserRoleEnum = {
  SuperAdmin: 1,
  VendorAdmin: 2,
  TeamLead: 3,
  Technician: 4,
};

export const UserStatus = {
  Active: 1,
  Inactive: 2,
  Suspended: 3,
};

export const VendorStatus = {
  Pending: 1,
  Active: 2,
  Suspended: 3,
  Rejected: 4,
};

export const JobStatus = {
  Pending: 1,
  Assigned: 2,
  InProgress: 3,
  Completed: 4,
  Cancelled: 5,
  OnHold: 6,
};

export const JobPriority = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export const TeamStatus = {
  Active: 1,
  Inactive: 2,
  OnBreak: 3,
};

export const LogCategory = {
  System: 1,
  Security: 2,
  UserManagement: 3,
  JobManagement: 4,
  TeamManagement: 5,
  VendorManagement: 6,
  Application: 7,
};

export const DocType = {
  CKDocument: 1,
  TCCDocument: 2,
  SCDocument: 3,
  CSDDocument: 4,
};

export const DirectoryType = {
  VendorDocument: 1,
  ProductsImg: 2,
  UsersImg: 3,
  POWImg: 4,
};

export const SkillLevel = {
  Basic: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};


export const getLocalDateTime =  (utcValue) => {
  if (!utcValue) return "";

  // Ensure we’re always working with a string
  const utcString = typeof utcValue === "string" ? utcValue : utcValue.toISOString();
  
  const date = new Date(utcString.endsWith("Z") ? utcString : utcString + "Z");

  // Format: YYYY-MM-DD HH:mm:ss (local time)
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

 export  const stats = [
      {
        name: "Total Jobs",
        value: "2,847",
        change: "+12%",
        changeType: "increase",
        icon: Briefcase,
      },
      {
        name: "Active Vendors",
        value: "142",
        change: "+5%",
        changeType: "increase",
        icon: Building2,
      },
      {
        name: "Pending Applications",
        value: "28",
        change: "-3%",
        changeType: "decrease",
        icon: Clock,
      },
      {
        name: "Active Users",
        value: "1,024",
        change: "+8%",
        changeType: "increase",
        icon: Users,
      },
    ];
  export  const recentJobsData = [
      { name: "Mon", completed: 45, pending: 12, inProgress: 8 },
      { name: "Tue", completed: 52, pending: 15, inProgress: 10 },
      { name: "Wed", completed: 38, pending: 8, inProgress: 6 },
      { name: "Thu", completed: 61, pending: 18, inProgress: 12 },
      { name: "Fri", completed: 55, pending: 14, inProgress: 9 },
      { name: "Sat", completed: 35, pending: 6, inProgress: 4 },
      { name: "Sun", completed: 28, pending: 4, inProgress: 3 },
    ];

 export   const categoryData = [
      { name: "Plumbing", value: 35, color: "#3B82F6" },
      { name: "Electrical", value: 28, color: "#10B981" },
      { name: "HVAC", value: 18, color: "#F59E0B" },
      { name: "General", value: 19, color: "#EF4444" },
    ];

 export   const recentApplications = [
      {
        id: 1,
        company: "ABC Plumbing Services",
        status: "pending",
        submittedDate: "2025-01-15",
        category: "Plumbing",
      },
      {
        id: 2,
        company: "ElectriTech Solutions",
        status: "approved",
        submittedDate: "2025-01-14",
        category: "Electrical",
      },
      {
        id: 3,
        company: "CoolAir HVAC",
        status: "under_review",
        submittedDate: "2025-01-13",
        category: "HVAC",
      },
      {
        id: 4,
        company: "FixIt General Maintenance",
        status: "pending",
        submittedDate: "2025-01-12",
        category: "General",
      },
    ];

export const getUserAddons = (currentUser: any): any[] => {
  let rawAddons =
    currentUser?.customerAddonSubscriptions ||
    currentUser?.customerAddons ||
    currentUser?.addons ||
    currentUser?.modules ||
    currentUser?.subscriptionPlanModules ||
    currentUser?.moduleTypes;

  if (!rawAddons) {
    try {
      const rawUser = localStorage.getItem("userData");
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        rawAddons =
          parsed?.customerAddonSubscriptions ||
          parsed?.customerAddons ||
          parsed?.addons ||
          parsed?.modules ||
          parsed?.subscriptionPlanModules ||
          parsed?.moduleTypes;

        if (!rawAddons && (parsed?.moduleType === 13 || parsed?.moduleType === "13")) {
          rawAddons = [{ moduleType: 13 }];
        }
      }
    } catch {
      // ignore
    }
  }

  if (!rawAddons && (currentUser?.moduleType === 13 || currentUser?.moduleType === "13")) {
    rawAddons = [{ moduleType: 13 }];
  }

  return Array.isArray(rawAddons)
    ? rawAddons
    : typeof rawAddons === "string"
      ? (() => {
        try {
          return JSON.parse(rawAddons);
        } catch {
          return [];
        }
      })()
      : [];
};

// Helper to check if a specific moduleType or add-on is active/enrolled in customerAddonSubscriptions
export const isModuleActive = (
  addons: any[] | undefined,
  targetTypeOrTypes?: number | number[] | string,
  itemName?: string,
): boolean => {
  if (!addons || !Array.isArray(addons) || addons.length === 0) return false;

  const targetTypes: number[] = Array.isArray(targetTypeOrTypes)
    ? targetTypeOrTypes.map(Number)
    : typeof targetTypeOrTypes === "number"
      ? [targetTypeOrTypes]
      : [];

  const targetStr =
    typeof targetTypeOrTypes === "string"
      ? targetTypeOrTypes.toLowerCase().trim()
      : (itemName || "").toLowerCase().trim();

  return addons.some((addon: any) => {
    if (!addon) return false;

    // Primitive number or string check (e.g. [13] or ["13"])
    if (typeof addon === "number" || typeof addon === "string") {
      const num = Number(addon);
      if (!isNaN(num) && targetTypes.includes(num)) return true;
    }

    // Extract moduleType from any known property
    const currentType = Number(
      addon.moduleType ??
      addon.subscriptionPlanModule?.moduleType ??
      addon.module?.moduleType ??
      addon.settingModuleTypeId ??
      addon.moduleId ??
      addon.moduleTypeId ??
      addon.subscriptionPlanModuleId ??
      addon.subscriptionPlanModule?.settingModuleTypeId
    );
    const addonName = (
      addon.moduleName ||
      addon.name ||
      addon.title ||
      addon.subscriptionPlanModule?.name ||
      ""
    ).toLowerCase();

    // Check if subscription is explicitly cancelled or terminated
    const subStatus = addon.subscriptionStatus;
    const st = addon.status;
    const isCancelled =
      subStatus === 3 ||
      subStatus === "3" ||
      st === 3 ||
      st === "3" ||
      subStatus === "Cancelled" ||
      subStatus === "cancelled" ||
      st === "Cancelled" ||
      st === "cancelled" ||
      st === "Terminated" ||
      st === "terminated" ||
      st === "Expired" ||
      st === "expired";

    if (isCancelled) return false;

    // SLA special match (moduleType 13 or name includes 'sla'):
    // Active or Paused, show SLA if enrolled in customer add-ons
    const isTargetSla = targetTypes.includes(13) || targetStr.includes("sla");
    const isAddonSla = currentType === 13 || addonName.includes("sla");
    if (isTargetSla && isAddonSla) {
      return true;
    }

    // PMS / Project special match (moduleType 2 or name includes 'pms' or 'project')
    const isTargetPms = targetTypes.includes(2) || targetStr.includes("pms") || targetStr.includes("project");
    const isAddonPms = currentType === 2 || addonName.includes("pms") || addonName.includes("project");
    if (isTargetPms && isAddonPms) {
      return true;
    }

    // Check by numeric moduleType
    if (!isNaN(currentType) && targetTypes.length > 0 && targetTypes.includes(currentType)) {
      return true;
    }

    // Active (1) or Paused (2) subscriptions are available to access features
    const isAvailable =
      addon.subscriptionStatus === 1 ||
      addon.subscriptionStatus === "1" ||
      addon.subscriptionStatus === 2 ||
      addon.subscriptionStatus === "2" ||
      addon.subscriptionStatus === "Active" ||
      addon.subscriptionStatus === "active" ||
      addon.subscriptionStatus === "Paused" ||
      addon.subscriptionStatus === "paused" ||
      addon.status === 1 ||
      addon.status === "1" ||
      addon.status === 2 ||
      addon.status === "2" ||
      addon.status === "Active" ||
      addon.status === "active" ||
      addon.status === "Paused" ||
      addon.status === "paused" ||
      addon.isActive === true ||
      addon.isActive === 1 ||
      addon.isActive === "true" ||
      addon.isActive === "1" ||
      addon.isPaused === true ||
      addon.isPaused === 1 ||
      (addon.subscriptionStatus === undefined && addon.status === undefined && addon.isActive === undefined);

    if (!isAvailable) return false;

    // String name match fallback ONLY if no numeric targetTypes were requested
    if (targetTypes.length === 0 && targetStr && addonName.includes(targetStr)) {
      return true;
    }

    return false;
  });
};
