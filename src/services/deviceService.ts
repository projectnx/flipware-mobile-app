import { Capacitor } from "@capacitor/core";
import { Device } from "@capacitor/device";
import { App } from "@capacitor/app";
import { DeviceInfoPayload } from "../types/device";

class DeviceService {
  private webSessionIdentifier: string | null = null;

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
   * Fetch live device identifier directly from the physical device without saving locally.
   */
  async getDeviceIdentifier(): Promise<string> {
    try {
      const deviceIdObj = await Device.getId();
      if (deviceIdObj?.identifier && deviceIdObj.identifier.trim()) {
        return deviceIdObj.identifier.trim();
      }
    } catch (err) {
      console.warn("Could not retrieve Capacitor device ID:", err);
    }

    // Ephemeral in-memory fallback for non-native environments without local storage persistence
    if (!Capacitor.isNativePlatform()) {
      if (!this.webSessionIdentifier) {
        this.webSessionIdentifier = `DEV-${this.generateUUID()}`;
      }
      return this.webSessionIdentifier;
    }

    return `DEV-${this.generateUUID()}`;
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
    return "Android";
  }

  /**
   * Collect live device information directly from the mobile hardware/OS without local persistence.
   */
  async getDeviceInfo(_forceRefresh = false): Promise<DeviceInfoPayload> {
    const deviceIdentifier = await this.getDeviceIdentifier();

    let brand = "Android";
    let model = "Mobile Device";
    let osName = "Android";
    let osVersion = "14";
    let appVersion = "1.0.0";

    // 1. Get live info from @capacitor/device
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

    // 2. Get live App version from @capacitor/app
    try {
      const appInfo = await App.getInfo();
      if (appInfo.version) {
        appVersion = appInfo.version;
      }
    } catch (e) {
      console.warn("Could not retrieve App info, using default version:", e);
    }

    if (brand && brand.length > 0) {
      brand = brand.charAt(0).toUpperCase() + brand.slice(1);
    }

    return {
      deviceIdentifier,
      serialNumber: null,
      imei1: null,
      imei2: null,
      deviceNumber: null,
      deviceBrand: brand || "Android",
      deviceModel: model || "Mobile Device",
      operatingSystem: osName || "Android",
      osVersion: osVersion || "14",
      appVersion: appVersion || "1.0.0",
    };
  }
}

export const deviceService = new DeviceService();
export default deviceService;
