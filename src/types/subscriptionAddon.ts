export interface SubscriptionPlanModule {
  id: number;
  moduleType: number; // 1 to 12
  code: string;
  name: string;
  description?: string;
  durationDays: number;
  isFree: boolean;
  price: number;
  commissionPercentage?: number;
  allowedLimit: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSubscriptionPlanModuleDto {
  moduleType: number;
  code: string;
  name: string;
  description?: string;
  durationDays: number;
  isFree: boolean;
  price: number;
  commissionPercentage?: number;
  allowedLimit: number;
}

export interface UpdateSubscriptionPlanModuleDto {
  id: number;
  moduleType: number;
  name: string;
  description?: string;
  durationDays: number;
  isFree: boolean;
  price: number;
  commissionPercentage?: number;
  allowedLimit: number;
  isActive: boolean;
}

export interface SubscriptionPlanPhrase {
  id?: number;
  subscriptionPlanId: number;
  description: string;
  parentId?: number;
  displayOrder?: number;
  icon?: string;
  isHighlight?: boolean;
  children?: SubscriptionPlanPhrase[];
}

export interface SubscriptionModuleUsage {
  id: number;
  customerAddonSubscriptionId: number;
  quantity: number;
  notes?: string;
  createdAt?: string;
  createdBy?: string;
}

export interface ConsumeModuleUsageDto {
  customerAddonSubscriptionId: number;
  quantity: number;
  notes?: string;
}

export interface ModuleUsageSummary {
  customerAddonSubscriptionId: number;
  totalAllowedLimit?: number;
  allowedLimit?: number;
  totalConsumedQuantity?: number;
  consumedQuantity?: number;
  remainingQuantity?: number;
  percentageUsed?: number;
  isExceeded?: boolean;
  moduleName?: string;
  moduleCode?: string;
  expiresAt?: string;
}

export interface SettingModuleType {
  id: number;
  name: string;
  description?: string;
  defaultUnit?: string;
}

export const SYSTEM_MODULE_METADATA: Record<string, { description: string; defaultUnit: string }> = {
  core: { description: "Core enterprise platform operations and management", defaultUnit: "Licenses" },
  pms: { description: "Project Management System & workflow coordination", defaultUnit: "Projects" },
  hr: { description: "Human resource management, staff directory & profiles", defaultUnit: "Employees" },
  crm: { description: "Customer relationship management & lead conversion pipeline", defaultUnit: "Leads" },
  inventory: { description: "Inventory tracking, stock movements & catalog limits", defaultUnit: "Items" },
  asset: { description: "Enterprise equipment, tools & hardware asset tracking", defaultUnit: "Assets" },
  procurement: { description: "Purchase requisitions, vendor RFQs & order workflows", defaultUnit: "Orders" },
  helpdesk: { description: "Customer support ticketing & resolution tracking", defaultUnit: "Tickets" },
  payroll: { description: "Payroll calculation, salary structures & payslip dispatch", defaultUnit: "Payslips" },
  attendance: { description: "Employee attendance, shift punches & biometric logs", defaultUnit: "Logs" },
  visitormanagement: { description: "Front desk visitor tracking, badge printing & gate passes", defaultUnit: "Visitors" },
  documentmanagement: { description: "Secure cloud document vault, attachments & storage", defaultUnit: "GB" },
  sla: { description: "Service level agreement monitoring & breach alerts", defaultUnit: "Tracked Jobs" },
};

export const MODULE_TYPES: Record<number, { name: string; description: string; defaultUnit: string }> = {
  1: { name: "Core", description: "Core enterprise platform operations", defaultUnit: "Licenses" },
  2: { name: "PMS", description: "Project Management System & tracking", defaultUnit: "Projects" },
  3: { name: "HR", description: "Human resource and staff operations", defaultUnit: "Employees" },
  4: { name: "CRM", description: "Customer relationship & lead management", defaultUnit: "Leads" },
  5: { name: "Inventory", description: "Inventory, stock and warehouse operations", defaultUnit: "Items" },
  6: { name: "Asset", description: "Enterprise equipment & asset tracking", defaultUnit: "Assets" },
  7: { name: "Procurement", description: "Purchase requisitions & vendor orders", defaultUnit: "Orders" },
  8: { name: "HelpDesk", description: "Customer support ticketing & resolution", defaultUnit: "Tickets" },
  9: { name: "Payroll", description: "Salary structures & payslip processing", defaultUnit: "Payslips" },
  10: { name: "Attendance", description: "Attendance & biometric punch logs", defaultUnit: "Logs" },
  11: { name: "VisitorManagement", description: "Visitor check-ins & gate passes", defaultUnit: "Visitors" },
  12: { name: "DocumentManagement", description: "Secure cloud document storage", defaultUnit: "GB" },
  13: { name: "SLA", description: "Service level agreement tracking", defaultUnit: "Tracked Jobs" },
};

export function getModuleTypeInfo(
  moduleTypeId: number | string | undefined | null,
  dynamicList?: SettingModuleType[]
): { id: number; name: string; description: string; defaultUnit: string } {
  const numId = Number(moduleTypeId);
  const found = dynamicList?.find((m) => m.id === numId);

  const name = found?.name || MODULE_TYPES[numId]?.name || `Module #${numId || ""}`;
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const meta = SYSTEM_MODULE_METADATA[key] || {
    description: MODULE_TYPES[numId]?.description || "Operational resource module",
    defaultUnit: MODULE_TYPES[numId]?.defaultUnit || "Units",
  };

  return {
    id: numId,
    name,
    description: meta.description,
    defaultUnit: meta.defaultUnit,
  };
}

