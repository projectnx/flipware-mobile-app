export enum DayPlannerPeriod {
  Today = 1,
  LastWeek = 2,
  ThisWeek = 3,
  ThisMonth = 4,
  Date = 5,
  DateRange = 6,
}

export interface DayPlannerFilter {
  Period?: DayPlannerPeriod | number;
  Date?: string;
  StartDate?: string;
  EndDate?: string;
  VendorId?: number | string;
  FieldAgentId?: number | string;
  [key: string]: any;
}

export interface DayPlannerJobItem {
  id: number;
  title: string;
  location?: string;
  latitude: string | number;
  longitude: string | number;
  jobNumber?: string;
  statusName?: string;
  startedAt?: string;
  assignedUserId?: number;
  assignedUserName?: string;
  vendorId?: number;
  vendorName?: string;
  description?: string;
  priorityName?: string;
  categoryName?: string;
  clientName?: string;
  customerName?: string;
  branchName?: string;
  teamName?: string;
  isRated?: boolean | null;
  averageRating?: number | null;
  onTimeRate?: number | null;
  costingRate?: number | null;
  professionalismRate?: number | null;
  ratingComments?: string | null;
  [key: string]: any;
}

export interface DayPlannerResponseData {
  period: number;
  startDate?: string;
  endDate?: string;
  timeZone?: string;
  dateField?: string;
  items: DayPlannerJobItem[];
}

export interface DayPlannerResponse {
  isSuccess: boolean;
  message?: string;
  statusCode?: number;
  data: DayPlannerResponseData;
}

