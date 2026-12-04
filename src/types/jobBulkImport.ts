export interface JobBulkImportJobData {
  title?: string;
  jobNumber?: string;
  description?: string;
  location?: string;
  latitude?: string;
  longitude?: string;
  categoryId?: number | string | null;
  priority?: number | string | null;
  status?: number | string | null;
  dueDate?: string | null;
  estimatedHours?: number | null;
  clientId?: number | string | null;
  customerId?: number | string | null;
  vendorId?: number | string | null;
  teamId?: number | string | null;
  assignedUserId?: number | string | null;
  cost?: number | null;
  progress?: number | null;
  branchId?: number | string | null;
  projectId?: number | string | null;
  projectPhaseId?: number | string | null;
  [key: string]: any;
}

export interface JobBulkImportRowItem {
  id?: number;
  batchId?: string;
  excelRowNumber: number;
  job?: JobBulkImportJobData;
  validationErrors?: string | string[] | any;
  status: "Valid" | "Invalid" | "Imported" | "Failed" | "Rejected" | string;
  createdJobId?: number | string | null;
  uploadedBy?: number | string | null;
  uploadedAt?: string | null;
  reviewedBy?: number | string | null;
  reviewedAt?: string | null;
  reviewComment?: string | null;
  [key: string]: any;
}

export interface JobBulkImportBatch {
  batchId: string;
  submitted: number;
  valid: number;
  invalid: number;
  imported?: number;
  failed?: number;
  rejected?: number;
  rows: JobBulkImportRowItem[];
  createdAt?: string;
  fileName?: string;
  status?: string;
  comment?: string;
  [key: string]: any;
}

export interface RecentBatchItem {
  batchId: string;
  fileName: string;
  uploadedAt: string;
  submitted?: number;
  valid?: number;
  invalid?: number;
  status?: string;
}

export interface JobBulkImportRowsResponse {
  items?: JobBulkImportRowItem[];
  rows?: JobBulkImportRowItem[];
  totalCount?: number;
  totalRecords?: number;
  total?: number;
  pageNumber?: number;
  pageSize?: number;
  totalPages?: number;
}

