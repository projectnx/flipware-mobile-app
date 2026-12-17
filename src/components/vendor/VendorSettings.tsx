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

export const ProfileTabSkeleton = () => (
  <div className="space-y-6">
    {/* Avatar + Upload */}
    <div className="flex items-center space-x-6">
      <Skeleton className="w-24 h-24 rounded-full" />

      <div className="space-y-2">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>

    {/* Inputs */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i}>
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>

    {/* Save Button */}
    <div className="flex justify-end">
      <Skeleton className="h-10 w-40 rounded-lg" />
    </div>
  </div>
);

export const CompanyTabSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {[1, 2].map((i) => (
        <div key={i}>
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}

      {/* Address */}
      <div className="md:col-span-2">
        <Skeleton className="h-4 w-28 mb-2" />
        <Skeleton className="h-24 w-full" />
      </div>

      {/* Description */}
      <div className="md:col-span-2">
        <Skeleton className="h-4 w-32 mb-2" />
        <Skeleton className="h-24 w-full" />
      </div>

      {/* Radio buttons */}
      <div>
        <Skeleton className="h-4 w-20 mb-4" />
        <div className="flex gap-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>

      {/* Categories */}
      <div className="md:col-span-2">
        <Skeleton className="h-4 w-40 mb-3" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>

    <div className="flex justify-end">
      <Skeleton className="h-10 w-44 rounded-lg" />
    </div>
  </div>
);

export const DisplayTabSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Logo */}
      <div className="flex items-center gap-6">
        <Skeleton className="w-24 h-24 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-44" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </div>

      {[1, 2, 3].map((i) => (
        <div key={i}>
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>

    <div className="flex justify-end">
      <Skeleton className="h-10 w-40 rounded-lg" />
    </div>
  </div>
);

export const NotificationTabSkeleton = () => (
  <div className="space-y-6">
    {[1, 2].map((section) => (
      <div key={section}>
        <Skeleton className="h-5 w-56 mb-4" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex justify-between items-center">
              <div>
                <Skeleton className="h-4 w-44 mb-1" />
                <Skeleton className="h-3 w-64" />
              </div>
              <Skeleton className="h-4 w-10 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    ))}

    <div className="flex justify-end">
      <Skeleton className="h-10 w-44 rounded-lg" />
    </div>
  </div>
);

export const SecurityTabSkeleton = () => (
  <div className="space-y-6">
    <div>
      <Skeleton className="h-5 w-40 mb-4" />
      <div className="space-y-4">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>

    <div>
      <Skeleton className="h-5 w-56 mb-4" />
      <div className="flex justify-between items-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div>
          <Skeleton className="h-4 w-48 mb-1" />
          <Skeleton className="h-3 w-64" />
        </div>
        <Skeleton className="h-4 w-10 rounded-full" />
      </div>
    </div>

    <div className="flex justify-end">
      <Skeleton className="h-10 w-44 rounded-lg" />
    </div>
  </div>
);

const VendorSettings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [categoryData, setCategory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [securityLoading, setSecurityLoading] = useState(false);
  const [loadingProfile, setLoadinProfile] = useState(false);

  const location = useLocation();
  const { user } = useAuth();

  const allTabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "display", name: "Display Setting", icon: MonitorCheck },
    { id: "company", name: "Company", icon: Building2 },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "security", name: "Security", icon: Shield },
  ];

  const isAdminSettingsRole =
    user?.userRoleName === "SuperAdmin" ||
    user?.userRoleName === "TenantAdmin" ||
    Boolean(user?.SuperAdminMode);

  const tabs = isAdminSettingsRole
    ? allTabs
    : allTabs.filter((t) => t.id === "profile" || t.id === "security");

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

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    position: "",
    bio: "",
  });

  const GetCategroiesList = async () => {
    try {
      const response = await apiService.getserviceCategories();
      setCategory(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const userDetailbyId = async () => {
    setProfileLoading(true);
    try {
      // fetch latest user details
      const response = await apiService.getUserById(user?.id);
      const data = response?.data ?? user;

      // get old userData from localStorage
      const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};

      // merge old userData + new API data
      const updatedUser = {
        ...existingUser, // keep previous values
        ...data, // overwrite only what API gives
      };

      // save back
      sessionStorage.setItem("userData", JSON.stringify(updatedUser));
      setProfileData(data);
      setProfileLoading(false);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      setProfileLoading(false);

      // alert("Error loading user details. Please try again.");
    }
  };

  const CompanyDetailbyId = async () => {
    setCompanyLoading(true);
    try {
      // fetch latest user details
      const response = await apiService.getVendorById(user?.vendorId);
      const data = response?.data ?? user;

      setCompanyData(data);
      setCompanyLoading(false);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
      setCompanyLoading(false);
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

  useEffect(() => {
    userDetailbyId();
    if (isAdminSettingsRole) {
      CompanyDetailbyId();
      GetCategroiesList();
      DisplaySettingByuserId();
    }
  }, [isAdminSettingsRole]);

  const [companyData, setCompanyData] = useState({
    name: "",
    registrationNumber: "",
    businessAddress: "",
    website: "",
    businessDescription: "",
    categories: [],
    type: 0,
  });
  console.log("companyData", companyData);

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

    try {
      setProfileLoading(true);

      const formDataData = new FormData();
      formDataData.append("FirstName", profileData.firstName);
      formDataData.append("LastName", profileData.lastName);
      formDataData.append("Phone", profileData.phone);

      // ✅ append file only if it exists
      if (profileData.profileImage instanceof File) {
        formDataData.append("ProfileImage", profileData.profileImage);
      }

      const response = await apiService.updateUserProfile(
        user.id,
        formDataData,
      );

      if (response?.statusCode === 200) {
        showSuccess("Profile updated successfully!");
        userDetailbyId();
      } else {
        showError(response?.message || "Error updating profile");
      }

      setProfileLoading(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      setProfileLoading(false);
    }
  };

  const handleDisplaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
 setLoadinProfile(true);
    try {
      const formData = new FormData();

      // text fields
      formData.append("DisplayName", displayData.display_name);
      formData.append("DisplayDesignation", displayData.display_Designation);
      formData.append("DisplayEmail", displayData.display_Email);

      // binary file (optional)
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
    }finally{
       setLoadinProfile(false);

    }
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompanyLoading(true);
    try {
      const formData = new FormData();

      // Append all fields safely (only if they exist)
      if (companyData.name) formData.append("Name", companyData.name);
      if (companyData?.contactPerson)
        formData.append("ContactPerson", companyData.contactPerson);
      if (companyData?.contactPhone)
        formData.append("ContactPhone", companyData.contactPhone);
      if (companyData?.type !== undefined)
        formData.append("Type", companyData.type);
      if (companyData?.businessAddress)
        formData.append("BusinessAddress", companyData.businessAddress);
      formData.append(
        "WebSite",
        companyData?.webSite ? companyData?.webSite : "",
      );
      formData.append("BusinessDescription", companyData.businessDescription);

      // If CompanyLogo is a File object (uploaded image)
      if (companyData?.companyLogo)
        formData.append("CompanyLogo", companyData?.companyLogo);

      // Append service categories (array of IDs)

      if (Array.isArray(companyData.categories)) {
        companyData.categories.forEach((item) => {
          // If it's an object, take its id; if it's a number, use it directly
          const categoryId = typeof item === "object" ? item.id : item;
          if (categoryId) {
            formData.append("ServiceCategories", categoryId);
          }
        });
      }

      // Call API service
      const response = await apiService.UpdateVendor(companyData.id, formData);

      if (response?.statusCode === 200 || response?.statusCode === 201) {
        console.log("Company updated:", response.data);
        showSuccess("Company information updated successfully!");
      } else {
        console.error("Unexpected response:", response);
        showError("Failed to update company information. Please try again.");
      }
      setCompanyLoading(false);
    } catch (error: any) {
      console.error("Error updating company:", error);
      setCompanyLoading(false);
    }
  };

  const handleNotificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotificationLoading(true);
    try {
      console.log("Notifications updated:", notificationSettings);
      setNotificationLoading(false);

      // In a real app, this would make an API call
    } catch (error) {
      console.error("Error updating notifications:", error);
      setNotificationLoading(false);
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

  const handleSecuritySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      setSecurityLoading(true);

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
        setSecurityLoading(false);

        // show modal
        setShowLogoutModal(true);
      } else {
        showError(response?.message);
        setSecurityLoading(false);
      }
    } catch (error) {
      console.error("Error updating security:", error);
      setSecurityLoading(false);
    }
  };

  const handleAutoLogout = () => {
    // Clear session/local storage
    localStorage.clear();
    sessionStorage.clear();

    // Redirect to login
    window.location.href = "/login";
  };

  const isProfileDisabled =
    profileLoading ||
    !profileData.firstName ||
    !profileData.lastName ||
    !profileData.phone;

  const renderProfileTab = () => (
    <form onSubmit={handleProfileSubmit} className="space-y-6">
      <div className="flex items-center space-x-6">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
          {user?.profileImage ? (
            <img
              src={
                profileData.profileImage instanceof File
                  ? URL.createObjectURL(profileData.profileImage) // newly selected image
                  : `${BASE_URL}/${user.profileImage}` // image from API
              }
              alt={user?.firstName || "User"}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span className="text-lg font-semibold text-blue-600">
              {user?.firstName?.charAt(0)}
              {user?.lastName?.charAt(0)}
            </span>
          )}
        </div>

        <div>
          <input
            type="file"
            id="profileImage"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setProfileData((prev) => ({
                  ...prev,
                  profileImage: file,
                }));
              }
            }}
          />

          <label
            htmlFor="profileImage"
            className="bg-blue-600 hover:bg-blue-700 cursor-pointer
             text-white px-4 py-2 rounded-lg flex items-center"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Photo
          </label>

          <p className="text-sm text-gray-500 mt-1">JPG, PNG up to 2MB</p>
        </div>
      </div>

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
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Last Name
          </label>
          <input
            type="text"
            value={profileData.lastName}
            onChange={(e) =>
              setProfileData({ ...profileData, lastName: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div>
        {/* <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              value={profileData.email}
              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div> */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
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
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
        {/* <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
          <input
            type="text"
            value={profileData.position}
            onChange={(e) => setProfileData({ ...profileData, position: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
          <textarea
            value={profileData.bio}
            onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div> */}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isProfileDisabled}
          className={`px-6 py-2 rounded-lg flex items-center justify-center text-white
    ${
      isProfileDisabled
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-blue-600 hover:bg-blue-700"
    }
  `}
        >
          {profileLoading ? (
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
  const isCompanyDisabled =
    companyLoading ||
    !companyData.type ||
    !companyData.categories ||
    companyData.categories.length === 0;

  const renderCompanyTab = () => (
    <form onSubmit={handleCompanySubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Company Name
          </label>
          <input
            type="text"
            disabled
            value={companyData.name}
            onChange={(e) =>
              setCompanyData({ ...companyData, name: e.target.value })
            }
            className="block w-full border border-gray-300 rounded-md px-3 py-2 
                     focus:ring-blue-500 focus:border-blue-500 
                     disabled:bg-gray-100 disabled:text-gray-400 
                     disabled:cursor-not-allowed dark:bg-gray-700 
                     disabled:dark:bg-gray-800 dark:text-gray-200"
          />
        </div>

        {/* Registration Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Registration Number
          </label>
          <input
            type="text"
            disabled
            value={companyData.registrationNumber}
            onChange={(e) =>
              setCompanyData({
                ...companyData,
                registrationNumber: e.target.value,
              })
            }
            className="block w-full border border-gray-300 rounded-md px-3 py-2 
                     focus:ring-blue-500 focus:border-blue-500 
                     disabled:bg-gray-100 disabled:text-gray-400 
                     disabled:cursor-not-allowed dark:bg-gray-700 
                     disabled:dark:bg-gray-800 dark:text-gray-200"
          />
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <textarea
              rows={3}
              disabled
              value={companyData.businessAddress}
              onChange={(e) =>
                setCompanyData({
                  ...companyData,
                  businessAddress: e.target.value,
                })
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md 
                       focus:ring-blue-500 focus:border-blue-500 
                       disabled:bg-gray-100 disabled:text-gray-400 
                       disabled:cursor-not-allowed dark:bg-gray-700 
                       disabled:dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            rows={3}
            disabled
            value={companyData.businessDescription}
            onChange={(e) =>
              setCompanyData({
                ...companyData,
                businessDescription: e.target.value,
              })
            }
            className="block w-full border border-gray-300 rounded-md px-3 py-2 
                     focus:ring-blue-500 focus:border-blue-500 
                     disabled:bg-gray-100 disabled:text-gray-400 
                     disabled:cursor-not-allowed dark:bg-gray-700 
                     disabled:dark:bg-gray-800 dark:text-gray-200"
          />
        </div>

        {/* Type */}
        <div>
          {/* Type Selection */}
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type <span className="text-red-500">*</span>
          </label>

          <div className="flex items-center gap-6 mt-3">
            {/* General */}
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="type"
                value={1}
                checked={Number(companyData?.type) === 1}
                onChange={(e) =>
                  setCompanyData({
                    ...companyData,
                    type: Number(e.target.value),
                  })
                }
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500 
                   dark:border-gray-600 dark:bg-gray-800"
              />
              <span className="text-gray-700 dark:text-gray-300">General</span>
            </label>

            {/* Municipality */}
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="type"
                value={2}
                checked={Number(companyData?.type) === 2}
                onChange={(e) =>
                  setCompanyData({
                    ...companyData,
                    type: Number(e.target.value),
                  })
                }
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500 
                   dark:border-gray-600 dark:bg-gray-800"
              />
              <span className="text-gray-700 dark:text-gray-300">
                Municipality
              </span>
            </label>
          </div>
        </div>

        {/* Service Categories */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2 mt-2">
            Service Categories <span className="text-red-500">*</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {categoryData?.map((category) => {
              const categoryIds = companyData.categories?.map((c) =>
                typeof c === "object" ? c.id : c,
              );

              const isChecked = categoryIds?.includes(category.id);

              return (
                <label
                  key={category?.id}
                  className="flex items-center p-3 border rounded-lg 
            hover:bg-gray-50 dark:hover:bg-gray-600 
            cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    name="serviceCategories"
                    value={category.id}
                    checked={isChecked}
                    onChange={(e) => {
                      let updatedCategories;

                      if (e.target.checked) {
                        updatedCategories = [
                          ...(categoryIds || []),
                          category.id,
                        ];
                      } else {
                        updatedCategories = (categoryIds || []).filter(
                          (id) => id !== category.id,
                        );
                      }

                      setCompanyData({
                        ...companyData,
                        categories: updatedCategories,
                      });
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                    {category?.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isCompanyDisabled}
          className={`px-6 py-2 rounded-lg flex items-center justify-center text-white
    ${
      isCompanyDisabled
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-blue-600 hover:bg-blue-700"
    }
  `}
        >
          {companyLoading ? (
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
       isDisplayDisabled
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
  const isNotificationDisabled = notificationLoading;

  const renderNotificationsTab = () => (
    <form onSubmit={handleNotificationSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Notification Preferences
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Email Notifications
              </label>
              <p className="text-sm text-gray-500">
                Receive notifications via email
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.emailNotifications}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  emailNotifications: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                SMS Notifications
              </label>
              <p className="text-sm text-gray-500">
                Receive notifications via SMS
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.smsNotifications}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  smsNotifications: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Push Notifications
              </label>
              <p className="text-sm text-gray-500">
                Receive push notifications on mobile app
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.pushNotifications}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  pushNotifications: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Notification Types
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Job Assignments
              </label>
              <p className="text-sm text-gray-500">
                New job assignments and updates
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.jobAssignments}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  jobAssignments: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Job Updates
              </label>
              <p className="text-sm text-gray-500">
                Status changes and progress updates
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.jobUpdates}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  jobUpdates: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Team Updates
              </label>
              <p className="text-sm text-gray-500">
                Team member changes and announcements
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.teamUpdates}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  teamUpdates: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                System Alerts
              </label>
              <p className="text-sm text-gray-500">
                Important system notifications and alerts
              </p>
            </div>
            <input
              type="checkbox"
              checked={notificationSettings.systemAlerts}
              onChange={(e) =>
                setNotificationSettings({
                  ...notificationSettings,
                  systemAlerts: e.target.checked,
                })
              }
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isNotificationDisabled}
          className={`px-6 py-2 rounded-lg flex items-center justify-center text-white
    ${
      isNotificationDisabled
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-blue-600 hover:bg-blue-700"
    }
  `}
        >
          {notificationLoading ? (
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
              Save Preferences
            </>
          )}
        </button>
      </div>
    </form>
  );
  const isSecurityDisabled =
    !securityData.currentPassword ||
    !securityData.newPassword ||
    !securityData.confirmPassword ||
    securityData.newPassword !== securityData.confirmPassword ||
    securityLoading;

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
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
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
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Two-Factor Authentication
        </h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Enable Two-Factor Authentication
            </label>
            <p className="text-sm text-gray-500">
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
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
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
        : "bg-blue-600 hover:bg-blue-700"
    }
  `}
        >
          {securityLoading ? (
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
              Update Security
            </>
          )}
        </button>
      </div>
    </form>
  );

  return (
    <div className="">
      {/* Header */}
      <div className="flex flex-col gap-1">
  <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
    Settings
  </h1>

  <p className="text-sm sm:text-base text-gray-600">
    Manage your account and preferences
  </p>
</div>


      {/* Settings Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
        {/* Tabs */}
   <div className="bg-white/70 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-sm">
  <nav
    className="
      flex gap-2 px-3 sm:px-5 py-2
      overflow-x-auto whitespace-nowrap
      scrollbar-hide
    "
  >
    {tabs.map((tab) => {
      const Icon = tab.icon;
      const isActive = activeTab === tab.id;

      return (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`
            relative flex items-center gap-2
            px-4 py-2.5
            rounded-xl
            text-sm font-medium
            transition-all duration-300
            shrink-0
            ${
              isActive
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md scale-[1.03]"
                : "text-gray-600 hover:bg-gray-100"
            }
          `}
        >
          <Icon className="w-4 h-4" />
          {tab.name}
        </button>
      );
    })}
  </nav>

  <LogoutModal
    isOpen={showLogoutModal}
    onAutoLogout={handleAutoLogout}
    delay={2000}
  />
</div>



        {/* Tab Content */}
        <div className="p-4 sm:p-6">
          {activeTab === "profile" &&
            (profileLoading ? <ProfileTabSkeleton /> : renderProfileTab())}
          {isAdminSettingsRole && activeTab === "company" &&
            (companyLoading ? <CompanyTabSkeleton /> : renderCompanyTab())}
          {isAdminSettingsRole && activeTab === "display" &&
            (loading ? <DisplayTabSkeleton /> : renderDisplaySettingTab())}
          {isAdminSettingsRole && activeTab === "notifications" &&
            (notificationLoading ? (
              <NotificationTabSkeleton />
            ) : (
              renderNotificationsTab()
            ))}
          {activeTab === "security" &&
            (securityLoading ? <SecurityTabSkeleton /> : renderSecurityTab())}
        </div>
      </div>
    </div>
  );
};

export default VendorSettings;
