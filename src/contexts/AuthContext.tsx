import React, { createContext, useContext, useState, useEffect } from "react";
import { apiService } from "../services/api";
import { showError, showSuccess } from "../services/toast";
import { useNavigate } from "react-router-dom";
import { clearAuthSession, getAuthSession, saveAuthSession } from "../services/mobileStorage";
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


  // const { i18n } = useTranslation();
  const login = async (
    email: string,
    password: string,
    rememberMe = false,
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.login(email, password, rememberMe);

      if (response.statusCode === 200) {
        const { token, user } = response.data;

        const userData: User = {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          userRoleName: user.userRoleName,
          vendorId: user?.vendorId,
          clientId: user?.clientId,
          vendorType: user?.vendorType,
          profileImage: user?.profileImage,
          currencySymbol: user?.baseCurrencySymbol,
          currency: user?.currency,
          currentConversionRate: user?.currentConversionRate,
          MainCurrencySymbol: user?.currencySymbol,
          customerId: user?.customerId,
          displayName: user?.displayName,
          displayEmail: user?.displayEmail,
          displayDesignation: user?.displayDesignation,
          displayLogoUrl: user?.displayLogoUrl,
          displayCustomLogoUrl: user?.displayCustomLogoUrl,
          displayDarkLogoUrl: user?.displayDarkLogoUrl,
          token: token,
          tenantId: user?.tenantId,
          preferredLanguage: user?.preferredLanguage,
          userTypeName:user?.userTypeName,
          SuperAdminMode: user.userRoleName === "SuperAdmin" ? true : false,
          planDaysLeft: user.userRoleName === "SuperAdmin" ? true : user?.planDaysLeft,
          isPlanActive: user.userRoleName === "SuperAdmin" ? 1000000 : user?.isPlanActive,


        };

        setUser(userData);

        // i18n.changeLanguage(user?.preferredLanguage ? user?.preferredLanguage : "en");

        // Inside login success handling
        await saveAuthSession(token, userData);

        // Pick route by role
        const route = roleRoutes[user.userRoleName] || "/"; // fallback route
        Navigate(route);

        return true;
        return true;
      } else {
        // Show error if status code is not 200
        showSuccess(
          response.message || "Login failed. Please check your credentials.",
        );
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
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
        const { token, user } = response.data;
        const userData: User = {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          userRoleName: user.userRoleName,
          vendorId: user?.vendorId,
          clientId: user?.clientId,
          vendorType: user?.vendorType,
          profileImage: user?.profileImage,
          currencySymbol: user?.baseCurrencySymbol,
          currency: user?.currency,
          currentConversionRate: user?.currentConversionRate,
          MainCurrencySymbol: user?.currencySymbol,
          customerId: user?.customerId,
          displayName: user?.displayName,
          displayEmail: user?.displayEmail,
          displayDesignation: user?.displayDesignation,
          displayLogoUrl: user?.displayLogoUrl,
          displayCustomLogoUrl: user?.displayCustomLogoUrl,
          displayDarkLogoUrl: user?.displayDarkLogoUrl,
          token: token,
                    userTypeName:user?.userTypeName,

          tenantId: user?.tenantId,
          preferredLanguage: user?.preferredLanguage,
          SuperAdminMode: user.userRoleName === "SuperAdmin" ? true : false,
          planDaysLeft: user.userRoleName === "SuperAdmin" ? true : user?.planDaysLeft,
          isPlanActive: user.userRoleName === "SuperAdmin" ? 1000000 : user?.isPlanActive,


        };

        setUser(userData);
        // Inside login success handling
        // i18n.changeLanguage(user?.preferredLanguage ? user?.preferredLanguage : "en");

        await saveAuthSession(token, userData);

        // Pick route by role
        const route = roleRoutes[user.userRoleName] || "/"; // fallback route
        Navigate(route);

        return true;
        return true;
      } else {
        // Show error if status code is not 200
        showSuccess(
          response.message || "Login failed. Please check your credentials.",
        );
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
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
        const { token, user } = response.data;
        const userData: User = {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          userRoleName: user.userRoleName,
          vendorId: user?.vendorId,
          clientId: user?.clientId,
          vendorType: user?.vendorType,
          profileImage: user?.profileImage,
          currencySymbol: user?.baseCurrencySymbol,
          currency: user?.currency,
          currentConversionRate: user?.currentConversionRate,
          MainCurrencySymbol: user?.currencySymbol,
          customerId: user?.customerId,
          displayName: user?.displayName,
          displayEmail: user?.displayEmail,
          displayDesignation: user?.displayDesignation,
          displayLogoUrl: user?.displayLogoUrl,
          displayCustomLogoUrl: user?.displayCustomLogoUrl,
          displayDarkLogoUrl: user?.displayDarkLogoUrl,
          token: token,
          tenantId: user?.tenantId,
                    userTypeName:user?.userTypeName,

          preferredLanguage: user?.preferredLanguage,
          SuperAdminMode: user.userRoleName === "SuperAdmin" ? true : false,
          planDaysLeft: user.userRoleName === "SuperAdmin" ? true : user?.planDaysLeft,
          isPlanActive: user.userRoleName === "SuperAdmin" ? 1000000 : user?.isPlanActive
        };

        setUser(userData);
        // Inside login success handling

        // i18n.changeLanguage(user?.preferredLanguage ? user?.preferredLanguage : "en");

        await saveAuthSession(token, userData);

        // Pick route by role
        const route = roleRoutes[user.userRoleName] || "/"; // fallback route
        Navigate(route);

        return true;
        return true;
      } else {
        // Show error if status code is not 200
        showSuccess(
          response.message || "Login failed. Please check your credentials.",
        );
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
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
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
