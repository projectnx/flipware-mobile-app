import React, { createContext, useContext, useState, useEffect } from "react";
import { apiService } from "../services/api";
import { showError, showSuccess } from "../services/toast";
import { useNavigate } from "react-router-dom";
import { clearAuthSession, getAuthSession, saveAuthSession } from "../services/mobileStorage";
import { deviceService } from "../services/deviceService";
import type { TechnicianDevice } from "../types/device";

export interface DeviceChallengeState {
  type: "initial-register" | "different-device" | "inactive" | "pending";
  message?: string;
  email?: string;
  token?: string;
  setupToken?: string;
  user?: any;
  activeDevice?: TechnicianDevice | null;
  loginCredentials?: {
    email?: string;
    password?: string;
    mobile?: string;
    otp?: string;
    type: "password" | "mobile-otp" | "email-otp";
  };
}
interface User {
  userRoleName: string;
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  vendorId?: string;
  clientId?: string;
  vendorType?: string;
  profileImage?: string;
  currencySymbol?: string;
  currency?: string;
  currentConversionRate?: any;
  MainCurrencySymbol?: string;
  customerId?: string;
  displayName?: string;
  displayEmail?: string;
  displayDesignation?: string;
  displayLogoUrl?: string;
  displayCustomLogoUrl?: string;
  displayDarkLogoUrl?: string;
  token?: string;
  tenantId?: string;
  preferredLanguage?: string;
  userTypeName?: string;
  SuperAdminMode?: boolean;
  planDaysLeft?: any;
  isPlanActive?: any;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string,
    rememberMe?: boolean,
  ) => Promise<boolean>;
  loginWithOtp?: (email: string, otp: string) => Promise<boolean>;
  loginWithMobileOtp: (mobile: string, otp: string) => Promise<boolean>;
  loginWithEmailOtp: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: any) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  verifyOtp: (email: string, otp: string, purpose: string) => Promise<boolean>;
  resendOtp: (email: string, purpose: string) => Promise<boolean>;
  isLoading: boolean;
  deviceChallenge: DeviceChallengeState | null;
  setDeviceChallenge: (challenge: DeviceChallengeState | null) => void;
  completeTechnicianDeviceLogin: (token?: string, user?: any) => Promise<boolean>;
  cancelDeviceChallenge: () => Promise<void>;
}

