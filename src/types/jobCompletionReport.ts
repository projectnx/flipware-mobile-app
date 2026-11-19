export interface JobReportPhotoPayload {
  imageBase64: string; // raw base64 PNG/JPEG, up to 5 MiB
  caption?: string | null;
  capturedAt?: string | null; // ISO 8601 string
  latitude?: number | null;
  longitude?: number | null;
}

export type LogoPosition = "left" | "center" | "middle" | "right";

export interface JobReportLogoPayload {
  imageBase64: string;
  position?: LogoPosition | string | null;
}

export interface JobCompletionReportPayload {
  workOrderNumber?: string | null;
  assetName?: string | null;
  assetTag?: string | null;
  rootCause?: string | null;
  workPerformed?: string | null;
  materialsUsed?: string | null;
  remarks?: string | null;
  supervisorName?: string | null;
  customerAcceptanceName?: string | null;
  gpsAccuracyMetres?: number | null;
  locationCapturedAt?: string | null;
  beforePhoto?: JobReportPhotoPayload | null;
  afterPhoto?: JobReportPhotoPayload | null;
  logo1?: JobReportLogoPayload | null;
  logo2?: JobReportLogoPayload | null;
}

export interface JobCompletionReportCustomDataResponse {
  isSuccess: boolean;
  message?: string;
  data: JobCompletionReportPayload;
  statusCode?: number;
}
