export interface DeviceInfoPayload {
  deviceIdentifier: string;
  serialNumber: string | null;
  imei1: string | null;
  imei2: string | null;
  deviceNumber: string | null;
  deviceBrand: string;
  deviceModel: string;
  operatingSystem: string;
  osVersion: string;
  appVersion: string;
}

export interface DeviceSetupResponse {
  requiresDeviceSetup: boolean;
  setupToken: string;
  tokenType: string;
  expiresInSeconds: number;
  action: string;
  reason: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
  clientType: 'Mobile' | 'Web';
  deviceIdentifier: string;
  deviceInfo: DeviceInfoPayload;
}

export interface LoginOtpPayload {
  emailOrMobile: string;
  otp: string;
  clientType: 'Mobile' | 'Web';
  deviceIdentifier: string;
  deviceInfo: DeviceInfoPayload;
}

export interface TechnicianDevice {
  id?: number | string;
  tenantId?: number | string | null;
  userId?: number | string;
  deviceIdentifier: string;
  serialNumber?: string | null;
  imei1?: string | null;
  imei2?: string | null;
  deviceNumber?: string | null;
  deviceBrand: string;
  deviceModel: string;
  operatingSystem: string;
  osVersion: string;
  appVersion: string;
  registrationDate?: string;
  deactivationDate?: string | null;
  isActive: boolean;
  status?: 'Active' | 'Inactive' | 'Pending';
  createdAt?: string;
  updatedAt?: string;
}

export type ReplacementReason =
  | 'Lost Device'
  | 'New Device Purchased'
  | 'Previous Device Damaged'
  | 'Previous Device Not Working'
  | 'Device Changed / Upgraded'
  | 'Other';

export const REPLACEMENT_REASONS: ReplacementReason[] = [
  'Lost Device',
  'New Device Purchased',
  'Previous Device Damaged',
  'Previous Device Not Working',
  'Device Changed / Upgraded',
  'Other',
];

export interface TechnicianDeviceChangeRequest {
  id?: number | string;
  tenantId?: number | string | null;
  userId?: number | string;
  oldDeviceId?: number | string;
  newDeviceId?: number | string;
  replacementReason: ReplacementReason | string;
  remarks?: string;
  requestDate?: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed' | 'Cancelled';
  processedDate?: string | null;
  oldDevice?: TechnicianDevice;
  newDevice?: TechnicianDevice;
  createdAt?: string;
  updatedAt?: string;
}

export interface DeviceValidationResult {
  isRegistered: boolean;
  isDifferentDevice: boolean;
  isDeviceInactive?: boolean;
  isPendingReplacement?: boolean;
  activeDevice?: TechnicianDevice | null;
  message?: string;
}
