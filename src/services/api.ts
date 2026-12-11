import { showError } from "./toast";
import { triggerSessionExpired } from "./sessionExpiry";
import { deviceService } from "./deviceService";
import { triggerDownload, previewBlobFile } from "./exportUtils";
import type { DeviceInfoPayload, TechnicianDevice } from "../types/device";
import type { JobCompletionReportPayload, JobCompletionReportCustomDataResponse } from "../types/jobCompletionReport";
import type { AiChatResponse, AiConversation, AiMessage, AiTenantSettings, AiUsage } from "../types/aiChat";
import type { AiPlan, AiSubscription, AiBillingCheckoutResponse, AiWallet, AiLedgerEntry, AiBillingUsageEntry, AiRateCard } from "../types/aiBilling";
import {
  isSubscriptionBypassType,
  type CreatePilotTenantPayload,
  type TenantSettingsReadData,
  type UpdateTenantSettingPayload,
  type UpdateTenantSettingResult,
} from "../types/tenantSettings";

export const BASE_URL = 'https://flipware-api-app-fwdwadcugedfffby.southafricanorth-01.azurewebsites.net'
export const PayStack = 'pk_test_803e85209844cd703842a9f6fef3b7d8ef5153df'


const API_BASE_URL = `${BASE_URL}/api`
class ApiService {
  private getAuthHeaders(skipJson: boolean = false, customToken?: string): HeadersInit {
    const token = customToken || localStorage.getItem('authToken') || localStorage.getItem('token');
    return {
      ...(!skipJson && { "Content-Type": "application/json" }), // add JSON header unless skipJson is true
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse(response: Response, isAuthRequest: boolean = false) {
    let data: any = null;

    const contentType = response.headers.get("content-type");

    try {
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = text ? { message: text } : null;
      }
    } catch (err) {
      const url = response.url || "";
      const isLoginOrAuth =
        isAuthRequest ||
        url.includes("/auth/login") ||
        url.includes("/auth/login-mobile-otp") ||
        url.includes("/auth/login-email-otp") ||
        url.includes("/auth/register") ||
        url.includes("/google-login") ||
        (typeof window !== "undefined" && window.location.pathname === "/login");

      if (
        !isLoginOrAuth &&
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        err.status === 401
      ) {
        triggerSessionExpired();
      }
      data = null;
    }

    // ❌ Error Handling
    if (!response.ok) {
      let errorMessage = "";

      const url = response.url || "";
      const isDeviceApi = url.toLowerCase().includes("/techniciandevice/");
      const isLoginOrAuth =
        !isDeviceApi &&
        (isAuthRequest ||
          url.includes("/auth/login") ||
          url.includes("/auth/login-mobile-otp") ||
          url.includes("/auth/login-email-otp") ||
          url.includes("/auth/register") ||
          url.includes("/auth/verify-otp") ||
          url.includes("/auth/resend-otp") ||
          url.includes("/auth/forgot-password") ||
          url.includes("/auth/reset-password") ||
          url.includes("/google-login") ||
          (typeof window !== "undefined" && window.location.pathname === "/login"));

      switch (response.status) {
        case 400: {
          const message = data?.message || data?.error || "Bad Request (Invalid Data)";

          if (message === "Jobs not found.") {
            errorMessage = "";
          } else {
            errorMessage = message;
          }
          break;
        }

        case 401:
          if (isDeviceApi) {
            errorMessage = data?.message || data?.error || "Device unauthorized. Please verify authentication.";
          } else if (isLoginOrAuth) {
            // Login or authentication failed: show the actual error message from server
            errorMessage =
              data?.message ||
              data?.error ||
              "Invalid email or password. Please check your credentials.";
          } else {
            // Token missing / expired on protected APIs: show popup, then redirect to login
            errorMessage = "Your session has expired. Please login again.";
            if (typeof window !== "undefined") {
              triggerSessionExpired("/login");
            }
          }
          break;

        case 403:
          if (data?.code === "TENANT_ACCESS_EXPIRED") {
            errorMessage =
              data?.message ||
              data?.error ||
              "Tenant access window has expired. Please contact a Super Admin.";
          } else {
            errorMessage =
              data?.message ||
              data?.error ||
              "Access denied by account or device policy.";
          }
          break;

        case 404:
          errorMessage = data?.message || data?.error || "Requested resource not found.";
          break;

        case 409:
          errorMessage = data?.message || data?.error || "Conflict occurred.";
          break;

        case 422:
          errorMessage = data?.message || data?.error || "Validation failed.";
          break;

        case 429:
          errorMessage = "Too many requests. Please try again later.";
          break;

        case 500:
          if (data?.code === "TENANT_SETTING_INTEGRITY_ERROR") {
            errorMessage =
              data?.message ||
              data?.error ||
              "Tenant setting integrity error detected. Please contact support.";
          } else {
            errorMessage =
              data?.message ||
              "Server error. Our technical team will fix it soon.";
          }
          break;

        case 502:
        case 503:
        case 504:
          errorMessage =
            "Service unavailable. Please try again after some time.";
          break;

        default:
          errorMessage =
            data?.message ||
            data?.error ||
            `Something went wrong`;
      }

      const isDeviceChallenge =
        isDeviceApi ||
        Boolean(data?.requiresDeviceRegistration) ||
        Boolean(data?.isDifferentDevice) ||
        Boolean(data?.differentDevice) ||
        Boolean(data?.deviceStatus) ||
        (typeof errorMessage === "string" &&
          (errorMessage.toLowerCase().includes("different device") ||
            errorMessage.toLowerCase().includes("device is not registered") ||
            errorMessage.toLowerCase().includes("device not registered") ||
            errorMessage.toLowerCase().includes("no device is registered") ||
            errorMessage.toLowerCase().includes("device inactive") ||
            errorMessage.toLowerCase().includes("replacement is pending") ||
            errorMessage.toLowerCase().includes("device replacement")));

      if (response.status !== 402 && !isDeviceChallenge) {
        showError(errorMessage);
      }

      const error: any = new Error(errorMessage);
      error.response = data;
      error.data = data;
      error.code = data?.code;
      error.status = response.status;
      error.statusCode = response.status;
      error.isDeviceChallenge = isDeviceChallenge;
      throw error;
    }

    return data;
  }

  private buildQueryParams(filter: any = {}): string {
    if (!filter) return "";
    if (filter instanceof FormData) {
      return new URLSearchParams(
        Array.from(filter.entries(), ([key, value]) => [key, value.toString()] as [string, string])
      ).toString();
    }
    if (typeof filter === "object") {
      const params = new URLSearchParams();
      Object.keys(filter).forEach((key) => {
        const val = filter[key];
        if (Array.isArray(val)) {
          val.forEach((item) => {
            if (item !== undefined && item !== null && item !== "") {
              params.append(key, String(item));
            }
          });
        } else if (val !== undefined && val !== null && val !== "") {
          params.append(key, String(val));
        }
      });
      return params.toString();
    }
    return "";
  }


  private async buildMobileAuthDeviceFields(
    deviceIdentifier?: string,
    deviceInfo?: DeviceInfoPayload
  ): Promise<{
    clientType: "Mobile";
    deviceIdentifier: string;
    deviceInfo: DeviceInfoPayload;
  }> {
    const rawInfo = deviceInfo || (await deviceService.getDeviceInfo());
    const finalIdentifier = deviceIdentifier || rawInfo.deviceIdentifier;
    const normalizedInfo: DeviceInfoPayload = {
      ...rawInfo,
      deviceIdentifier: finalIdentifier,
    };

    return {
      clientType: "Mobile",
      deviceIdentifier: finalIdentifier,
      deviceInfo: normalizedInfo,
    };
  }

  // Auth APIs
  async login(
    email: string,
    password: string,
    rememberMe: boolean = false,
    deviceIdentifier?: string,
    deviceInfo?: DeviceInfoPayload
  ) {
    const deviceFields = await this.buildMobileAuthDeviceFields(deviceIdentifier, deviceInfo);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        email,
        password,
        rememberMe,
        ...deviceFields,
      }),
    });

    console.log("response login ", response)
    return this.handleResponse(response, true);
  }

  async loginWithOtpByMobile(
    mobile: string,
    otp: string,
    deviceIdentifier?: string,
    deviceInfo?: DeviceInfoPayload
  ) {
    const deviceFields = await this.buildMobileAuthDeviceFields(deviceIdentifier, deviceInfo);

    const response = await fetch(`${API_BASE_URL}/auth/login-mobile-otp`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        emailOrMobile: String(mobile),
        otp: otp,
        ...deviceFields,
      }),
    });
    return this.handleResponse(response, true);
  }

  async loginWithEmailOtp(
    email: string,
    otp: string,
    deviceIdentifier?: string,
    deviceInfo?: DeviceInfoPayload
  ) {
    const deviceFields = await this.buildMobileAuthDeviceFields(deviceIdentifier, deviceInfo);

    const response = await fetch(`${API_BASE_URL}/auth/login-email-otp`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        emailOrMobile: email,
        otp: otp,
        ...deviceFields,
      }),
    });
    return this.handleResponse(response, true);
  }

  // Technician Device APIs (SRS Section 9 & Swagger Schema)
  async technicianSetupDevice(deviceData?: Partial<TechnicianDevice>, setupToken?: string) {
    const finalIdentifier = deviceData?.deviceIdentifier || (await deviceService.getDeviceIdentifier());
    const finalDeviceInfo = await deviceService.getDeviceInfo();

    const payload = {
      deviceIdentifier: finalIdentifier,
      serialNumber: (deviceData?.serialNumber ?? finalDeviceInfo.serialNumber)?.trim() || null,
      imei1: (deviceData?.imei1 ?? finalDeviceInfo.imei1)?.trim() || null,
      imei2: (deviceData?.imei2 ?? finalDeviceInfo.imei2)?.trim() || null,
      deviceNumber: (deviceData?.deviceNumber ?? finalDeviceInfo.deviceNumber)?.trim() || null,
      deviceBrand: deviceData?.deviceBrand || finalDeviceInfo.deviceBrand || "Android",
      deviceModel: deviceData?.deviceModel || finalDeviceInfo.deviceModel || "Mobile Device",
      operatingSystem: (deviceData?.operatingSystem || finalDeviceInfo.operatingSystem) === "iOS" ? "iOS" : "Android",
      osVersion: deviceData?.osVersion || finalDeviceInfo.osVersion || "14",
      appVersion: deviceData?.appVersion || finalDeviceInfo.appVersion || "1.0.0",
    };

    const response = await fetch(`${API_BASE_URL}/techniciandevice/setup`, {
      method: 'POST',
      headers: this.getAuthHeaders(false, setupToken),
      body: JSON.stringify(payload),
    });
    console.log("response setup device", response);
    return this.handleResponse(response);
  }

  async technicianRegisterDevice(deviceData: Partial<TechnicianDevice>, token?: string) {
    const payload = {
      deviceIdentifier: deviceData.deviceIdentifier || "",
      serialNumber: deviceData.serialNumber || null,
      imei1: deviceData.imei1 || null,
      imei2: deviceData.imei2 || null,
      deviceNumber: deviceData.deviceNumber || null,
      deviceBrand: deviceData.deviceBrand || "Android",
      deviceModel: deviceData.deviceModel || "Mobile Device",
      operatingSystem: deviceData.operatingSystem === "iOS" ? "iOS" : "Android",
      osVersion: deviceData.osVersion || "14",
      appVersion: deviceData.appVersion || "1.0.0",
    };

    const response = await fetch(`${API_BASE_URL}/techniciandevice/register`, {
      method: 'POST',
      headers: this.getAuthHeaders(false, token),
      body: JSON.stringify(payload),
    });
    console.log("response register ", response)

    return this.handleResponse(response);
  }

  async technicianValidateDevice(deviceIdentifier: string, token?: string) {
    const response = await fetch(`${API_BASE_URL}/techniciandevice/validate`, {
      method: 'POST',
      headers: this.getAuthHeaders(false, token),
      body: JSON.stringify({ deviceIdentifier }),
    });
    console.log("response validate ", response)

    return this.handleResponse(response);
  }

  async technicianRequestDeviceChange(payload: {
    replacementReason: string;
    remarks?: string | null;
  }, token?: string) {
    const response = await fetch(`${API_BASE_URL}/techniciandevice/requestchange`, {
      method: 'POST',
      headers: this.getAuthHeaders(false, token),
      body: JSON.stringify({
        replacementReason: payload.replacementReason,
        remarks: payload.remarks || null,
      }),
    });
    return this.handleResponse(response);
  }

  async technicianCompleteDeviceChange(payload: {
    requestId: number | string;
    deviceIdentifier: string;
    deviceBrand: string;
    deviceModel: string;
    operatingSystem: string;
    osVersion: string;
    appVersion: string;
    serialNumber?: string | null;
    imei1?: string | null;
    imei2?: string | null;
    deviceNumber?: string | null;
  }, token?: string) {
    const bodyPayload = {
      requestId: Number(payload.requestId) || 0,
      deviceIdentifier: payload.deviceIdentifier,
      serialNumber: payload.serialNumber || null,
      imei1: payload.imei1 || null,
      imei2: payload.imei2 || null,
      deviceNumber: payload.deviceNumber || null,
      deviceBrand: payload.deviceBrand || "Android",
      deviceModel: payload.deviceModel || "Mobile Device",
      operatingSystem: payload.operatingSystem === "iOS" ? "iOS" : "Android",
      osVersion: payload.osVersion || "14",
      appVersion: payload.appVersion || "1.0.0",
    };

    const response = await fetch(`${API_BASE_URL}/techniciandevice/completechange`, {
      method: 'POST',
      headers: this.getAuthHeaders(false, token),
      body: JSON.stringify(bodyPayload),
    });
    return this.handleResponse(response);
  }

  async technicianGetCurrentDevice(token?: string) {
    const response = await fetch(`${API_BASE_URL}/techniciandevice/getcurrent`, {
      method: 'GET',
      headers: this.getAuthHeaders(false, token),
    });
    return this.handleResponse(response);
  }

  async technicianGetDeviceHistory(technicianId?: string | number, token?: string) {
    const query = technicianId ? `?technicianId=${technicianId}` : '';
    const response = await fetch(`${API_BASE_URL}/techniciandevice/gethistory${query}`, {
      method: 'GET',
      headers: this.getAuthHeaders(false, token),
    });
    return this.handleResponse(response);
  }

  async register(userData: any) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async forgotPassword(email: string) {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ email })
    });
    return this.handleResponse(response);
  }

  async tenantPaymentTerms(id: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/by-tenant?tenantId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }



  async ChangesPassword(data: string) {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async ResetPassword(data: string) {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }


  async verifyOtp(email: string, otp: string, purpose: string) {
    const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ email, otp, purpose })
    });
    return this.handleResponse(response);
  }

  async resendOtp(email: string, purpose: string) {
    const response = await fetch(`${API_BASE_URL}/auth/resend-otp?email=${email}&purpose=${purpose}`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCurrentUser() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  async logout() {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // User APIs
  async getUsers(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params ? `${API_BASE_URL}/users/list?${params}` : `${API_BASE_URL}/users/list`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUser() {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserById(id: string) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getUserByVendorId(id: string) {
    const response = await fetch(`${API_BASE_URL}/users/vendor/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createSupport(userData: any) {
    const response = await fetch(`${API_BASE_URL}/support-ticket`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async createUser(userData: any) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }


  async createStaff(userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/admin-staff`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async updateStaff(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/admin-staff/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }


  async updateUser(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }
  async updateUserProfile(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/profile/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: userData
    });
    return this.handleResponse(response);
  }

  async deleteUser(id: Number) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserStats() {
    const response = await fetch(`${API_BASE_URL}/users/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Vendor APIs
  async getVendors(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params ? `${API_BASE_URL}/vendors?${params}` : `${API_BASE_URL}/vendors`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getDropdownVendors() {


    const response = await fetch(`${API_BASE_URL}/vendors/dropdown`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAllVendors() {
    const response = await fetch(`${API_BASE_URL}/vendors`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getVendorById(id: string) {

    const response = await fetch(`${API_BASE_URL}/vendors/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getVendorDocumentById(id: string) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}/VendorDocuments`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createVendorApplication(vendorData: any) {
    const response = await fetch(`${API_BASE_URL}/auth/vendor/application`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: vendorData
    });
    return this.handleResponse(response);
  }

  async UpdateVendor(id: Number, data: any) {
    const response = await fetch(`${API_BASE_URL}/vendors/update/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  // Alternate BOQ extract v2 API
  async boqExtraction(data: any) {
    const response = await fetch(`${API_BASE_URL}/boq/extract-v2`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  // Primary BOQ Extract with automatic fallback to boqExtraction (/api/boq/extract-v2) on error
  async BOQExtract(data: any) {
    try {
      const response = await fetch(`${API_BASE_URL}/boq/extract`, {
        method: 'POST',
        headers: this.getAuthHeaders(true),
        body: data
      });

      if (response.ok) {
        const contentType = response.headers.get("content-type");
        let result: any = null;
        if (contentType && contentType.includes("application/json")) {
          result = await response.json();
        } else {
          const text = await response.text();
          result = text ? { message: text } : null;
        }

        const isSuccess =
          result?.status?.toLowerCase() === "success" ||
          result?.status?.toLowerCase() === "completed" ||
          (Array.isArray(result?.items) && result.items.length > 0);

        if (isSuccess) {
          return result;
        }

        console.warn("Primary /boq/extract response was not successful, switching to alternate /boq/extract-v2...", result);
      } else {
        console.warn(`Primary /boq/extract failed with HTTP ${response.status}, switching to alternate /boq/extract-v2...`);
      }
    } catch (error) {
      console.warn("Primary /boq/extract encountered an error, switching to alternate /boq/extract-v2...", error);
    }

    // Alternate API fallback
    return this.boqExtraction(data);
  }

  // Primary BOQ Extract from direct public HTTP(S) URL (legacy endpoint: /api/boq/extract-url)
  async boqExtractUrl(data: { boqFileUrl: string } | string) {
    const payload = typeof data === "string" ? { boqFileUrl: data } : data;
    const response = await fetch(`${API_BASE_URL}/boq/extract-url`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  // Alternate BOQ Extract from direct public HTTP(S) URL using AI (/api/boq/extract-ai-url)
  async boqExtractAiUrl(data: { boqFileUrl: string; numberFormat?: string; sheetName?: string; layoutHint?: string } | string) {
    const payload = typeof data === "string"
      ? { boqFileUrl: data, numberFormat: "invariant" }
      : { numberFormat: "invariant", ...data };
    const response = await fetch(`${API_BASE_URL}/boq/extract-v2-url`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  // Combined BOQ Extract from URL for Job Details:
  // 1st: /api/boq/extract-url (legacy) -> 2nd: /api/boq/extract-ai-url (AI) fallback
  async boqExtractFromUrl(boqFileUrl: string, options?: { numberFormat?: string; sheetName?: string; layoutHint?: string }) {
    try {
      console.log("Primary BOQ extraction attempt via /api/boq/extract-url...", boqFileUrl);
      const response = await fetch(`${API_BASE_URL}/boq/extract-url`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ boqFileUrl })
      });

      if (response.ok) {
        const contentType = response.headers.get("content-type");
        let result: any = null;
        if (contentType && contentType.includes("application/json")) {
          result = await response.json();
        } else {
          const text = await response.text();
          result = text ? { message: text } : null;
        }

        const isSuccess =
          result?.status?.toLowerCase() === "success" ||
          result?.status?.toLowerCase() === "completed" ||
          result?.status?.toLowerCase() === "needs-review" ||
          (Array.isArray(result?.items) && result.items.length > 0) ||
          (Array.isArray(result?.extractionDetails?.items) && result.extractionDetails.items.length > 0) ||
          (Array.isArray(result?.data?.items) && result.data.items.length > 0);

        if (isSuccess) {
          return result;
        }
        console.warn("Primary /api/boq/extract-url response did not indicate success, falling back to /api/boq/extract-ai-url...", result);
      } else {
        console.warn(`Primary /api/boq/extract-url failed with HTTP ${response.status}, falling back to /api/boq/extract-ai-url...`);
      }
    } catch (error) {
      console.warn("Primary /api/boq/extract-url threw error, falling back to /api/boq/extract-ai-url...", error);
    }

    // 2nd alternative: AI URL extract
    console.log("Alternate BOQ extraction attempt via /api/boq/extract-ai-url...", boqFileUrl);
    return this.boqExtractAiUrl({
      boqFileUrl,
      numberFormat: options?.numberFormat || "invariant",
      ...(options?.sheetName ? { sheetName: options.sheetName } : {}),
      ...(options?.layoutHint ? { layoutHint: options.layoutHint } : {})
    });
  }




  async uploadVendordocument(vendorData: FormData, id: number) {

    const response = await fetch(`${API_BASE_URL}/auth/vendor/upload-files?vendorId=${id}`, {
      method: 'POST',

      body: vendorData
    });
    return this.handleResponse(response);
  }


  async updateVendor(id: string, vendorData: any) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(vendorData)
    });
    return this.handleResponse(response);
  }

  async approveVendor(id: Number) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}/approve`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async rejectVendor(id: Number, reason: string) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}/reject`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ rejectionReason: reason })
    });
    return this.handleResponse(response);
  }

  async deleteVendor(id: Number) {
    const response = await fetch(`${API_BASE_URL}/Vendors/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getVendorStats() {
    const response = await fetch(`${API_BASE_URL}/vendors/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }




  // Job APIs
  async getJob(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params ? `${API_BASE_URL}/jobs?${params}` : `${API_BASE_URL}/jobs`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobs(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params ? `${API_BASE_URL}/jobs/list?${params}` : `${API_BASE_URL}/jobs/list`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getDayPlannerJobs(filter: any = {}) {
    const filterWithCacheBuster = { ...filter, _t: Date.now() };
    const params = this.buildQueryParams(filterWithCacheBuster);
    const url = params ? `${API_BASE_URL}/jobs/day-planner?${params}` : `${API_BASE_URL}/jobs/day-planner`;
    const response = await fetch(url, {
      headers: {
        ...this.getAuthHeaders(),
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
      cache: "no-store",
    });
    return this.handleResponse(response);
  }

  async exportDayPlannerJobs(format: "pdf" | "xlsx" | "excel" | string, filter: any = {}) {
    const isExcel = format.toLowerCase().includes("xls") || format.toLowerCase().includes("excel");
    const apiFormat = isExcel ? "xlsx" : "pdf";
    const params = this.buildQueryParams(filter);
    const url = params
      ? `${API_BASE_URL}/jobs/day-planner/export/${apiFormat}?${params}`
      : `${API_BASE_URL}/jobs/day-planner/export/${apiFormat}`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(true),
    });
    if (!response.ok) {
      let errorMsg = `Export failed with status: ${response.status}`;
      try {
        const text = await response.text();
        if (text) {
          const parsed = JSON.parse(text);
          errorMsg = parsed.message || parsed.title || text;
        }
      } catch (_) { }
      throw new Error(errorMsg);
    }
    return response.blob();
  }

  async getDayPlannerPeriods() {
    const response = await fetch(`${API_BASE_URL}/settingdata/day-planner-periods`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // 📍 Day Planner Live Map: Post field technician current GPS location
  async postTechnicianLocation(payload: { latitude: number; longitude: number; accuracyMeters?: number }) {
    const response = await fetch(`${API_BASE_URL}/jobs/day-planner/location`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return this.handleResponse(response);
  }

  // 📡 Day Planner Live Map: Get live snapshot for a specific field agent
  async getAgentLiveState(agentId: number | string) {
    const timestamp = Date.now();
    const response = await fetch(`${API_BASE_URL}/jobs/day-planner/agents/${agentId}/live?_t=${timestamp}`, {
      headers: {
        ...this.getAuthHeaders(),
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
      cache: "no-store",
    });
    return this.handleResponse(response);
  }

  async getJobGeos(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params ? `${API_BASE_URL}/jobs/geo?${params}` : `${API_BASE_URL}/jobs/geo`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobByVendorId(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/vendor-by-status/${id}?jobStatus=6`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobAssignStatusById(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/vendor-accept`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }


  async createJob(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }

  async updateJob(id: string, jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }



  async jobStatusChange(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/job-status-change`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }

  async assignJob(id: string, assignmentData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/assign`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(assignmentData)
    });
    return this.handleResponse(response);
  }

  async updateJobStatus(id: string, statusData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/status`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(statusData)
    });
    return this.handleResponse(response);
  }

  async startJob(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/start`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async completeJob(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/complete`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobStats() {
    const response = await fetch(`${API_BASE_URL}/jobs/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobDocumentById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/attachments?jobId=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async uploadJobdocument(uploadFiles: FormData, id: number) {

    // Remove Content-Type if present (important for FormData)

    const response = await fetch(`${API_BASE_URL}/jobs/upload-attachments?jobId=${id}`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: uploadFiles
    });
    return this.handleResponse(response);
  }


  // ================= Bulk Job Import APIs =================
  async downloadJobBulkImportTemplate(): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/jobs/bulk-import/template`, {
      headers: this.getAuthHeaders(true),
    });
    if (!response.ok) {
      let errorMessage = "Failed to download bulk import template";
      try {
        const errorData = await response.json();
        errorMessage = errorData?.message || errorData?.error || errorMessage;
      } catch { }
      throw new Error(errorMessage);
    }
    return response.blob();
  }

  async uploadJobBulkImport(fileData: FormData): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/jobs/bulk-import/upload`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: fileData,
    });
    return this.handleResponse(response);
  }

  async getJobBulkImportBatch(batchId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/jobs/bulk-import/${batchId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getJobBulkImportRows(params: { batchId?: string; pageNumber?: number; pageSize?: number }): Promise<any> {
    const queryParams: Record<string, string> = {
      pageNumber: String(params.pageNumber || 1),
      pageSize: String(params.pageSize || 20),
    };
    if (params.batchId && params.batchId.trim()) {
      queryParams.batchId = params.batchId.trim();
    }
    const query = new URLSearchParams(queryParams).toString();
    const response = await fetch(`${API_BASE_URL}/jobs/bulk-import/rows?${query}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async approveJobBulkImport(batchId: string, comment?: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/jobs/bulk-import/${batchId}/approve`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ comment: comment || "" }),
    });
    return this.handleResponse(response);
  }

  async rejectJobBulkImport(batchId: string, comment?: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/jobs/bulk-import/${batchId}/reject`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ comment: comment || "" }),
    });
    return this.handleResponse(response);
  }

  //schedulejob 
  async getScheeduleJob(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/jobs/schedules?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updatescheduleJob(data: any, id: string) {

    const response = await fetch(`${API_BASE_URL}/jobs/${id}/schedule`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async AddNoteInJob(data: any) {

    const response = await fetch(`${API_BASE_URL}/jobs/notes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async updateNote(data: any) {

    const response = await fetch(`${API_BASE_URL}/jobs/notes`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async deleteNote(id: Number) {
    const response = await fetch(`${API_BASE_URL}/jobs/notes/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getNotesListbyJobId(id: number) {
    const response = await fetch(`${API_BASE_URL}/jobs/notes/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  //support 
  async getSupports(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();

    const response = await fetch(`${API_BASE_URL}/support-ticket/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getTicketTypes() {
    const response = await fetch(`${API_BASE_URL}/settingdata/ticket-types`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getInvoiceStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-invoice-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getpaymentStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-payment-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getEmailcategories() {
    const response = await fetch(`${API_BASE_URL}/settingdata/email-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getActiveBranch(leti: any, long: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/nearest-branches?Latitude=${leti}&Longitude=${long}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getActiveBranchByTenant(id: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/active-branches?tenantId=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getcountries() {
    const response = await fetch(`${API_BASE_URL}/settingdata/countries-isd`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getOperationHour() {
    const response = await fetch(`${API_BASE_URL}/settingdata/operating-hours`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSkillLevels() {
    const response = await fetch(`${API_BASE_URL}/settingdata/skill-levels`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserByRoles(id: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/user-by-roles?roles=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getModuleData(id: any) {
    const response = await fetch(`${API_BASE_URL}/dashboards/module-data?module=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCountriess() {
    const response = await fetch(`${API_BASE_URL}/settingdata/countries-currencies`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTicketPriorities() {
    const response = await fetch(`${API_BASE_URL}/settingdata/ticket-priorities`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTicketStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/ticket-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  // Team APIs
  async getTeams(filter: any = {}) {
    const params = new URLSearchParams(filter);


    const response = await fetch(`${API_BASE_URL}/teams/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAllTeams() {
    const response = await fetch(`${API_BASE_URL}/teams`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getTeamById(id: string) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTicketById(id: string) {
    const response = await fetch(`${API_BASE_URL}/support-ticket/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async SupportStatusUpdate(id: string, teamData: any) {
    const response = await fetch(`${API_BASE_URL}/support-ticket/${id}/status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(teamData)
    });
    return this.handleResponse(response);
  }

  async getTeamByVendorId(id: string) {
    const response = await fetch(`${API_BASE_URL}/teams/vendor/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createTeam(teamData: any) {
    const response = await fetch(`${API_BASE_URL}/teams`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(teamData)
    });
    return this.handleResponse(response);
  }

  async updateTeam(id: string, teamData: any) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(teamData)
    });
    return this.handleResponse(response);
  }

  async AddTeamInMember(id: string, MemberData: any) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}/members`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(MemberData)
    });
    return this.handleResponse(response);
  }


  async deleteTeam(id: string) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTeamStats() {
    const response = await fetch(`${API_BASE_URL}/teams/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Master Data APIs

  async ExportMaterilDoc() {
    return this.fetchBlobChecked(`${API_BASE_URL}/MasterData/export-materials`, "Failed to export materials");
  }

  async CheckApprovelStatus(id: any, jobId: any) {
    const response = await fetch(`${API_BASE_URL}/materials/check-approval-status/${id}?jobId=${jobId}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async UploadMaterilDoc(data: FormData) {
    const response = await fetch(`${API_BASE_URL}/materials/vendor/upload`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  async MaterilAddedInJob(data: any) {
    const response = await fetch(`${API_BASE_URL}/materials/vendor-job`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }


  async getJobCategories() {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  async getserviceCategories() {
    const response = await fetch(`${API_BASE_URL}/settingdata/service-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getemailTypes() {
    const response = await fetch(`${API_BASE_URL}/settingdata/email-types`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getemailPlaceholders() {
    const response = await fetch(`${API_BASE_URL}/settingdata/email-placeholders`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAssetStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getVendorStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/vendor-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTeamStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/team-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }




  async getsUserBytypes(type: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/users-by-types?includedTypes=${type}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getuoms() {
    const response = await fetch(`${API_BASE_URL}/settingdata/uoms`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getReasons() {
    const response = await fetch(`${API_BASE_URL}/settingdata/disposal-reasons`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAssetsCondition() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-conditions`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }




  async createServiceCategory(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async updateServiceCategory(id: string, categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteServiceCategory(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getMaterial(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials?categoryId=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getMaterialsList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/MasterData/materials/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async createMaterial(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async updateMaterial(id: string, categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteMaterial(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getUserRoles(id?: any) {
    const url = id !== undefined && id !== null ? `${API_BASE_URL}/settingdata/staff-roles?userType=${id}` : `${API_BASE_URL}/settingdata/staff-roles`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserRolesVendor() {
    const response = await fetch(`${API_BASE_URL}/settingdata/user-roles-excluded`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getUserStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/user-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getAssesCategories() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAssestDepartment() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-departments`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSkills() {
    const response = await fetch(`${API_BASE_URL}/settingdata/skills`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSkillBycategoryId(ids: any) {

    const validIds = Array.isArray(ids) ? ids : [];

    const queryString = validIds?.map(id => `categoryIds=${id}`).join("&");

    const response = await fetch(`${API_BASE_URL}/settingdata/skills-by-categories?${queryString}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createSkill(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/masterData/skills`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async updateSkill(id: string, categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/skills/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteSkill(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/skills/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // System Log APIs
  async getSystemLogs(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/systemlogs?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSystemLogStats() {
    const response = await fetch(`${API_BASE_URL}/systemlogs/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  async exportLogs(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/systemlogs/export?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //settingdata 
  async getjobStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobpriorities() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-priorities`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getQuoteTypes() {
    const response = await fetch(`${API_BASE_URL}/settingdata/quote-types`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getRatePriceTypes() {
    const response = await fetch(`${API_BASE_URL}/settingdata/rate-price-types`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //Client 
  async createClinetRequest(data: any) {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async createJobRequest(data: FormData) {
    const response = await fetch(`${API_BASE_URL}/clients/job`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  async getClients(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/jobs/clients?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/clients/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientDetailById(id: string) {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobRatingClientById(id: string) {
    const response = await fetch(`${API_BASE_URL}/clients/job-ratings/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCustomerById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCustmerById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/customers/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCustmerJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobStatusById(id: string) {
    const response = await fetch(`${API_BASE_URL}/clients/jobs/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getJobApproveById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/accept/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  async getJobRejectById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/reject/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)

    });
    return this.handleResponse(response);
  }

  async getCustomerJobApproveById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/accept/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  async getCustomerJobRejectById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/reject/${id}`, {

      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)

    });
    return this.handleResponse(response);
  }

  async JobAssignToVendor(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/assign-vendors`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteClientJob(id: Number) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async ForgetJObid(email: string, phone: string) {
    const response = await fetch(`${API_BASE_URL}/clients/jobs?email=${email}&phone=${phone}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getClinetJObListById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/${id}`, {
      headers: this.getAuthHeaders(),

    });
    return this.handleResponse(response);
  }

  async getNearByVendor(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/vendors/nearest?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async sendQuatation(payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/vendor-quotation`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: payload
    });
    return this.handleResponse(response);
  }


  async AllotVendor(payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/allot-vendor`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  //quotations
  async getQuotations(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/quotations/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getQuotationsDetailById(id: string) {
    const response = await fetch(`${API_BASE_URL}/quotations/details/${id}`, {
      headers: this.getAuthHeaders(),

    });
    return this.handleResponse(response);
  }


  async FeedbackClinet(payload: any) {
    const response = await fetch(`${API_BASE_URL}/clients/ratings`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  async checkUserAvability(id: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/check-user-availability?AssignedUserId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async checkTeamAvability(id: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/check-team-availability?TeamId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  // Product APIs
  async getProductList(filter: any = {}) {
    const params = new URLSearchParams();

    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v)); // append each item separately
      } else if (value !== undefined && value !== null) {
        params.append(key, value);
      }
    });
    const response = await fetch(`${API_BASE_URL}/products/list?${params.toString()}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getProducts() {
    const response = await fetch(`${API_BASE_URL}/products`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getProducttById(id: string) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateProduct(product: any) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async createProdcut(product: any) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }



  async deleteProduct(id: Number) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async uploadProductImage(vendorData: FormData) {

    const response = await fetch(`${API_BASE_URL}/productimages/upload`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: vendorData
    });
    return this.handleResponse(response);
  }


  async getProductImageById(id: string) {
    const response = await fetch(`${API_BASE_URL}/productimages/product/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getProductImageDeleteById(id: string) {
    const response = await fetch(`${API_BASE_URL}/productimages/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  // AddTo Card

  async AddToCartProdcut(product: any) {
    const response = await fetch(`${API_BASE_URL}/carts`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async AddToCartProductList() {
    const response = await fetch(`${API_BASE_URL}/carts`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async AddToCardDelete(id: string) {
    const response = await fetch(`${API_BASE_URL}/carts/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  // Product Catelog APIs
  async getProductCatelogList(filter: any = {}) {
    const params = new URLSearchParams(filter).toString();

    const url = params
      ? `${API_BASE_URL}/productcategories/list?${params}`
      : `${API_BASE_URL}/productcategories`;

    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  async getProductCatelogs(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/productcategories?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getProductCatelogById(id: string) {
    const response = await fetch(`${API_BASE_URL}/productcategories/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateProductCatelog(product: any) {
    const response = await fetch(`${API_BASE_URL}/productcategories`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async createProductCatelog(product: any) {
    const response = await fetch(`${API_BASE_URL}/productcategories`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async deleteProductCatelog(id: Number) {
    const response = await fetch(`${API_BASE_URL}/productcategories/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //Assets
  async getAssests() {
    const response = await fetch(`${API_BASE_URL}/asset`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssets(asset: any) {
    const response = await fetch(`${API_BASE_URL}/asset`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: asset
    });
    return this.handleResponse(response);
  }

  async updateAssets(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/asset/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: asset
    });
    return this.handleResponse(response);
  }

  async deleteAssets(id: string) {
    const response = await fetch(`${API_BASE_URL}/asset/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getAssestsList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/asset/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async ExportAssetsDoc() {
    return this.fetchBlobChecked(`${API_BASE_URL}/asset/download-template`, "Failed to export assets template");
  }

  async ImportAssetsDoc(asset: FormData) {
    const response = await fetch(`${API_BASE_URL}/asset/import`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: asset
    });
    return this.handleResponse(response);
  }




  //AssetAssignment
  async getAssetAssignment(filter: any) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetassignment/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetassignment(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetassignment`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetassignment(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetassignment/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async deleteAssetassignment(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetassignment/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //AssetDepreciation
  async getAssetDepreciation(filter: any) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetdepreciation/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetDepreciation(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetdepreciation`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetDepreciation(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetdepreciation/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async deleteAssetDepreciation(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetdepreciation/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //AssetDisposal
  async getAssetDisposal(filter: any) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetdisposal/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetDisposal(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetdisposal`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetDisposal(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetdisposal/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async deleteAssetDisposal(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetdisposal/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //AssetMaintenance
  async getAssetMaintenance(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params ? `${API_BASE_URL}/assetmaintenance/list?${params}` : `${API_BASE_URL}/assetmaintenance/list`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetMaintenance(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetmaintenance`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetMaintenance(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetmaintenance/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }


  async deleteAssetMaintenance(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetmaintenance/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getAssestById(id: string) {
    const response = await fetch(`${API_BASE_URL}/asset/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  /** 🔍 GET — Fetch EDR List */
  async getEDRs(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/edrs/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  /** ➕ POST — Create New EDR */
  async createEDR(data: any) {
    const response = await fetch(`${API_BASE_URL}/edrs`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  /** ✏️ PUT — Update EDR by ID */
  async updateEDR(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/edrs/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  /** 🗑️ DELETE — Remove EDR by ID */
  async deleteEDR(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/edrs/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  /** 🔍 GET — Fetch Single EDR by ID */
  async getEDRById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/edrs/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createCustomer(data: any) {
    const response = await fetch(`${API_BASE_URL}/customers/create`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async getCustomers(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/customers/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getClinetAssignVendor(jobId: any) {
    const userDataStr = localStorage.getItem("userData");
    if (userDataStr) {
      try {
        const u = JSON.parse(userDataStr);
        const role = (u?.userRoleName || u?.role || "").toLowerCase().replace(/[\s_-]/g, "");
        if (role === "fieldtechnician" || role === "technician") {
          return { data: [], statusCode: 200, message: "Field technicians are not allowed to load BOQ" };
        }
      } catch (e) {
        // ignore parse error
      }
    }
    const response = await fetch(`${API_BASE_URL}/jobs/assigned-vendors/${jobId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getJobAssignedVendors(jobId: any) {
    return this.getClinetAssignVendor(jobId);
  }

  async UserLockUnlock(data: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/users/lock-unlock/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async UserStatusUpdate(data: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/users/update-status/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async UserProfileCreate(data: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/users/${id}/profile-image`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async createSubscription(data: any,) {
    const response = await fetch(`${API_BASE_URL}/subscription/plans`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSubscription(data: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/plans`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }


  async getSubscription() {
    const response = await fetch(`${API_BASE_URL}/subscription/plans`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getCurrentSubscription(id: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/active/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async deleteSubscription(id: Number) {
    const response = await fetch(`${API_BASE_URL}/subscription/delete/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async subscribe(customerId: any, planId: any, userType: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/subscribe?customerId=${customerId}&planId=${planId}&userType=${userType}&paymentRef=323232`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async Renewsubscribe(customerId: any, planId: any, userType: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/renew?customerId=${customerId}&planId=${planId}&userType=${userType}&paymentRef=323232`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateCustomerStatus(data: any, id: any) {
    const response = await fetch(`${API_BASE_URL}/customers/status-update/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async getglobalsearch(data: any) {
    const response = await fetch(`${API_BASE_URL}/globalsearch?search=${data}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createCurrencies(data: any) {
    const response = await fetch(`${API_BASE_URL}/currencies`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async createEmailtemplates(data: any) {
    const response = await fetch(`${API_BASE_URL}/emailtemplates`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getEmailtemplate(filters: any) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/emailtemplates/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async deleteEmailtemplate(id: Number) {
    const response = await fetch(`${API_BASE_URL}/emailtemplates/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateEmailtemplate(id: any, data: any) {
    const response = await fetch(`${API_BASE_URL}/emailtemplates/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteCurrencies(id: Number) {
    const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async deleteBranches(id: Number) {
    const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateCurrencies(id: any, data: any) {
    const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }


  async getCurrencies() {
    const response = await fetch(`${API_BASE_URL}/currencies`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }



  async getDashboardAdmin() {
    const response = await fetch(`${API_BASE_URL}/dashboards/admin`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async getDashboardVendor() {
    const response = await fetch(`${API_BASE_URL}/dashboards/vendor`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getDashboardFieldTechnician(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    const query = params.toString() ? `?${params.toString()}` : "";
    const response = await fetch(`${API_BASE_URL}/dashboards/field-technician${query}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async SendOTPonMobile(data: any) {
    const response = await fetch(`${API_BASE_URL}/mobilemessages/send`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async SendOTPonEmail(email: any) {
    const response = await fetch(`${API_BASE_URL}/auth/send-email-otp?email=${email}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: '',
    });
    return this.handleResponse(response);
  }

  async getMaterialsPendingApproval(filters: any) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/materials/pending-approval/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async MaterialApprove(id: any) {
    const response = await fetch(`${API_BASE_URL}/materials/approve/${id}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async MaterialReject(id: any) {
    const response = await fetch(`${API_BASE_URL}/materials/reject/${id}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async CreateBranch(data: any) {
    const response = await fetch(`${API_BASE_URL}/branches`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateBranch(id: any, data: any) {

    const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  async getBranches(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/branches/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getBranchById(id: any) {
    const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  //Report job
  async JobDashboardReportKpis(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobDashboardReportpriority(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/priority`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobDashboardReportStatus(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/status`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobDashboardReportCategory(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/category`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportClient(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/clients`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportVendors(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/vendors`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportPrioritySla(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/priority-sla`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportcategoryCost(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/category-cost`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportcategoryHours(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/category-hours`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportCustomers(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/customers`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobRiskReportOverdue(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/risk/overdue`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobRiskReportPriority(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/risk/priority`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobRiskReportLocation(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/risk/location`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  // Report Team

  async JobTeamOverviewHelthReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/overview/health`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOverviewChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/overview/status-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOverviewspecializationChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/overview/specialization-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOprationLocationchartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/operations/location-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOverviewPerfromanceCapacityChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/performance/capacity-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamDetailReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/details`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  // Report vendors
  async JobVendorDashboardKPisReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/dashboard/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorDashboardStatusChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/dashboard/status-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  async JobVendorDashboardTypechartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/dashboard/type-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorPerformanceEngagementEngagmentReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/performance-engagement/engagement`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorPerformanceEngagementGEOReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/performance-engagement/geo`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorPerformanceEngagementReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/performance-engagement/job-performance`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorComplianceQualityComplianceReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/compliance-quality/compliance`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorComplianceQualityAgingReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/compliance-quality/aging`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorComplianceQualityContactReachReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/compliance-quality/contact-reach`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  //Assets Report 
  async AssetsKpisReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsCategroryWiseReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/category-wise`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsStatusReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/status`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsconditionReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/condition`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsAgingReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/aging`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  //Branch Report

  async BranchsOverviewHelthReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/overview/health`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsOverviewStatusChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/overview/status-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsPerformanceVendorChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/performance/vendors-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsOprationalLocationChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/operations/location-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsOPrationCapapcityChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/operations/capacity-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsDetailsReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/details`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }


  // Product Report 
  async ProductKpisReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async ProductCategroyWiseReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/category-wise`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async ProductStockReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/stock`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async ProductPriceRangeReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/price-range`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  //Display setting 
  async DisplaySetting(id: number) {
    const response = await fetch(`${API_BASE_URL}/display-settings?userId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async CreateOrUpdateDisplay(data: any) {
    const response = await fetch(`${API_BASE_URL}/display-settings`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  //job invoice 
  async CreateJobInvoice(data: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async UpdateInvoiceStatus(userData: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/update-invoice-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async UpdatePaymentStatus(userData: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/update-payment-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async MakePayment(userData: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/make-payment`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async GetInvoiceById(id: number) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async deleteInvoice(data: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/delete-invoice`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async GetInvoiceByJobId(id: number) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/job/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getAdminJobInvoice(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/job-invoices/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getVendorJobInvoice(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/job-invoices/vendor/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientOrCoustomerJobInvoice(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/job-invoices/job-requesters/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  //Payment Term
  async createPaymentTerms(data: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updatePaymentTerms(id: any, data: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getPaymentTermList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/paymentterms/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async deletePayment(id: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async getPaymentTermsData() {
    const response = await fetch(`${API_BASE_URL}/paymentterms`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async PaymentDetailById(id: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async calculatePayment(id: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/calculate-payment/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async UnReadnotifications(status: number) {
    const response = await fetch(
      `${API_BASE_URL}/notifications/unread?status=${status}`,
      {
        method: "GET",
        headers: this.getAuthHeaders(),
      }
    );
    const warning = response.headers.get("X-Subscription-Warning");
    let isBypassedTenant = false;
    try {
      const rawUser = localStorage.getItem("userData");
      if (rawUser) {
        isBypassedTenant = isSubscriptionBypassType(JSON.parse(rawUser)?.tenantType);
      }
    } catch {
      isBypassedTenant = false;
    }
    if (isBypassedTenant) {
      localStorage.removeItem("subscriptionWarning");
    } else if (warning) {
      localStorage.setItem("subscriptionWarning", warning);
    }

    return this.handleResponse(response);
  }

  async MarkNotificationRead(id: any) {
    const response = await fetch(`${API_BASE_URL}/notifications/read/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'POST',
    });
    return this.handleResponse(response);
  }

  // Tenants
  async createTenants(data: any) {
    const response = await fetch(`${API_BASE_URL}/tenants`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async createPilotTenant(
    data: CreatePilotTenantPayload,
  ): Promise<{ isSuccess?: boolean; message?: string; data?: any; statusCode?: number }> {
    const response = await fetch(`${API_BASE_URL}/tenants/pilot`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getTenants() {
    const response = await fetch(`${API_BASE_URL}/tenants`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getPaginatedTenants(filter: any = {}) {
    const params = this.buildQueryParams(filter);
    const url = params
      ? `${API_BASE_URL}/tenants/list?${params}`
      : `${API_BASE_URL}/tenants/list`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getTenantById(tenantId: number | string) {
    const response = await fetch(`${API_BASE_URL}/tenants/${tenantId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getTenantSettings(
    tenantId: number | string,
  ): Promise<{ isSuccess?: boolean; message?: string; data?: TenantSettingsReadData; statusCode?: number }> {
    const response = await fetch(
      `${API_BASE_URL}/superadmin/tenants/${tenantId}/settings`,
      {
        headers: this.getAuthHeaders(),
      },
    );
    return this.handleResponse(response);
  }

  async updateTenantSettings(
    tenantId: number | string,
    payload: UpdateTenantSettingPayload,
  ): Promise<{ isSuccess?: boolean; message?: string; data?: UpdateTenantSettingResult; statusCode?: number }> {
    const sanitizedPayload: UpdateTenantSettingPayload = {
      tenantType: payload.tenantType,
      usageLimitDays: payload.usageLimitDays,
    };
    const response = await fetch(
      `${API_BASE_URL}/superadmin/tenants/${tenantId}/settings`,
      {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(sanitizedPayload),
      },
    );
    return this.handleResponse(response);
  }

  //biling 
  async initializebilling(data: any) {
    const response = await fetch(`${API_BASE_URL}/billing/initialize`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  async RedemVoucher(data: any) {
    const response = await fetch(`${API_BASE_URL}/ott-vouchers/redemption/remit`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  async verifyPayment(data: any) {
    const response = await fetch(`${API_BASE_URL}/billing/verify`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  //OTT voucher 
  async OTTRedemption(data: any) {
    const response = await fetch(`${API_BASE_URL}/ott-vouchers/redemption/check/${data}`, {

      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  //Tanenet Google Sign 
  async TanentSignUpWithGoogle(data: any) {
    const response = await fetch(`${API_BASE_URL}/tenants/google-login`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response, true);
  }

  // PUT  /api/campaigncontacts/accept
  async AcceptCampaignContacts(data: any) {
    const response = await fetch(`${API_BASE_URL}/campaigncontacts/accept?code=${data}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async OpenCampaignContacts(data: any) {
    const response = await fetch(`${API_BASE_URL}/campaigncontacts/open?code=${data}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),

    });
    return this.handleResponse(response);
  }

  async getUserManual() {
    const response = await fetch(`${API_BASE_URL}/globaldocuments/user-manual`, {
      headers: this.getAuthHeaders()
    });
    return response;
  }

  async getNDA() {
    const response = await fetch(`${API_BASE_URL}/globaldocuments/nda`, {
      headers: this.getAuthHeaders()
    });
    return response;
  }

  async createProject(data: any) {
    const response = await fetch(`${API_BASE_URL}/projects`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getProjectList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/projects/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getProjectById(id: number | string) {
    const response = await fetch(
      `${API_BASE_URL}/projects/${id}`,
      {

        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  async updateProject(id: number | string, data: any) {
    const response = await fetch(
      `${API_BASE_URL}/projects/${id}`,
      {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return this.handleResponse(response);
  }

  async deleteProject(id: number | string) {
    const response = await fetch(
      `${API_BASE_URL}/projects/${id}`,
      {
        method: "DELETE",
        headers: this.getAuthHeaders(),
      }
    );
    return this.handleResponse(response);
  }

  // Project Phases
  async createProjectPhase(data: any) {
    const response = await fetch(`${API_BASE_URL}/projectphases`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getProjectPhases() {
    const response = await fetch(`${API_BASE_URL}/projectphases`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getProjectPhaseList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/projectphases/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getProjectPhaseById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/projectphases/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateProjectPhase(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/projectphases/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteProjectPhase(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/projectphases/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateProjectPhaseStatus(
    id: number | string,
    action:
      | "submit"
      | "approve"
      | "reject"
      | "activate"
      | "hold"
      | "resume"
      | "complete"
      | "cancel"
  ) {
    const response = await fetch(
      `${API_BASE_URL}/projectphases/${id}/${action}`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
      }
    );
    return this.handleResponse(response);
  }

  async changeProjectPhaseStatus(id: number | string, data: any) {
    const response = await fetch(
      `${API_BASE_URL}/projectphases/${id}/change-status`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return this.handleResponse(response);
  }


  // Common Project Status Action
  async updateProjectStatus(
    id: number | string,
    action:
      | "submit"
      | "approve"
      | "reject"
      | "activate"
      | "hold"
      | "resume"
      | "complete"
      | "cancel"
  ) {
    const response = await fetch(
      `${API_BASE_URL}/projects/${id}/${action}`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }


  async getProjectDashboard() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response)
  }



  // Dashboard Summary Cards
  async getDashboardCards() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/cards`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Budget Trend
  async getBudgetTrend() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/budget-trend`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Job Status Distribution
  async getJobStatus() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/job-status`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Project Progress
  async getProjectProgress() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/project-progress`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Top Vendors
  async getTopVendors() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/top-vendors`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Pending Approvals
  async getPendingApprovals() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/pending-approvals`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Recent Activities
  async getRecentActivities() {
    const response = await fetch(`${API_BASE_URL}/projects/dashboard/recent-activities`, {
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // Executive Summary
  async getProjectExecutiveSummaryReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/executive-summary`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Budget
  async getProjectBudgetReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/budget`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Budget Variance
  async getProjectBudgetVarianceReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/budget-variance`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Progress
  async getProjectProgressReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/progress`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Timeline
  async getProjectTimelineReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/timeline`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Phases
  async getProjectPhaseReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/phases`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Delayed Projects
  async getProjectDelayedReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/delayed`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Upcoming Deadlines
  async getProjectUpcomingDeadlinesReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/upcoming-deadlines`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Project Managers
  async getProjectManagersReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/project-managers`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Jobs
  async getProjectJobsReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/jobs`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Vendor Performance
  async getProjectVendorPerformanceReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/vendor-performance`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Cost Analysis
  async getProjectCostAnalysisReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/cost-analysis`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Invoices
  async getProjectInvoicesReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/invoices`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Resources
  async getProjectResourcesReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/resources`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Workload
  async getProjectWorkloadReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/workload`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // Branch Summary
  async getProjectBranchSummaryReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/branch-summary`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // KPI Dashboard
  async getProjectKPIReport() {
    const response = await fetch(
      `${API_BASE_URL}/project-reports/kpi`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  private async fetchBlobChecked(url: string, fallbackError: string): Promise<Blob> {
    const response = await fetch(url, {
      headers: this.getAuthHeaders(true),
    });
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        triggerSessionExpired("/login");
      }
      throw new Error("Your session has expired. Please login again.");
    }
    if (!response.ok) {
      let errorMessage = `${fallbackError} (Status: ${response.status})`;
      try {
        const text = await response.text();
        if (text) {
          try {
            const parsed = JSON.parse(text);
            errorMessage = parsed?.message || parsed?.error || errorMessage;
          } catch {
            errorMessage = text;
          }
        }
      } catch { }
      showError(errorMessage);
      throw new Error(errorMessage);
    }
    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      const msg = "Exported file is empty.";
      showError(msg);
      throw new Error(msg);
    }
    return blob;
  }

  //export project report
  async exportReportExcel(params: any) {
    const query = params ? new URLSearchParams(params).toString() : "";
    const url = `${API_BASE_URL}/report-exports/export/excel${query ? `?${query}` : ""}`;
    return this.fetchBlobChecked(url, "Failed to export Excel report");
  }

  async exportReportPdf(params: any) {
    const query = params ? new URLSearchParams(params).toString() : "";
    const url = `${API_BASE_URL}/report-exports/export/pdf${query ? `?${query}` : ""}`;
    return this.fetchBlobChecked(url, "Failed to export PDF report");
  }

  async exportReportCsv(params?: any) {
    const query = params ? new URLSearchParams(params).toString() : "";
    const url = `${API_BASE_URL}/report-exports/export/csv${query ? `?${query}` : ""}`;
    return this.fetchBlobChecked(url, "Failed to export CSV report");
  }

  // 📊 CR-002: Job Summary Report & Export
  async getJobSummary(filter: any = {}) {
    const params = new URLSearchParams(
      Object.entries(filter).reduce((acc: any, [key, val]) => {
        if (val !== undefined && val !== null && val !== "") acc[key] = String(val);
        return acc;
      }, {})
    );
    const response = await fetch(`${API_BASE_URL}/jobs/summary?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async exportJobSummaryReport(format: "pdf" | "excel", filter: any = {}) {
    const params = new URLSearchParams(
      Object.entries(filter).reduce((acc: any, [key, val]) => {
        if (val !== undefined && val !== null && val !== "") acc[key] = String(val);
        return acc;
      }, {})
    );
    const url = `${API_BASE_URL}/jobs/summary/export/${format}?${params}`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error(`Export failed with status: ${response.status}`);
    }
    return response.blob();
  }

  // Job Report Periods (/api/settingdata/job-report-periods)
  async getJobReportPeriods() {
    const response = await fetch(
      `${API_BASE_URL}/settingdata/job-report-periods`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return this.handleResponse(response);
  }

  // Get Report Types
  async getReportTypes() {
    const response = await fetch(
      `${API_BASE_URL}/settingdata/report-types`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return this.handleResponse(response);
  }
  // Modules
  async getSettingModules() {
    const response = await fetch(
      `${API_BASE_URL}/settingdata/modules`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  async getSettingModuleTypes() {
    const response = await fetch(
      `${API_BASE_URL}/settingdata/module-types`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  async getActiveProject() {
    const response = await fetch(
      `${API_BASE_URL}/projects/active`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  async getPhaseByProjectId(projectId: any) {
    const response = await fetch(
      `${API_BASE_URL}/projectphases/by-project/${projectId}`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // ============================
  // Subscription Plan Module
  // ============================

  // Search
  async getSubscriptionPlanModuleList(params: any) {
    const response = await fetch(
      `${API_BASE_URL}/subscriptionplanmodule/search`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(params),
      }
    );

    return this.handleResponse(response);
  }


  // ==================== SLA POLICY APIS ====================
  async getSLAPolicies(filters: Record<string, any> = {}) {
    const cleanFilters: Record<string, any> = {};
    Object.keys(filters).forEach((key) => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
        cleanFilters[key] = filters[key];
      }
    });
    const params = new URLSearchParams(cleanFilters).toString();
    const url = params ? `${API_BASE_URL}/slapolicy?${params}` : `${API_BASE_URL}/slapolicy`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAPolicyById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapolicy/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createSLAPolicy(data: any) {
    const response = await fetch(`${API_BASE_URL}/slapolicy`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSLAPolicy(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/slapolicy/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteSLAPolicy(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapolicy/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateSLAPolicyStatus(id: number | string, isActive: boolean) {
    const response = await fetch(`${API_BASE_URL}/slapolicy/${id}/status?isActive=${isActive}`, {
      method: "PATCH",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getActiveSLAPolicies() {
    const response = await fetch(`${API_BASE_URL}/slapolicy/active`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAPoliciesByPriority(jobPriority: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapolicy/by-priority/${jobPriority}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAPolicyByCode(code: string) {
    const response = await fetch(`${API_BASE_URL}/slapolicy/code/${encodeURIComponent(code)}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAPolicyDashboard() {
    const response = await fetch(`${API_BASE_URL}/slapolicy/dashboard`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SLA ESCALATION APIS ====================
  async getSLAEscalationLevelsByPolicy(slaPolicyId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/policy/${slaPolicyId}/levels`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAEscalationLevelById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/level/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createSLAEscalationLevel(data: any) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/level`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSLAEscalationLevel(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/level/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteSLAEscalationLevel(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/level/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getEscalationActions() {
    const response = await fetch(`${API_BASE_URL}/settingdata/escalation-actions`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAStatusList() {
    try {
      const response = await fetch(`${API_BASE_URL}/settingdata/sla-status`, {
        headers: this.getAuthHeaders(),
      });
      if (response.ok) {
        return await this.handleResponse(response);
      }
    } catch (err) {
      console.warn("Could not fetch /settingdata/sla-status, trying fallback", err);
    }

    try {
      const fallbackResponse = await fetch(`${API_BASE_URL}/sla-status`, {
        headers: this.getAuthHeaders(),
      });
      return await this.handleResponse(fallbackResponse);
    } catch (err) {
      console.error("Error fetching SLA status list:", err);
      return [];
    }
  }

  // ==================== SLA BUSINESS CALENDAR APIS ====================
  async getActiveSLABusinessCalendars() {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/active`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLABusinessCalendars(filters: Record<string, any> = {}) {
    const cleanFilters: Record<string, any> = {};
    Object.keys(filters).forEach((key) => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
        cleanFilters[key] = filters[key];
      }
    });
    const params = new URLSearchParams(cleanFilters).toString();
    const url = params ? `${API_BASE_URL}/slabusinesscalendar?${params}` : `${API_BASE_URL}/slabusinesscalendar`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLABusinessCalendarById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createSLABusinessCalendar(data: any) {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSLABusinessCalendar(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteSLABusinessCalendar(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateSLABusinessCalendarStatus(id: number | string, isActive: boolean) {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/${id}/status?isActive=${isActive}`, {
      method: "PATCH",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async setDefaultSLABusinessCalendar(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/${id}/set-default`, {
      method: "PATCH",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getDefaultSLABusinessCalendar() {
    const response = await fetch(`${API_BASE_URL}/slabusinesscalendar/default`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SLA BUSINESS HOLIDAY APIS ====================
  async createSLABusinessHoliday(data: any) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSLABusinessHoliday(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteSLABusinessHoliday(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLABusinessHolidayById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateSLABusinessHolidayStatus(id: number | string, isActive: boolean) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday/${id}/status?isActive=${isActive}`, {
      method: "PATCH",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLABusinessHolidaysByCalendar(businessCalendarId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday/calendar/${businessCalendarId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getActiveSLABusinessHolidaysByCalendar(businessCalendarId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slabusinessholiday/calendar/${businessCalendarId}/active`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SLA ESCALATION PROCESS APIS ====================
  async processSLAEscalationInstance(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/instance/${slaInstanceId}/process`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async processDueSLAEscalation() {
    const response = await fetch(`${API_BASE_URL}/slaescalation/process-due`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAEscalationHistory(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slaescalation/instance/${slaInstanceId}/history`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SLA INSTANCE APIS ====================
  async startSLAInstance(data: any) {
    const response = await fetch(`${API_BASE_URL}/slainstance/start`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async completeSLAResponse(data: { slaInstanceId: number | string; completedAt?: string }) {
    const response = await fetch(`${API_BASE_URL}/slainstance/complete-response`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async pauseSLAInstance(data: { slaInstanceId: number | string; reason?: string }) {
    const response = await fetch(`${API_BASE_URL}/slainstance/pause`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async resumeSLAInstance(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slainstance/resume/${slaInstanceId}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async resolveSLAInstance(data: { slaInstanceId: number | string; resolvedAt?: string }) {
    const response = await fetch(`${API_BASE_URL}/slainstance/resolve`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async cancelSLAInstance(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slainstance/cancel/${slaInstanceId}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAInstances(filters: Record<string, any> = {}) {
    const cleanFilters: Record<string, any> = {};
    Object.keys(filters).forEach((key) => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== "") {
        cleanFilters[key] = filters[key];
      }
    });
    const params = new URLSearchParams(cleanFilters).toString();
    const url = params ? `${API_BASE_URL}/slainstance?${params}` : `${API_BASE_URL}/slainstance`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAInstanceById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slainstance/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAInstancesByEntity(entityType: string, entityId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slainstance/entity?entityType=${encodeURIComponent(entityType)}&entityId=${entityId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getActiveSLAInstanceByEntity(entityType: string, entityId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slainstance/entity/active?entityType=${encodeURIComponent(entityType)}&entityId=${entityId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getBreachedSLAInstances() {
    const response = await fetch(`${API_BASE_URL}/slainstance/breached`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SLA PAUSE APIS ====================
  async getSLAPauseById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapause/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSLAPauseByInstance(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapause/instance/${slaInstanceId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getActiveSLAPauseByInstance(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapause/instance/${slaInstanceId}/active`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getTotalPauseMinutesByInstance(slaInstanceId: number | string) {
    const response = await fetch(`${API_BASE_URL}/slapause/instance/${slaInstanceId}/total-minutes`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SUBSCRIPTION PLAN MODULE (ADD-ONS) ====================
  async createSubscriptionPlanModule(data: any) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSubscriptionPlanModule(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteSubscriptionPlanModule(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionPlanModuleById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateSubscriptionPlanModuleStatus(id: number | string, isActive: boolean) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/${id}/status?isActive=${isActive}`, {
      method: "PATCH",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async searchSubscriptionPlanModules(filter: any = {}) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/search`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(filter),
    });
    return this.handleResponse(response);
  }

  async getActiveSubscriptionPlanModules() {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/active`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionPlanModuleByCode(code: string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/code/${encodeURIComponent(code)}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionPlanModuleByType(moduleType: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/module-type/${moduleType}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionPlanModuleDashboard() {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanmodule/dashboard`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SUBSCRIPTION PLAN PHRASE (FEATURE TREE) ====================
  async createSubscriptionPlanPhrase(data: any[]) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanphrase`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionPlanPhrases(planId?: number | string) {
    const url = planId ? `${API_BASE_URL}/subscriptionplanphrase?planId=${planId}` : `${API_BASE_URL}/subscriptionplanphrase`;
    const response = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateSubscriptionPlanPhrase(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanphrase/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteSubscriptionPlanPhrase(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanphrase/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionPlanPhraseTree(planId: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionplanphrase/tree/${planId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== SUBSCRIPTION MODULE USAGE (CONSUMPTION & TRACKING) ====================
  async consumeSubscriptionModuleUsage(data: { customerAddonSubscriptionId: number; quantity: number; notes?: string }) {
    const response = await fetch(`${API_BASE_URL}/subscriptionmoduleusage/consume`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async searchSubscriptionModuleUsage(filter: any = {}) {
    const response = await fetch(`${API_BASE_URL}/subscriptionmoduleusage/search`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(filter),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionModuleUsageById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionmoduleusage/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionModuleUsageBySubscription(customerAddonSubscriptionId: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionmoduleusage/subscription/${customerAddonSubscriptionId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getLatestSubscriptionModuleUsage(customerAddonSubscriptionId: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionmoduleusage/subscription/${customerAddonSubscriptionId}/latest`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getSubscriptionModuleUsageSummary(customerAddonSubscriptionId: number | string) {
    const response = await fetch(`${API_BASE_URL}/subscriptionmoduleusage/summary/${customerAddonSubscriptionId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  // ==================== CUSTOMER ADD-ON SUBSCRIPTIONS ====================
  async purchaseCustomerAddonSubscription(data: { customerId: number; userType: number; subscriptionPlanModuleId: number; paymentReference?: string | null }) {
    const response = await fetch(`${API_BASE_URL}/customeraddonsubscription/purchase`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getCustomerAddonSubscriptions(customerId: number | string, userType: number | string = 6) {
    const response = await fetch(`${API_BASE_URL}/customeraddonsubscription/customer/${customerId}/${userType}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async renewCustomerAddonSubscription(data: { id: number; paymentReference?: string | null }) {
    const response = await fetch(`${API_BASE_URL}/customeraddonsubscription/renew`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async cancelCustomerAddonSubscription(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/customeraddonsubscription/cancel`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ id }),
    });
    return this.handleResponse(response);
  }

  // ==================== JOB COMPLETION REPORTS ====================
  private async handleDownloadReportResponse(response: Response, defaultFileName: string) {
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        triggerSessionExpired("/login");
      }
      throw new Error("Your session has expired. Please login again.");
    }

    if (!response.ok) {
      let errorMessage = `Failed to download completion report (Status: ${response.status})`;
      try {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errJson = await response.json();
          errorMessage = errJson.message || errJson.error || errorMessage;
        } else {
          const errText = await response.text();
          if (errText) {
            try {
              const parsed = JSON.parse(errText);
              errorMessage = parsed.message || parsed.error || errText;
            } catch {
              errorMessage = errText;
            }
          }
        }
      } catch { }
      showError(errorMessage);
      throw new Error(errorMessage);
    }

    let fileName = defaultFileName;
    const disposition = response.headers.get("content-disposition");
    if (disposition) {
      const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
      const normalMatch = disposition.match(/filename="?([^";]+)"?/i);
      const rawName = utf8Match ? decodeURIComponent(utf8Match[1]) : (normalMatch ? normalMatch[1] : null);
      if (rawName) {
        fileName = rawName.replace(/^["']|["']$/g, "").trim();
      }
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    const blob = await response.blob();
    let finalBlob = blob;
    let finalFileName = fileName;

    if (!contentType.includes("application/pdf")) {
      try {
        const text = await blob.text();
        const trimmed = text.trim();

        if (trimmed.startsWith("JVBERi0") || trimmed.startsWith("data:application/pdf;base64,")) {
          const cleanBase64 = trimmed.replace(/^data:application\/pdf;base64,/, "");
          const binary = atob(cleanBase64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          finalBlob = new Blob([bytes], { type: "application/pdf" });
          if (!finalFileName.toLowerCase().endsWith(".pdf")) {
            finalFileName = finalFileName.replace(/\.[^/.]+$/, "") + ".pdf";
          }
        } else if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
          let parsedJson: any = null;
          try {
            parsedJson = JSON.parse(trimmed);
          } catch { }

          if (parsedJson) {
            const base64Data = parsedJson.imageBase64 || parsedJson.fileBase64 || parsedJson.base64 || parsedJson.data || parsedJson.content;
            const reportUrl = parsedJson.url || parsedJson.fileUrl || parsedJson.pdfUrl || parsedJson.reportUrl;

            if (typeof base64Data === "string" && (base64Data.startsWith("JVBERi0") || base64Data.startsWith("data:application/pdf;base64,"))) {
              const cleanBase64 = base64Data.replace(/^data:application\/pdf;base64,/, "");
              const binary = atob(cleanBase64);
              const bytes = new Uint8Array(binary.length);
              for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
              }
              finalBlob = new Blob([bytes], { type: "application/pdf" });
              if (!finalFileName.toLowerCase().endsWith(".pdf")) {
                finalFileName = finalFileName.replace(/\.[^/.]+$/, "") + ".pdf";
              }
            } else if (typeof reportUrl === "string" && reportUrl.startsWith("http")) {
              const remoteRes = await fetch(reportUrl);
              if (!remoteRes.ok) {
                throw new Error(`Failed to fetch completion report PDF (Status: ${remoteRes.status})`);
              }
              finalBlob = await remoteRes.blob();
            } else if (parsedJson.isSuccess === false || parsedJson.error || parsedJson.message) {
              const errMsg = parsedJson.message || parsedJson.error || "Completion report is not available.";
              showError(errMsg);
              throw new Error(errMsg);
            }
          }
        } else if (trimmed.startsWith("%PDF-")) {
          finalBlob = new Blob([text], { type: "application/pdf" });
          if (!finalFileName.toLowerCase().endsWith(".pdf")) {
            finalFileName = finalFileName.replace(/\.[^/.]+$/, "") + ".pdf";
          }
        } else if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
          finalBlob = new Blob([text], { type: "text/html" });
          if (!finalFileName.toLowerCase().endsWith(".html")) {
            finalFileName = finalFileName.replace(/\.[^/.]+$/, "") + ".html";
          }
        } else {
          if (!finalFileName.includes(".")) {
            finalFileName += ".pdf";
          }
        }
      } catch {
        // Fall back to original blob
      }
    }

    if (contentType.includes("application/pdf") && !finalFileName.toLowerCase().endsWith(".pdf")) {
      finalFileName += ".pdf";
    }

    return { blob: finalBlob, fileName: finalFileName };
  }

  async downloadJobCompletionReport(jobId: number | string) {
    const token = localStorage.getItem("authToken") || localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/completion-report`, {
      method: "GET",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        Accept: "application/pdf, text/plain, application/octet-stream, */*",
      },
    });
    return this.handleDownloadReportResponse(response, `Job_${jobId}_Completion_Report.pdf`);
  }

  async downloadCustomJobCompletionReport(jobId: number | string, data: JobCompletionReportPayload) {
    const token = localStorage.getItem("authToken") || localStorage.getItem("token");
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/completion-report`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        Accept: "application/pdf, text/plain, application/octet-stream, */*",
      },
      body: JSON.stringify(data),
    });
    return this.handleDownloadReportResponse(response, `Job_${jobId}_Completion_Report.pdf`);
  }

  // Load saved customization for the job (/api/jobs/{jobId}/completion-report/custom-data)
  async getJobCompletionReportCustomData(
    jobId: number | string
  ): Promise<JobCompletionReportCustomDataResponse | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/completion-report/custom-data`, {
        method: "GET",
        headers: {
          ...this.getAuthHeaders(true),
          Accept: "application/json, text/plain, */*",
        },
      });

      if (response.ok) {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          return await response.json();
        }
        const text = await response.text();
        if (text) {
          try {
            return JSON.parse(text);
          } catch {
            return null;
          }
        }
        return null;
      }

      if (response.status === 404) {
        return null;
      }

      return this.handleResponse(response);
    } catch (err) {
      console.warn("Failed to load saved custom completion report data:", err);
      return null;
    }
  }

  // Save/replace custom report data (/api/jobs/{jobId}/completion-report/custom-data)
  async saveJobCompletionReportCustomData(
    jobId: number | string,
    data: JobCompletionReportPayload
  ): Promise<JobCompletionReportCustomDataResponse> {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/completion-report/custom-data`, {
      method: "PUT",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      if (text) {
        try {
          return JSON.parse(text);
        } catch {
          return { isSuccess: true, message: text, data } as any;
        }
      }
      return { isSuccess: true, data } as any;
    }

    return this.handleResponse(response);
  }


  // ==================== AI ASSISTANT & RAG APIS ====================
  async postAiChat(payload: { conversationId?: number | null; message: string }): Promise<AiChatResponse> {
    const body: any = { message: payload.message };
    if (payload.conversationId && payload.conversationId > 0) {
      body.conversationId = payload.conversationId;
    }
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      if (text) {
        try {
          return JSON.parse(text);
        } catch {
          return { isSuccess: true, message: "Success", data: text, statusCode: 200 };
        }
      }
      return { isSuccess: true, data: "", statusCode: 200 };
    }

    return this.handleResponse(response);
  }

  async getAiConversations(page: number = 1, pageSize: number = 20): Promise<{ isSuccess?: boolean; data?: AiConversation[]; items?: AiConversation[] } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/conversations?page=${page}&pageSize=${pageSize}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { isSuccess: true, data: [] };
      }
    }

    return this.handleResponse(response);
  }

  async getAiConversationMessages(id: number | string, page: number = 1, pageSize: number = 50): Promise<{ isSuccess?: boolean; data?: AiMessage[]; items?: AiMessage[] } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/conversations/${id}/messages?page=${page}&pageSize=${pageSize}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { isSuccess: true, data: [] };
      }
    }

    return this.handleResponse(response);
  }

  async deleteAiConversation(id: number | string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/conversations/${id}`, {
      method: "DELETE",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      return { isSuccess: true };
    }

    return this.handleResponse(response);
  }

  async getAiTenantSettings(tenantId?: number | string | null): Promise<any> {
    const query = tenantId ? `?tenantId=${tenantId}` : "";
    const response = await fetch(`${API_BASE_URL}/ai/settings/tenant${query}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { isSuccess: true, data: null };
      }
    }

    return this.handleResponse(response);
  }

  async updateAiTenantSettings(
    tenantId: number | string | null | undefined,
    data: { isEnabled: boolean; monthlyRequestLimit: number; maxRequestsPerMinute: number }
  ): Promise<any> {
    const query = tenantId ? `?tenantId=${tenantId}` : "";
    const response = await fetch(`${API_BASE_URL}/ai/settings/tenant${query}`, {
      method: "PUT",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      return { isSuccess: true };
    }

    return this.handleResponse(response);
  }

  async getAiUsage(tenantId?: number | string | null): Promise<any> {
    const query = tenantId ? `?tenantId=${tenantId}` : "";
    const response = await fetch(`${API_BASE_URL}/ai/usage${query}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { isSuccess: true, data: null };
      }
    }

    return this.handleResponse(response);
  }

  // ==================== AI BILLING & WALLET APIS ====================
  async getAiBillingPlans(): Promise<{ isSuccess?: boolean; data?: AiPlan[] } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/plans`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: [] }; }
    }
    return this.handleResponse(response);
  }

  async subscribeAiPlan(data: { planId: number; idempotencyKey?: string }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/subscriptions`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: null }; }
    }
    return this.handleResponse(response);
  }

  async topUpAiWallet(data: { amount: number; idempotencyKey?: string }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/top-ups`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: null }; }
    }
    return this.handleResponse(response);
  }

  async getAiWallet(): Promise<{ isSuccess?: boolean; data?: AiWallet } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/wallet`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: null }; }
    }
    return this.handleResponse(response);
  }

  async getAiSubscription(): Promise<{ isSuccess?: boolean; data?: AiSubscription } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/subscription`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: null }; }
    }
    return this.handleResponse(response);
  }

  async cancelAiSubscription(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/subscription/cancel`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify({}),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      return { isSuccess: true };
    }
    return this.handleResponse(response);
  }

  async getAiLedger(page: number = 1, pageSize: number = 50): Promise<{ isSuccess?: boolean; data?: AiLedgerEntry[]; items?: AiLedgerEntry[] } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/ledger?page=${page}&pageSize=${pageSize}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: [] }; }
    }
    return this.handleResponse(response);
  }

  async getAiBillingUsage(page: number = 1, pageSize: number = 50): Promise<{ isSuccess?: boolean; data?: AiBillingUsageEntry[]; items?: AiBillingUsageEntry[] } | any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/usage?page=${page}&pageSize=${pageSize}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: [] }; }
    }
    return this.handleResponse(response);
  }

  // ==================== AI BILLING ADMIN APIS ====================
  async getAiTenantBillingUsage(tenantId: number | string, page: number = 1, pageSize: number = 50): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/admin/tenants/${tenantId}/usage?page=${page}&pageSize=${pageSize}`, {
      method: "GET",
      headers: {
        ...this.getAuthHeaders(true),
        Accept: "application/json, text/plain, */*",
      },
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      const text = await response.text();
      try { return JSON.parse(text); } catch { return { isSuccess: true, data: [] }; }
    }
    return this.handleResponse(response);
  }

  async reconcileAiUsage(tenantId: number | string, usageId: number | string, data: { reason: string; action?: string }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/admin/tenants/${tenantId}/usage/${usageId}/reconcile`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      return { isSuccess: true };
    }
    return this.handleResponse(response);
  }

  async createAiBillingPlan(data: Partial<AiPlan>): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/admin/plans`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      return { isSuccess: true };
    }
    return this.handleResponse(response);
  }

  async createAiRateCard(data: Partial<AiRateCard>): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/ai/billing/admin/rate-cards`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(false),
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        return await response.json();
      }
      return { isSuccess: true };
    }
    return this.handleResponse(response);
  }
}
export const apiService = new ApiService();

export const triggerDownloadBlob = async (blob: Blob, fileName: string) => {
  await triggerDownload(blob, fileName);
};

export const previewBlobInNewTab = async (blob: Blob, fileName?: string) => {
  await previewBlobFile(blob, fileName || "Report_Preview.pdf");
};