export const roleRoutes: Record<string, string> = {
  SuperAdmin: "/admin",
  TenantAdmin: "/admin",
  OfficeAdmin: "/office",
  Dispatcher: "/dispatcher",
  Supervisor: "/supervisor/jobs",
  FieldTechnician: "/technician",
  Labourer: "/labour", // maybe read-only map view
  Auditor: "/auditor/jobs",
  FinanceAdmin: "/finance",
  TrainingCoordinator: "/training",
  ThirdPartyVendorAdmin: "/vendor-admin",
  VendorAdmin: "/vendor", // fallback if needed
  TeamLead: "/team-lead",
  Client: "/client/jobs",
  CallCenterSupport: "call-center-support/client",
  Customer: "/customer",
  BranchAdmin: "/branch-Admin",
  BranchManager: "/branch-Manager",
};
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deviceChallenge, setDeviceChallenge] = useState<DeviceChallengeState | null>(null);
  const Navigate = useNavigate();

  // roleRoutes.ts

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const { token, userData } = await getAuthSession();

        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          if (isMounted) {
            setUser(parsedUser);
          }
          await saveAuthSession(token, parsedUser);
        }
      } catch (error) {
        await clearAuthSession();
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const completeLoginSession = async (token: string, u: any): Promise<boolean> => {
    const userData: User = {
      id: u.id,
      email: u.email,
      role: u.role,
      firstName: u.firstName,
      lastName: u.lastName,
      isEmailVerified: u.isEmailVerified,
      isPhoneVerified: u.isPhoneVerified,
      userRoleName: u.userRoleName,
      vendorId: u?.vendorId,
      clientId: u?.clientId,
      vendorType: u?.vendorType,
      profileImage: u?.profileImage,
      currencySymbol: u?.baseCurrencySymbol,
      currency: u?.currency,
      currentConversionRate: u?.currentConversionRate,
      MainCurrencySymbol: u?.currencySymbol,
      customerId: u?.customerId,
      displayName: u?.displayName,
      displayEmail: u?.displayEmail,
      displayDesignation: u?.displayDesignation,
      displayLogoUrl: u?.displayLogoUrl,
      displayCustomLogoUrl: u?.displayCustomLogoUrl,
      displayDarkLogoUrl: u?.displayDarkLogoUrl,
      token: token,
      tenantId: u?.tenantId,
      preferredLanguage: u?.preferredLanguage,
      userTypeName: u?.userTypeName,
      SuperAdminMode: u.userRoleName === "SuperAdmin",
      planDaysLeft: u.userRoleName === "SuperAdmin" ? true : u?.planDaysLeft,
      isPlanActive: u.userRoleName === "SuperAdmin" ? 1000000 : u?.isPlanActive,
    };

    setUser(userData);
    await saveAuthSession(token, userData);
    const route = roleRoutes[u.userRoleName] || "/";
    Navigate(route);
    return true;
  };

  const handleDeviceCheck = async (
    token: string,
    u: any,
    loginEmail?: string
  ): Promise<boolean> => {
    // 1. Robust Technician Role Detection
    const roleValues = [
      u?.userRoleName,
      u?.role,
      u?.userTypeName,
      u?.userRole,
      u?.roleName,
      ...(Array.isArray(u?.roles) ? u.roles : []),
    ]
      .filter(Boolean)
      .map((r: any) => String(r).toLowerCase().replace(/[\s_-]/g, ""));

    let tokenRole = "";
    if (token) {
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          tokenRole = String(
            payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
            payload.role ||
            payload.UserRole ||
            payload.userRoleName ||
            ""
          ).toLowerCase().replace(/[\s_-]/g, "");
        }
      } catch (e) {
        // ignore jwt decode error
      }
    }

    const isTechnician =
      roleValues.some((r) => r === "fieldtechnician" || r === "technician" || r.includes("technician")) ||
      tokenRole === "fieldtechnician" ||
      tokenRole === "technician" ||
      tokenRole.includes("technician");

    console.log("[AuthContext] isTechnician check:", {
      roleValues,
      tokenRole,
      isTechnician,
    });

    // Non-technician users proceed directly to their role dashboard
    if (!isTechnician) {
      await completeLoginSession(token, u);
      return true;
    }

    // FieldTechnician user: Validate device with backend using token
    try {
      const deviceId = await deviceService.getDeviceIdentifier();
      const valRes = await apiService.technicianValidateDevice(deviceId, token);
      const valData = valRes?.data || {};
      const valMsg = String(valRes?.message || "").toLowerCase();
      const serverActiveId = valData?.activeDevice?.deviceIdentifier || valData?.deviceIdentifier;
      const isIdentifierMismatch =
        Boolean(serverActiveId && serverActiveId !== deviceId);

      if (
        valData?.isDifferentDevice ||
        valData?.differentDevice ||
        valData?.isUnregistered ||
        valData?.isValid === false ||
        valData?.isMatch === false ||
        valData?.isMatched === false ||
        valData?.deviceMatched === false ||
        valData?.isAllowed === false ||
        isIdentifierMismatch ||
        valMsg.includes("different device") ||
        valMsg.includes("another device")
      ) {
        setDeviceChallenge({
          type: "different-device",
          message:
            valRes?.message ||
            "You are attempting to log in from a different device. Your account is currently registered with another device. Please provide a reason for changing your device.",
          email: loginEmail || u?.email,
          token,
          user: u,
          activeDevice: valData?.activeDevice || null,
        });
        return false;
      } else if (
        valData?.isNoDeviceRegistered ||
        valData?.requiresRegistration ||
        valData?.requiresDeviceSetup ||
        valData?.isRegistered === false ||
        valRes?.isSuccess === false ||
        valMsg.includes("not registered") ||
        valMsg.includes("no device")
      ) {
        setDeviceChallenge({
          type: "initial-register",
          message:
            valRes?.message ||
            "Please register your device to proceed with technician authentication.",
          email: loginEmail || u?.email,
          token,
          user: u,
        });
        return false;
      } else if (valData?.isInactive) {
        setDeviceChallenge({
          type: "inactive",
          message:
            valRes?.message ||
            "Your registered device has been deactivated. Please contact your administrator.",
          email: loginEmail || u?.email,
        });
        await clearAuthSession();
        return false;
      } else if (valData?.isPending) {
        setDeviceChallenge({
          type: "pending",
          message:
            valRes?.message ||
            "A device replacement request is currently pending administrator approval.",
          email: loginEmail || u?.email,
        });
        await clearAuthSession();
        return false;
      }
    } catch (valErr: any) {
      console.warn("technicianValidateDevice check:", valErr);
      const errMsg = (valErr?.message || "").toLowerCase();
      const errData = valErr?.response?.data || valErr?.response;
      const isDiff =
        errData?.isDifferentDevice ||
        errData?.differentDevice ||
        errMsg.includes("different device") ||
        errMsg.includes("another device");
      const isUnregistered =
        errData?.isUnregistered ||
        errData?.requiresRegistration ||
        errData?.isRegistered === false ||
        errMsg.includes("not registered") ||
        errMsg.includes("no device is registered") ||
        errMsg.includes("no device") ||
        valErr?.status === 404 ||
        valErr?.statusCode === 404;
      const isInactive =
        errData?.isInactive || errMsg.includes("inactive") || errMsg.includes("deactivated");
      const isPending =
        errData?.isPending || errMsg.includes("pending");

      if (isDiff) {
        setDeviceChallenge({
          type: "different-device",
          message:
            valErr?.message ||
            "You are attempting to log in from a different device. Your account is currently registered with another device. Please provide a reason for changing your device.",
          email: loginEmail || u?.email,
          token,
          user: u,
          activeDevice: errData?.activeDevice || null,
        });
        return false;
      }

      if (isUnregistered) {
        setDeviceChallenge({
          type: "initial-register",
          message:
            valErr?.message ||
            "Please register your device to proceed with technician authentication.",
          email: loginEmail || u?.email,
          token,
          user: u,
        });
        return false;
      }

      if (isInactive) {
        setDeviceChallenge({
          type: "inactive",
          message:
            valErr?.message ||
            "Your registered device has been deactivated. Please contact your administrator.",
          email: loginEmail || u?.email,
        });
        await clearAuthSession();
        return false;
      }

      if (isPending) {
        setDeviceChallenge({
          type: "pending",
          message:
            valErr?.message ||
            "A device replacement request is currently pending administrator approval.",
          email: loginEmail || u?.email,
        });
        await clearAuthSession();
        return false;
      }

      // Default technician device challenge fallback
      setDeviceChallenge({
        type: "initial-register",
        message: valErr?.message || "Please register your device to proceed with technician authentication.",
        email: loginEmail || u?.email,
        token,
        user: u,
      });
      return false;
    }

    await completeLoginSession(token, u);
    return true;
  };

  const cancelDeviceChallenge = async (): Promise<void> => {
    setDeviceChallenge(null);
    setUser(null);
    await clearAuthSession();
  };

  const completeTechnicianDeviceLogin = async (token?: string, u?: any): Promise<boolean> => {
    const finalToken = token || deviceChallenge?.token;
    const finalUser = u || deviceChallenge?.user;
    if (finalToken && finalUser) {
      await completeLoginSession(finalToken, finalUser);
      setDeviceChallenge(null);
      return true;
    }
    setDeviceChallenge(null);
    return false;
  };

  const login = async (
    email: string,
    password: string,
    rememberMe = false,
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.login(email, password, rememberMe);

      if (response.statusCode === 200) {
        // Doc Integration Guide: Branch on data.requiresDeviceSetup
        if (response.data?.requiresDeviceSetup) {
          const setupToken = response.data.setupToken;
          const reason =
            response.data.reason ||
            response.message ||
            "Credentials verified. Complete device setup, then sign in again.";

          // Do not treat as completed application login. Do not store setup token in session.
          setDeviceChallenge({
            type: "initial-register",
            message: reason,
            email,
            token: setupToken,
            setupToken,
            user: response.data?.user || null,
            loginCredentials: {
              email,
              password,
              type: "password",
            },
          });
          return false;
        }

        const { token, user } = response.data;

        // Save session in storage immediately so subsequent calls are authorized
        await saveAuthSession(token, user);

        if (response.data?.requiresDeviceRegistration) {
          setDeviceChallenge({
            type: "initial-register",
            message: response.message || "Please register your device to continue.",
            email,
            token,
            user,
          });
          return false;
        }

        if (response.data?.isDifferentDevice || response.data?.differentDevice) {
          setDeviceChallenge({
            type: "different-device",
            message:
              response.message ||
              "You are attempting to log in from a different device. Your account is currently registered with another device. Please provide a reason for changing your device.",
            email,
            token,
            user,
            activeDevice: response.data?.activeDevice || null,
          });
          return false;
        }

        return await handleDeviceCheck(token, user, email);
      } else {
        showError(response.message || "Login failed. Please check your credentials.");
        return false;
      }
    } catch (error: any) {
      console.error("Login error:", error);
      if (error?.isDeviceChallenge) {
        const errData = error?.response?.data;
        const errMsg = error?.message || "";
        const isDiff =
          errData?.isDifferentDevice ||
          errMsg.toLowerCase().includes("different device");
        const isInactive =
          errData?.isInactive || errMsg.toLowerCase().includes("inactive");
        const isPending =
          errData?.isPending || errMsg.toLowerCase().includes("pending");

        setDeviceChallenge({
          type: isDiff
            ? "different-device"
            : isInactive
              ? "inactive"
              : isPending
                ? "pending"
                : "initial-register",
          message: errMsg,
          email,
          token: error?.response?.data?.token,
          user: error?.response?.data?.user,
          activeDevice: errData?.activeDevice || null,
        });
        return false;
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithMobileOtp = async (
    mobile: string,
    otp: string,
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.loginWithOtpByMobile(mobile, otp);

      if (response.statusCode === 200) {
        // Doc Integration Guide: Branch on data.requiresDeviceSetup
        if (response.data?.requiresDeviceSetup) {
          const setupToken = response.data.setupToken;
          const reason =
            response.data.reason ||
            response.message ||
            "Credentials verified. Complete device setup, then sign in again.";

          // Do not treat as completed application login. Do not store setup token in session.
          setDeviceChallenge({
            type: "initial-register",
            message: reason,
            email: mobile,
            token: setupToken,
            setupToken,
            user: response.data?.user || null,
            loginCredentials: {
              mobile,
              otp,
              type: "mobile-otp",
            },
          });
          return false;
        }

        const { token, user } = response.data;

        await saveAuthSession(token, user);

        if (response.data?.requiresDeviceRegistration) {
          setDeviceChallenge({
            type: "initial-register",
            message: response.message || "Please register your device to continue.",
            email: mobile,
            token,
            user,
          });
          return false;
        }

        if (response.data?.isDifferentDevice || response.data?.differentDevice) {
          setDeviceChallenge({
            type: "different-device",
            message:
              response.message ||
              "You are attempting to log in from a different device. Your account is currently registered with another device. Please provide a reason for changing your device.",
            email: mobile,
            token,
            user,
            activeDevice: response.data?.activeDevice || null,
          });
          return false;
        }

        return await handleDeviceCheck(token, user, mobile);
      } else {
        showError(response.message || "Login failed. Please check your credentials.");
        return false;
      }
    } catch (error: any) {
      console.error("Login error:", error);
      if (error?.isDeviceChallenge) {
        const errData = error?.response?.data;
        const errMsg = error?.message || "";
        const isDiff =
          errData?.isDifferentDevice ||
          errMsg.toLowerCase().includes("different device");
        const isInactive =
          errData?.isInactive || errMsg.toLowerCase().includes("inactive");
        const isPending =
          errData?.isPending || errMsg.toLowerCase().includes("pending");

        setDeviceChallenge({
          type: isDiff
            ? "different-device"
            : isInactive
              ? "inactive"
              : isPending
                ? "pending"
                : "initial-register",
          message: errMsg,
          email: mobile,
          token: error?.response?.data?.token,
          user: error?.response?.data?.user,
          activeDevice: errData?.activeDevice || null,
        });
        return false;
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithEmailOtp = async (
    email: string,
    otp: string,
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.loginWithEmailOtp(email, otp);

      if (response.statusCode === 200) {
        // Doc Integration Guide: Branch on data.requiresDeviceSetup
        if (response.data?.requiresDeviceSetup) {
          const setupToken = response.data.setupToken;
          const reason =
            response.data.reason ||
            response.message ||
            "Credentials verified. Complete device setup, then sign in again.";

          // Do not treat as completed application login. Do not store setup token in session.
          setDeviceChallenge({
            type: "initial-register",
            message: reason,
            email,
            token: setupToken,
            setupToken,
            user: response.data?.user || null,
            loginCredentials: {
              email,
              otp,
              type: "email-otp",
            },
          });
          return false;
        }

        const { token, user } = response.data;

        // Save session in storage immediately so subsequent calls are authorized
        await saveAuthSession(token, user);

        if (response.data?.requiresDeviceRegistration) {
          setDeviceChallenge({
            type: "initial-register",
            message: response.message || "Please register your device to continue.",
            email,
            token,
            user,
          });
          return false;
        }

        if (response.data?.isDifferentDevice || response.data?.differentDevice) {
          setDeviceChallenge({
            type: "different-device",
            message:
              response.message ||
              "You are attempting to log in from a different device. Your account is currently registered with another device. Please provide a reason for changing your device.",
            email,
            token,
            user,
            activeDevice: response.data?.activeDevice || null,
          });
          return false;
        }

        return await handleDeviceCheck(token, user, email);
      } else {
        showError(response.message || "Login failed. Please check your credentials.");
        return false;
      }
    } catch (error: any) {
      console.error("Login error:", error);
      if (error?.isDeviceChallenge) {
        const errData = error?.response?.data;
        const errMsg = error?.message || "";
        const isDiff =
          errData?.isDifferentDevice ||
          errMsg.toLowerCase().includes("different device");
        const isInactive =
          errData?.isInactive || errMsg.toLowerCase().includes("inactive");
        const isPending =
          errData?.isPending || errMsg.toLowerCase().includes("pending");

        setDeviceChallenge({
          type: isDiff
            ? "different-device"
            : isInactive
              ? "inactive"
              : isPending
                ? "pending"
                : "initial-register",
          message: errMsg,
          email,
          token: error?.response?.data?.token,
          user: error?.response?.data?.user,
          activeDevice: errData?.activeDevice || null,
        });
        return false;
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    clearAuthSession();
    Navigate("/login");
  };

  const register = async (userData: any): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.register(userData);
      return response.statusCode === 200;
    } catch (error) {
      console.error("Registration error:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const requestPasswordReset = async (email: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.forgotPassword(email);
      return response.statusCode === 200;
    } catch (error) {
      console.error("Password reset error:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (
    email: string,
    otp: string,
    purpose: string,
  ): Promise<boolean> => {
    try {
      const response = await apiService.verifyOtp(email, otp, purpose);
      return response.statusCode === 200;
    } catch (error) {
      console.error("OTP verification error:", error);
      return false;
    }
  };

  const resendOtp = async (
    email: string,
    purpose: string,
  ): Promise<boolean> => {
    try {
      const response = await apiService.resendOtp(email, purpose);
      return response.statusCode === 200;
    } catch (error) {
      console.error("OTP resend error:", error);
      return false;
    }
  };

  const value = {
    user,
    login,
    loginWithOtp: loginWithEmailOtp,
    loginWithMobileOtp,
    loginWithEmailOtp,
    logout,
    register,
    requestPasswordReset,
    verifyOtp,
    resendOtp,
    isLoading,
    deviceChallenge,
    setDeviceChallenge,
    completeTechnicianDeviceLogin,
    cancelDeviceChallenge,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
