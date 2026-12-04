export interface SLAPolicy {
  id: number;
  code: string;
  name: string;
  description?: string;
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  priority?: number;
  priorityName?: string;
  isBusinessHoursOnly: boolean;
  isActive: boolean;
  slaBusinessCalendarId?: number | null;
  slaBusinessCalendarName?: string;
  escalationLevelsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSLAPolicyDto {
  code: string;
  name: string;
  description?: string;
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  priority?: number;
  isBusinessHoursOnly: boolean;
  slaBusinessCalendarId?: number | null;
}

export interface UpdateSLAPolicyDto {
  id: number;
  name: string;
  description?: string;
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  priority?: number;
  isBusinessHoursOnly: boolean;
  isActive: boolean;
  slaBusinessCalendarId?: number | null;
}

export interface SLAEscalationLevel {
  id: number;
  slaPolicyId: number;
  slaPolicyName?: string;
  level: number;
  triggerBeforeMinutes: number;
  triggerAfterBreach: boolean;
  escalateToUserId?: number | null;
  escalateToUserName?: string;
  escalateToRoleId?: number | null;
  escalateToRoleName?: string;
  notifyAssignedUser: boolean;
  notifyManager: boolean;
  reassign: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateSLAEscalationLevelDto {
  slaPolicyId: number;
  level: number;
  triggerBeforeMinutes: number;
  triggerAfterBreach: boolean;
  escalateToUserId?: number | null;
  escalateToRoleId?: number | null;
  notifyAssignedUser: boolean;
  notifyManager: boolean;
  reassign: boolean;
  isActive: boolean;
}

export interface UpdateSLAEscalationLevelDto {
  id: number;
  level: number;
  triggerBeforeMinutes: number;
  triggerAfterBreach: boolean;
  escalateToUserId?: number | null;
  escalateToRoleId?: number | null;
  notifyAssignedUser: boolean;
  notifyManager: boolean;
  reassign: boolean;
  isActive: boolean;
}

export interface SLABusinessCalendar {
  id: number;
  name: string;
  description?: string;
  timeZone?: string;
  workStartTime?: string;
  workEndTime?: string;
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
  timeZoneId: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateSLABusinessCalendarDto {
  name: string;
  workStartTime: string;
  workEndTime: string;
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
  timeZoneId: string;
  isDefault: boolean;
}

export interface UpdateSLABusinessCalendarDto {
  id: number;
  name: string;
  workStartTime: string;
  workEndTime: string;
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
  timeZoneId: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface SLABusinessHoliday {
  id: number;
  slaBusinessCalendarId: number;
  slaBusinessCalendarName?: string;
  name: string;
  holidayDate: string;
  isFullDay: boolean;
  startTime?: string | null;
  endTime?: string | null;
  isActive: boolean;
}

export interface CreateSLABusinessHolidayDto {
  slaBusinessCalendarId: number;
  name: string;
  holidayDate: string;
  isFullDay: boolean;
  startTime?: string | null;
  endTime?: string | null;
}

export interface UpdateSLABusinessHolidayDto {
  id?: number;
  name: string;
  holidayDate: string;
  isFullDay: boolean;
  startTime?: string | null;
  endTime?: string | null;
  isActive?: boolean;
}

export interface SLAInstance {
  id: number;
  slaPolicyId: number;
  slaPolicyName?: string;
  slaPolicyCode?: string;
  entityType: string;
  entityId: number;
  entityTitle?: string;
  status: number; // 1: InProgress, 2: Paused, 3: Completed, 4: Breached, 5: Resolved, etc.
  statusName?: string;
  startedAt: string;
  responseDueAt?: string;
  responseCompletedAt?: string;
  responseBreached: boolean;
  resolutionDueAt?: string;
  resolutionCompletedAt?: string;
  resolutionBreached: boolean;
  totalPausedMinutes?: number;
  assignedUserId?: number | null;
  assignedUserName?: string;
}

export interface SLAPauseRecord {
  id: number;
  slaInstanceId: number;
  pausedAt: string;
  resumedAt?: string | null;
  reason?: string;
  durationMinutes?: number;
}

export interface SLADashboardStats {
  totalPolicies?: number;
  activePolicies?: number;
  businessHoursOnlyPolicies?: number;
  totalEscalationRules?: number;
  breachedInstances?: number;
  activeInstances?: number;
  totalCalendars?: number;
  [key: string]: any;
}

export const extractItems = <T = any>(res: any): T[] => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.items)) return res.data.items;
  if (Array.isArray(res.data?.data)) return res.data.data;
  if (Array.isArray(res.result)) return res.result;
  if (Array.isArray(res.data?.result)) return res.data.result;
  return [];
};

export const extractTotalCount = (res: any, fallbackLen: number = 0): number => {
  if (!res) return fallbackLen;
  if (typeof res.totalCount === "number") return res.totalCount;
  if (typeof res.data?.totalCount === "number") return res.data.totalCount;
  if (typeof res.data?.total === "number") return res.data.total;
  if (typeof res.total === "number") return res.total;
  return fallbackLen;
};

