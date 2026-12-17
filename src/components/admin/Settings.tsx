import React, { useEffect, useState } from "react";
import {
  Settings,
  User,
  Bell,
  Shield,
  Building2,
  Save,
  Eye,
  EyeOff,
  Upload,
  Mail,
  Phone,
  MapPin,
  MonitorCheck,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import LogoutModal from "../Model/LogoutModel";
import { Skeleton } from "../../services/Skeleton";

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const [loadingProfile, setLoadinProfile] = useState(false);
  const [loadingSecurity, setLoadingSecurity] = useState(false);

  const ProfileTabSkeleton = () => {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* First Name */}
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-11 w-full" />
          </div>

          {/* Last Name */}
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-11 w-full" />
          </div>

          {/* Phone */}
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Skeleton className="h-10 w-36" />
        </div>
      </div>
    );
  };

  const DisplaySettingSkeleton = () => {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Logo Section */}
          <div className="flex items-center gap-6">
            <Skeleton className="w-24 h-24 rounded-full" />

            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-9 w-32" />
            </div>
          </div>

          {/* Display Name */}
          <div>
            <Skeleton className="h-4 w-28 mb-2" />
            <Skeleton className="h-11 w-full" />
          </div>

          {/* Designation */}
          <div>
            <Skeleton className="h-4 w-36 mb-2" />
            <Skeleton className="h-11 w-full" />
          </div>

          {/* Email */}
          <div>
            <Skeleton className="h-4 w-28 mb-2" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Skeleton className="h-10 w-40" />
        </div>
      </div>
    );
  };
  const SecurityTabSkeleton = () => {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Change Password */}
        <div>
          <Skeleton className="h-5 w-40 mb-4" />

          <div className="space-y-4">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>

        {/* 2FA */}
        <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <div className="space-y-2">
            <Skeleton className="h-4 w-52" />
            <Skeleton className="h-3 w-64" />
          </div>
          <Skeleton className="h-5 w-10 rounded-full" />
        </div>

        {/* Update Button */}
        <div className="flex justify-end">
          <Skeleton className="h-10 w-44" />
        </div>
      </div>
    );
  };
  const allTabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "display", name: "Display Setting", icon: MonitorCheck },
    // { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: "security", name: "Security", icon: Shield },
  ];

  const isAdminSettingsRole =
    user?.userRoleName === "SuperAdmin" ||
    user?.userRoleName === "TenantAdmin" ||
    Boolean(user?.SuperAdminMode);

  const tabs = isAdminSettingsRole
    ? allTabs
    : allTabs.filter((t) => t.id === "profile" || t.id === "security");

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    position: "",
    bio: "",
  });
  const [displayData, setDisplayData] = useState({
    display_name: "",
    display_Designation: "",
    display_Email: "",

    display_Logo: null,
    display_Logo_Preview: "",

    display_DarkLogo: null,
    display_DarkLogo_Preview: "",

    display_CustomLogo: null,
    display_CustomLogo_Preview: "",
  });

  const userDetailbyId = async () => {
    setLoadinProfile(true);
    try {
      // fetch latest user details
      const response = await apiService.getUserById(user?.id);
      const data = response?.data ?? user;

      // get old userData from localStorage
      const existingUser = JSON.parse(localStorage.getItem("userData")) || {};

      // merge old userData + new API data
      const updatedUser = {
        ...existingUser, // keep previous values
        ...data, // overwrite only what API gives
      };

      // save back
      localStorage.setItem("userData", JSON.stringify(updatedUser));
      setProfileData(data);
      setLoadinProfile(false);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      setLoadinProfile(false);
    }
  };

  const DisplaySettingByuserId = async () => {
    setLoading(true);
    try {
      const response = await apiService.DisplaySetting(Number(user?.id));
      const data = response?.data ?? user;

      setDisplayData({
        display_Designation: data?.displayDesignation,
        display_Email: data?.displayEmail,
        display_Logo_Preview: data?.displayLogoUrl,
        display_name: data?.displayName,
        display_DarkLogo_Preview: data?.displayDarkLogoUrl,
        display_CustomLogo_Preview: data?.displayCustomLogoUrl,
        id: data?.id,
      });
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      setLoading(false);
    }
  };

  const [companyData, setCompanyData] = useState();

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    jobAssignments: true,
    jobUpdates: true,
    teamUpdates: false,
    systemAlerts: true,
  });

  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: false,
  });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      showError("User not found");
      return;
    }
    setLoadinProfile(true);
    try {
      const formData = new FormData();

      formData.append("FirstName", profileData.firstName);
      formData.append("LastName", profileData.lastName);
      formData.append("Phone", profileData.phone);

      const response = await apiService.updateUserProfile(user.id, formData);

      if (response?.statusCode === 200) {
        showSuccess("Profile updated successfully!");
        userDetailbyId();
      } else {
        showError(response?.message || "Error updating profile");
      }

      setLoadinProfile(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      setLoadinProfile(false);
    }
  };

  const handleDisplaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoadinProfile(true);

      const formData = new FormData();

      // text fields
      formData.append("DisplayName", displayData.display_name);
      formData.append("DisplayDesignation", displayData.display_Designation);
      formData.append("DisplayEmail", displayData.display_Email);

      // files (optional)
      if (displayData.display_Logo) {
        formData.append("DisplayLogo", displayData.display_Logo);
      }

      if (displayData.display_DarkLogo) {
        formData.append("DisplayDarkLogo", displayData.display_DarkLogo);
      }

      if (displayData.display_CustomLogo) {
        formData.append("DisplayCustomLogo", displayData.display_CustomLogo);
      }

      const response = await apiService.CreateOrUpdateDisplay(formData);

      DisplaySettingByuserId();
      console.log("Company updated:", response);
    } catch (error) {
      console.error("Error updating company:", error);
    } finally {
      setLoadinProfile(false);
    }
  };

  const handleNotificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log("Notifications updated:", notificationSettings);
      // In a real app, this would make an API call
    } catch (error) {
      console.error("Error updating notifications:", error);
    }
  };

  useEffect(() => {
    const requestedTab = location.state?.isEditable;
    if (requestedTab) {
      if (isAdminSettingsRole || requestedTab === "profile" || requestedTab === "security") {
        setActiveTab(requestedTab);
      } else {
        setActiveTab("profile");
      }
    } else if (!isAdminSettingsRole && activeTab !== "profile" && activeTab !== "security") {
      setActiveTab("profile");
    }
  }, [location.state?.isEditable, isAdminSettingsRole]);

  useEffect(() => {
    userDetailbyId();
    if (isAdminSettingsRole) {
      DisplaySettingByuserId();
    }
  }, [isAdminSettingsRole]);

  const handleSecuritySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSecurity(true);
    if (
      securityData.newPassword &&
      securityData.newPassword !== securityData.confirmPassword
    ) {
      showError("New passwords do not match");
      return;
    }

    if (securityData.newPassword && securityData.newPassword.length < 6) {
      showError("New password must be at least 6 characters long");
      return;
    }
    try {
      setLoadingSecurity(true);

      const payload = {
        currentPassword: securityData.currentPassword,
        newPassword: securityData.newPassword,
        userId: user?.id,
      };

      const response = await apiService.ChangesPassword(payload);

      if (response?.statusCode === 200) {
        setSecurityData((prev) => ({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
          twoFactorEnabled: prev.twoFactorEnabled,
        }));
        setLoadingSecurity(false);

        // show modal
        setShowLogoutModal(true);
      } else {
        showError(response?.message);
        setLoadingSecurity(false);
      }
    } catch (error) {
      console.error("Error updating security:", error);
      setLoadingSecurity(false);
    }
  };
  console.log("displayData", displayData);
  const handleAutoLogout = () => {
    // Clear session/local storage
    localStorage.clear();
    sessionStorage.clear();

    // Redirect to login
    window.location.href = "/login";
  };

  const isDisabled =
    !profileData?.firstName ||
    !profileData?.email ||
    !profileData?.phone ||
    loadingProfile;

  const renderProfileTab = () => (
    <form onSubmit={handleProfileSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            First Name
          </label>
          <input
            type="text"
            value={profileData.firstName}
            onChange={(e) =>
              setProfileData({ ...profileData, firstName: e.target.value })
            }
            className="w-full px-4 py-2 border dark:bg-gray-700 dark:text-white border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
            Last Name
          </label>
          <input
            type="text"
            value={profileData.lastName}
            onChange={(e) =>
              setProfileData({ ...profileData, lastName: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
            Phone
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="tel"
              value={profileData.phone}
              onChange={(e) =>
                setProfileData({ ...profileData, phone: e.target.value })
              }
              className="w-full pl-10 pr-4 py-2 border dark:bg-gray-700 dark:text-white border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isDisabled}
          className={`px-6 py-2 rounded-lg flex items-center text-white
    ${
      isDisabled
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700"
    }
  `}
        >
          {loadingProfile ? (
            <>
              <svg
                className="animate-spin h-5 w-5 mr-2 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
  const isDisplayDisabled =
    loading || !displayData?.display_Designation || !displayData?.display_name;

  const renderDisplaySettingTab = () => (
    <form onSubmit={handleDisplaySubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center gap-6">
            {/* Logo Preview */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full border border-gray-200 bg-white shadow-sm overflow-hidden flex items-center justify-center">
                {displayData?.display_Logo_Preview ? (
                  <img
                    src={
                      displayData?.display_Logo_Preview
                        ? displayData.display_Logo_Preview.startsWith("blob:")
                          ? displayData.display_Logo_Preview // local preview (file upload)
                          : `${BASE_URL}/${displayData.display_Logo_Preview}` // server image
                        : "/placeholder-logo.png"
                    }
                    alt="Logo Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <svg
                      className="w-6 h-6 mb-1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-xs">Upload</span>
                  </div>
                )}
              </div>

              {/* Hover Overlay */}
              <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition cursor-pointer">
                Change Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDisplayData({
                      ...displayData,
                      display_Logo_Preview: URL.createObjectURL(file),
                      display_Logo: file,
                    });
                  }}
                />
              </label>
            </div>

            {/* Info + Action */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-gray-700">Display Logo</p>
              <p className="text-xs text-gray-500">
                PNG, JPG up to 2MB. Recommended 1:1 ratio.
              </p>

              <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 cursor-pointer w-fit transition">
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDisplayData({
                      ...displayData,
                      display_Logo_Preview: URL.createObjectURL(file),
                      display_Logo: file,
                    });
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-6">
            {/* Logo Dark Preview */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full border border-gray-200 bg-white shadow-sm overflow-hidden flex items-center justify-center">
                {displayData?.display_DarkLogo_Preview ? (
                  <img
                    src={
                      displayData?.display_DarkLogo_Preview
                        ? displayData.display_DarkLogo_Preview.startsWith(
                            "blob:",
                          )
                          ? displayData.display_DarkLogo_Preview // local preview (file upload)
                          : `${BASE_URL}/${displayData.display_DarkLogo_Preview}` // server image
                        : "/placeholder-logo.png"
                    }
                    alt="Logo Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <svg
                      className="w-6 h-6 mb-1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-xs">Upload</span>
                  </div>
                )}
              </div>

              {/* Hover Overlay */}
              <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition cursor-pointer">
                Change Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDisplayData({
                      ...displayData,
                      display_DarkLogo_Preview: URL.createObjectURL(file),
                      display_DarkLogo: file,
                    });
                  }}
                />
              </label>
            </div>

            {/* Info + Action */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-gray-700">
                Display Dark Logo
              </p>
              <p className="text-xs text-gray-500">
                PNG, JPG up to 2MB. Recommended 1:1 ratio.
              </p>

              <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 cursor-pointer w-fit transition">
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDisplayData({
                      ...displayData,
                      display_DarkLogo_Preview: URL.createObjectURL(file),
                      display_DarkLogo: file,
                    });
                  }}
                />
              </label>
            </div>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-6">
            {/* Logo custome Preview */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full border border-gray-200 bg-white shadow-sm overflow-hidden flex items-center justify-center">
                {displayData?.display_CustomLogo_Preview ? (
                  <img
                    src={
                      displayData?.display_CustomLogo_Preview
                        ? displayData.display_CustomLogo_Preview.startsWith(
                            "blob:",
                          )
                          ? displayData.display_CustomLogo_Preview // local preview (file upload)
                          : `${BASE_URL}/${displayData.display_CustomLogo_Preview}` // server image
                        : "/placeholder-logo.png"
                    }
                    alt="Logo Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <svg
                      className="w-6 h-6 mb-1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-xs">Upload</span>
                  </div>
                )}
              </div>

              {/* Hover Overlay */}
              <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition cursor-pointer">
                Change Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDisplayData({
                      ...displayData,
                      display_CustomLogo_Preview: URL.createObjectURL(file),
                      display_CustomLogo: file,
                    });
                  }}
                />
              </label>
            </div>

            {/* Info + Action */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-gray-700">
                Display Custom Logo
              </p>
              <p className="text-xs text-gray-500">
                PNG, JPG up to 2MB. Recommended 1:1 ratio.
              </p>

              <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 cursor-pointer w-fit transition">
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDisplayData({
                      ...displayData,
                      display_CustomLogo_Preview: URL.createObjectURL(file),
                      display_CustomLogo: file,
                    });
                  }}
                />
              </label>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Display Name
          </label>
          <input
            type="text"
            value={displayData?.display_name}
            onChange={(e) =>
              setDisplayData({ ...displayData, display_name: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-900 focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Display Designation{" "}
          </label>
          <input
            type="text"
            value={displayData?.display_Designation}
            onChange={(e) =>
              setDisplayData({
                ...displayData,
                display_Designation: e.target.value,
              })
            }
            className="w-full dark:bg-gray-900 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Display Email
          </label>
          <input
            type="email"
            value={displayData?.display_Email}
            onChange={(e) =>
              setDisplayData({ ...displayData, display_Email: e.target.value })
            }
            className="w-full dark:bg-gray-900 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isDisplayDisabled}
          className={`px-6 py-2 rounded-lg flex items-center text-white
    ${
      isDisabled
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700"
    }
  `}
        >
          {loadingProfile ? (
            <>
              <svg
                className="animate-spin h-5 w-5 mr-2 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );

  // const renderNotificationsTab = () => (
  //   <form onSubmit={handleNotificationSubmit} className="space-y-6">
  //     <div>
  //       <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Preferences</h3>
  //       <div className="space-y-4">
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">Email Notifications</label>
  //             <p className="text-sm text-gray-500">Receive notifications via email</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.emailNotifications}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, emailNotifications: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">SMS Notifications</label>
  //             <p className="text-sm text-gray-500">Receive notifications via SMS</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.smsNotifications}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, smsNotifications: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">Push Notifications</label>
  //             <p className="text-sm text-gray-500">Receive push notifications on mobile app</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.pushNotifications}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, pushNotifications: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //       </div>
  //     </div>

  //     <div>
  //       <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Types</h3>
  //       <div className="space-y-4">
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">Job Assignments</label>
  //             <p className="text-sm text-gray-500">New job assignments and updates</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.jobAssignments}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, jobAssignments: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">Job Updates</label>
  //             <p className="text-sm text-gray-500">Status changes and progress updates</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.jobUpdates}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, jobUpdates: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">Team Updates</label>
  //             <p className="text-sm text-gray-500">Team member changes and announcements</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.teamUpdates}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, teamUpdates: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //         <div className="flex items-center justify-between">
  //           <div>
  //             <label className="text-sm font-medium text-gray-700">System Alerts</label>
  //             <p className="text-sm text-gray-500">Important system notifications and alerts</p>
  //           </div>
  //           <input
  //             type="checkbox"
  //             checked={notificationSettings.systemAlerts}
  //             onChange={(e) => setNotificationSettings({ ...notificationSettings, systemAlerts: e.target.checked })}
  //             className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
  //           />
  //         </div>
  //       </div>
  //     </div>

  //     <div className="flex justify-end">
  //       <button
  //         type="submit"
  //         className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center"
  //       >
  //         <Save className="w-4 h-4 mr-2" />
  //         Save Preferences
  //       </button>
  //     </div>
  //   </form>
  // );
  const isSecurityDisabled =
    loadingSecurity ||
    !securityData.currentPassword ||
    !securityData.newPassword ||
    !securityData.confirmPassword ||
    securityData.newPassword !== securityData.confirmPassword;

  const renderSecurityTab = () => (
    <form onSubmit={handleSecuritySubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Change Password
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={securityData.currentPassword}
                onChange={(e) =>
                  setSecurityData({
                    ...securityData,
                    currentPassword: e.target.value,
                  })
                }
                className="w-full px-4 py-2 pr-10 border border-gray-300 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={securityData.newPassword}
                onChange={(e) =>
                  setSecurityData({
                    ...securityData,
                    newPassword: e.target.value,
                  })
                }
                className="w-full px-4 py-2 pr-10 border border-gray-300  dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              value={securityData.confirmPassword}
              onChange={(e) =>
                setSecurityData({
                  ...securityData,
                  confirmPassword: e.target.value,
                })
              }
              className="w-full px-4 py-2 border border-gray-300 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Two-Factor Authentication
        </h3>
        <div className="flex items-center justify-between gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Enable Two-Factor Authentication
            </label>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Add an extra layer of security to your account
            </p>
          </div>
          <input
            type="checkbox"
            checked={securityData.twoFactorEnabled}
            onChange={(e) =>
              setSecurityData({
                ...securityData,
                twoFactorEnabled: e.target.checked,
              })
            }
            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSecurityDisabled}
          className={`px-6 py-2 rounded-lg flex items-center justify-center text-white
      ${
        isSecurityDisabled
          ? "bg-gray-400 cursor-not-allowed"
          : "bg-green-600 hover:bg-green-700"
      }
    `}
        >
          {loadingSecurity ? (
            <svg
              className="animate-spin h-5 w-5 mr-2 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {loadingSecurity ? "Updating..." : "Update Security"}
        </button>
      </div>
    </form>
  );

  return (
  <div className="w-full px-3 sm:px-6 py-4">
    {/* ================= HEADER ================= */}
    <div>
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
        Settings
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
        Manage your account and preferences
      </p>
    </div>

    {/* ================= MAIN CARD ================= */}
    <div className="mt-4 space-y-4">
      {/* ================= TABS (APK CHIPS) ================= */}
      <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2
                  px-4 py-2.5
                  rounded-2xl
                  text-sm font-medium
                  border
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-green-600 text-white border-green-600 shadow-sm"
                      : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="whitespace-nowrap">{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Logout Modal (same place) */}
        <LogoutModal
          isOpen={showLogoutModal}
          onAutoLogout={handleAutoLogout}
          delay={2000}
        />
      </div>

      {/* ================= TAB CONTENT ================= */}
      <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4 sm:p-6">
        {activeTab === "profile" &&
          (loadingProfile ? <ProfileTabSkeleton /> : renderProfileTab())}

        {isAdminSettingsRole && activeTab === "display" &&
          (loading ? <DisplaySettingSkeleton /> : renderDisplaySettingTab())}

        {activeTab === "security" &&
          (loadingSecurity ? <SecurityTabSkeleton /> : renderSecurityTab())}
      </div>
    </div>
  </div>
);

};

export default AdminSettings;
