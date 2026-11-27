import { Device } from "@capacitor/device";
import { App } from "@capacitor/app";
import { Preferences } from "@capacitor/preferences";
import { DeviceInfoPayload } from "../types/device";

const DEVICE_ID_KEY = "flipware_device_identifier";
const DEVICE_EXTRA_FIELDS_KEY = "flipware_device_extra_fields";

class DeviceService {
  private cachedIdentifier: string | null = null;
  private cachedDeviceInfo: DeviceInfoPayload | null = null;

  /**
   * Generates a UUID v4 fallback
   */
  private generateUUID(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Get or generate a persistent device identifier across app restarts
   */
  async getDeviceIdentifier(): Promise<string> {
    if (this.cachedIdentifier) {
      return this.cachedIdentifier;
    }

    try {
      // 1. Check persistent preferences
      const { value } = await Preferences.get({ key: DEVICE_ID_KEY });
      if (value && value.trim()) {
        this.cachedIdentifier = value.trim();
        return this.cachedIdentifier;
      }

      // 2. Fallback to localStorage
      if (typeof window !== "undefined") {
        const localId = localStorage.getItem(DEVICE_ID_KEY);
        if (localId && localId.trim()) {
          this.cachedIdentifier = localId.trim();
          await Preferences.set({ key: DEVICE_ID_KEY, value: this.cachedIdentifier });
          return this.cachedIdentifier;
        }
      }

      // 3. Try Capacitor Device plugin ID
      try {
        const deviceIdObj = await Device.getId();
        if (deviceIdObj?.identifier && deviceIdObj.identifier.trim()) {
          this.cachedIdentifier = deviceIdObj.identifier.trim();
          await Preferences.set({ key: DEVICE_ID_KEY, value: this.cachedIdentifier });
          if (typeof window !== "undefined") {
            localStorage.setItem(DEVICE_ID_KEY, this.cachedIdentifier);
          }
          return this.cachedIdentifier;
        }
      } catch (err) {
        console.warn("Could not retrieve Capacitor device ID, generating fallback:", err);
      }

      // 4. Generate persistent UUID fallback
      this.cachedIdentifier = `DEV-${this.generateUUID()}`;
      await Preferences.set({ key: DEVICE_ID_KEY, value: this.cachedIdentifier });
      if (typeof window !== "undefined") {
        localStorage.setItem(DEVICE_ID_KEY, this.cachedIdentifier);
      }
      return this.cachedIdentifier;
    } catch (e) {
      console.error("Error reading device identifier:", e);
      const fallback = `DEV-${this.generateUUID()}`;
      this.cachedIdentifier = fallback;
      return fallback;
    }
  }

  /**
   * Normalize operating system name as strictly expected by backend ("Android" or "iOS" only)
   * Backend Swagger validation pattern: ^(Android|iOS)$
   */
  private normalizeOS(os?: string, platform?: string): string {
    const raw = (os || platform || "").toLowerCase();
    if (raw.includes("ios") || raw.includes("iphone") || raw.includes("ipad")) {
      return "iOS";
    }
    return "Android"; // Default to Android (Swagger pattern: ^(Android|iOS)$)
  }

  /**
   * Retrieve extra device fields optionally entered by the user
   */
  async getStoredExtraFields(): Promise<{
    serialNumber?: string;
    imei1?: string;
    imei2?: string;
    deviceNumber?: string;
  }> {
    try {
      const { value } = await Preferences.get({ key: DEVICE_EXTRA_FIELDS_KEY });
      if (value) {
        return JSON.parse(value);
      }
      const local = typeof window !== "undefined" ? localStorage.getItem(DEVICE_EXTRA_FIELDS_KEY) : null;
      if (local) {
        return JSON.parse(local);
      }
    } catch {
      // Ignore parse errors
    }
    return {};
  }

  /**
   * Save extra optional device fields
   */
  async saveExtraFields(fields: {
    serialNumber?: string;
    imei1?: string;
    imei2?: string;
    deviceNumber?: string;
  }): Promise<void> {
    const existing = await this.getStoredExtraFields();
    const updated = { ...existing, ...fields };
    const jsonStr = JSON.stringify(updated);
    await Preferences.set({ key: DEVICE_EXTRA_FIELDS_KEY, value: jsonStr });
    if (typeof window !== "undefined") {
      localStorage.setItem(DEVICE_EXTRA_FIELDS_KEY, jsonStr);
    }
    // Invalidate cached device info
    this.cachedDeviceInfo = null;
  }

  /**
   * Collect all device information required by the API payload
   */
  async getDeviceInfo(forceRefresh = false): Promise<DeviceInfoPayload> {
    if (this.cachedDeviceInfo && !forceRefresh) {
      return this.cachedDeviceInfo;
    }

    const deviceIdentifier = await this.getDeviceIdentifier();
    const extraFields = await this.getStoredExtraFields();

    let brand = "Android";
    let model = "Mobile Device";
    let osName = "Android";
    let osVersion = "14";
    let appVersion = "1.0.0";

    // 1. Get info from @capacitor/device
    try {
      const info = await Device.getInfo();
      if (info.manufacturer && info.manufacturer !== "unknown") {
        brand = info.manufacturer;
      } else if (info.operatingSystem === "ios") {
        brand = "Apple";
      } else if (info.model && info.model.toLowerCase().includes("samsung")) {
        brand = "Samsung";
      } else if (info.model && info.model.toLowerCase().includes("pixel")) {
        brand = "Google";
      } else if (info.model && info.model.toLowerCase().includes("xiaomi")) {
        brand = "Xiaomi";
      }

      if (info.model && info.model !== "unknown") {
        model = info.model;
      }

      osName = this.normalizeOS(info.operatingSystem, info.platform);
      if (info.osVersion && info.osVersion !== "unknown") {
        osVersion = info.osVersion;
      }
    } catch (e) {
      console.warn("Could not retrieve Capacitor device info, using defaults:", e);
    }

    // 2. Get App version from @capacitor/app
    try {
      const appInfo = await App.getInfo();
      if (appInfo.version) {
        appVersion = appInfo.version;
      }
    } catch (e) {
      console.warn("Could not retrieve App info, using default version:", e);
    }

    // Capitalize brand nicely if lowercased
    if (brand && brand.length > 0) {
      brand = brand.charAt(0).toUpperCase() + brand.slice(1);
    }

    const payload: DeviceInfoPayload = {
      deviceIdentifier,
      serialNumber: extraFields.serialNumber?.trim() ? extraFields.serialNumber.trim() : null,
      imei1: extraFields.imei1?.trim() ? extraFields.imei1.trim() : null,
      imei2: extraFields.imei2?.trim() ? extraFields.imei2.trim() : null,
      deviceNumber: extraFields.deviceNumber?.trim() ? extraFields.deviceNumber.trim() : null,
      deviceBrand: brand || "Android",
      deviceModel: model || "Mobile Device",
      operatingSystem: osName || "Android",
      osVersion: osVersion || "14",
      appVersion: appVersion || "1.0.0",
    };

    this.cachedDeviceInfo = payload;
    return payload;
  }
}

export const deviceService = new DeviceService();
export default deviceService;
