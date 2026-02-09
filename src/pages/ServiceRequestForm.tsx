import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  AlertCircle,
  Menu,
  X,
  File,
  LocateFixed,
  Circle,
  PinIcon,
  MapPin,
  LucideMapPin,
  LucideMapPinned,
} from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import { apiService } from "../services/api";
import { showError, showSuccess } from "../services/toast";
import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";
import Logo from "../components/PublicLogo";
import PrivateFooter from "../components/Privatefooter";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import LocationPickerModal from "../components/Model/MaplocationModel";
import CountryCodeSelect from "../components/CountryCodeSelect";

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  documents: any[];
  jobLocation: string;
  latitude: number;
  longitude: number;
  contactCountryCode: string;
}

const RequestServicePage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [categorie, setCategory] = useState<any[]>([]);
  const [prioritie, setPriorities] = useState<any[]>([]);
  const [jobId, setJobId] = useState(null); // <-- Store JobId
  const [showModal, setShowModal] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeBranch, setActiveBranch] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    description: "",
    category: "",
    priority: "",
    documents: [],
    jobLocation: "",
    latitude: 0,
    longitude: 0,
    contactCountryCode: "",
  });
  const [mapCenter, setMapCenter] = React.useState([
    formData.latitude,
    formData.longitude,
  ]);

  const [vendor, setVendor] = useState({
    latitude: 0, // default (Indore)
    longitude: 0,
    serviceRadius: 20000, // 20 km in meters
  });

  const steps = [
    { id: 1, name: "Personal Info", description: "Basic user details" },
    { id: 2, name: "Job Info", description: "Service request details" },
    { id: 3, name: "Review", description: "Review and submit" },
  ];
  React.useEffect(() => {
    if (selectedLocation?.length) {
      setFormData({
        ...formData,
        latitude: selectedLocation[0],
        longitude: selectedLocation[1],
      });
    }
  }, [selectedLocation]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      fetch(
        `https://photon.komoot.io/reverse?lat=${formData.latitude}&lon=${formData.longitude}`,
      )
        .then((res) => res.json())
        .then((data) => {
          setFormData({
            ...formData,
            jobLocation: data.display_name || "Address not found",
          });
          setErrors((prev) => ({ ...prev, jobLocation: "" }));
        })
        .catch(() => console.log("Unable to fetch address"));
    }
  }, [formData.latitude, formData.longitude]);

  const getActiveBranchList = async () => {
    try {
      const list = await apiService.getActiveBranch(
        formData.latitude,
        formData.longitude,
      );
      setActiveBranch(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  useEffect(() => {
    if (formData.longitude && formData.latitude) {
      getActiveBranchList();
    }
  }, [formData]);

  const requestCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData((prev) => ({
            ...prev,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }));
          setErrors((prev) => ({ ...prev, latitude: "", longitude: "" }));
        },
        (err) => {
          console.error("Location error:", err);
          showError("Could not get your location.");
        },
      );
    } else {
      showError("Geolocation not supported by your browser.");
    }
  };
  console.log("mapCenter", mapCenter);
  console.log("vendor.serviceRadius", vendor.serviceRadius);

  const GetJobprioritiesList = async () => {
    try {
      const response = await apiService.getJobpriorities();
      console.log("User List:", response?.data);
      setPriorities(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetCategroiesList = async () => {
    try {
      const response = await apiService.getserviceCategories();
      console.log("User List:", response?.data);
      setCategory(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    GetJobprioritiesList();
    GetCategroiesList();
    getActiveBranchList();
  }, []);

  const validateStep = (step: number): boolean => {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,255}\.[a-zA-Z]{2,}$/;

    const phoneRegex = /^\+(?:[1-9]\d{0,3})(?:[\s-]?\d){6,19}$/;
    const newErrors: any = {};
    if (step === 1) {
      if (!formData.firstName) newErrors.firstName = "First Name is required";
      if (!formData.lastName) newErrors.lastName = "Last Name is required";
      if (!formData.email?.trim()) {
        newErrors.email = "Email is required";
      } else if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = "Enter a valid email address";
      }

      // PHONE
      if (!formData.phone?.trim()) {
        newErrors.phone = "Phone number is required";
      } else {
        // Extract only digits
        const digits = formData.phone.replace(/\D/g, "");
        if (digits.length < 10) {
          newErrors.phone = "Phone number must be at least 10 digits";
        }
      }
      if (!formData.location) newErrors.location = "Location is required";
    } else if (step === 2) {
      if (!formData.title) newErrors.title = "Job title is required";
      if (!formData.description)
        newErrors.description = "Description is required";
      if (!formData.category) newErrors.category = "Category is required";
      if (!formData.priority) newErrors.priority = "Priority is required";
      if (!formData.jobLocation)
        newErrors.jobLocation = "job Location is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) setCurrentStep((prev) => prev + 1);
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Simple fields
      formDataToSend.append("FirstName", formData.firstName || "");
      formDataToSend.append("LastName", formData.lastName || "");
      formDataToSend.append("Email", formData.email || "");
      formDataToSend.append(
        "Phone",
        `${formData?.contactCountryCode || ""}${formData?.phone?.trim() || ""}`,
      );
      formDataToSend.append("Location", formData.location || "");
      formDataToSend.append("BranchId", formData.branchId || null);
      // Job fields (all required keys)
      formDataToSend.append("Job.Title", formData.title || "");
      formDataToSend.append("Job.Description", formData.description || "");
      formDataToSend.append("Job.Location", formData.jobLocation || "");
      formDataToSend.append("Job.Latitude", formData.latitude || "");
      formDataToSend.append("Job.Longitude", formData.longitude || "");
      formDataToSend.append("Job.Priority", formData.priority || "");
      formDataToSend.append("Job.CategoryId", formData.category || "");
      // Attachments (multiple)
      if (formData.documents && formData.documents.length > 0) {
        formData.documents.forEach((file) => {
          formDataToSend.append("Attachments", file);
        });
      }
      // Call API
      const data = await apiService.createJobRequest(formDataToSend);

      setJobId(data?.message);
      setShowModal(true);
      setLoading(false);
      showSuccess(data?.message || "Service request submitted successfully");
      // navigate("/");
    } catch (error) {
      setLoading(false);
      setErrors({ general: "An error occurred. Please try again." });
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <div className="flex items-center">
                <Link to="/">
                  <Logo />
                </Link>
              </div>

              {/* Desktop Nav */}
              <nav className="hidden lg:flex space-x-6">
                <Link
                  to="/service-request"
                  className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
                >
                  Raise a Complaint
                </Link>
                <a
                  href="/#services"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Services
                </a>
                <a
                  href="/#features"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Features
                </a>
                <a
                  href="/#testimonials"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Testimonials
                </a>
                <Link
                  to="/pricing"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  to="/support"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Contact
                </Link>
              </nav>

              {/* Desktop Buttons */}
              <div className="hidden lg:flex items-center space-x-4">
                <ThemeToggle />
                <Link
                  to="/"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Home
                </Link>
                <Link
                  to="/login"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
              </div>

              <div className="lg:hidden">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="text-gray-700"
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Menu className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-white border-t border-gray-200 px-4 pt-4 pb-6 space-y-4 shadow-lg">
              <Link
                to="/service-request"
                className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
              >
                Raise a Complaint
              </Link>

              <Link
                to="/home"
                className="block text-gray-700 hover:text-blue-600"
              >
                Home
              </Link>
              <Link
                to="/login"
                className="block text-gray-700 hover:text-blue-600"
              >
                Sign In
              </Link>
            </div>
          )}
        </header>

        {/* Stepper */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {showModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
              <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full text-center">
                <h2 className="text-xl font-semibold mb-4">
                  Job Request Submitted
                </h2>

                <p className="text-lg font-bold text-blue-600">{jobId}</p>

                {/* 🔹 Note Section */}
                <div className="mt-4 border-t pt-3">
                  <p className="text-sm text-gray-600">
                    <strong>Note:</strong> Please keep this Job ID safe. You’ll
                    need it to check the job status or for future communication.
                  </p>
                </div>

                <div className="mt-6 flex justify-center gap-4">
                  <button
                    onClick={() => navigate("/")}
                    className="px-4 py-2 bg-green-600 text-white rounded"
                  >
                    Go Home
                  </button>
                </div>
              </div>
            </div>
          )}
          <LocationPickerModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onSelect={(pos) => {
              setSelectedLocation(pos);
              setModalOpen(false);
              setErrors((prev) => ({ ...prev, latitude: "", longitude: "" }));
            }}
            serviceRadius={20000}
          />
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Request a Service
            </h1>
            <p className="mt-2 text-base sm:text-lg text-gray-600 px-4">
              Submit your service request and let our trusted providers handle
              it efficiently.
            </p>
          </div>
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-0">
              {steps.map((step, index) => {
                const isCompleted = step.id < currentStep;
                const isActive = step.id === currentStep;

                return (
                  <div
                    key={step.id}
                    className="flex flex-col lg:flex-row items-start lg:items-center w-full lg:flex-1 relative"
                  >
                    {/* MOBILE — PREMIUM */}
                    <div className="lg:hidden flex gap-4 w-full">
                      {/* Timeline */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold shadow-md
                  ${isCompleted && "bg-green-600 text-white"}
                  ${isActive && "bg-blue-600 text-white"}
                  ${!isCompleted && !isActive && "bg-gray-200 text-gray-500"}
                `}
                        >
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            step.id
                          )}
                        </div>

                        {index < steps.length - 1 && (
                          <div
                            className={`w-0.5 h-10 mt-1 rounded-full
                    ${isCompleted ? "bg-green-600" : "bg-gray-300"}
                  `}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div
                        className={`flex-1 rounded-xl border p-3 shadow-sm
                ${isActive ? "border-blue-500 bg-blue-50" : "bg-white"}
              `}
                      >
                        <p className="text-sm font-semibold text-gray-900">
                          {step.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    {/* DESKTOP — SAME AS YOUR ORIGINAL */}
                    <div className="hidden lg:flex flex-col lg:flex-row items-center w-full relative">
                      <div className="flex flex-col items-center z-10">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                  ${isCompleted && "bg-green-600 text-white"}
                  ${isActive && "bg-blue-600 text-white"}
                  ${!isCompleted && !isActive && "bg-gray-700 text-gray-300"}
                `}
                        >
                          {isCompleted ? (
                            <CheckCircle className="w-6 h-6" />
                          ) : (
                            step.id
                          )}
                        </div>

                        <div className="mt-2 text-center">
                          <p
                            className={`text-sm font-medium ${
                              step.id <= currentStep
                                ? "text-gray-900"
                                : "text-gray-500"
                            }`}
                          >
                            {step.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {step.description}
                          </p>
                        </div>
                      </div>

                      {index < steps.length - 1 && (
                        <div
                          className="hidden lg:block flex-1 h-0.5 lg:mx-4"
                          style={{
                            backgroundColor: isCompleted
                              ? "#22c55e"
                              : "#e5e7eb",
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white shadow rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-6 py-8">
              {errors.general && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                  <p className="text-sm text-red-600">{errors.general}</p>
                </div>
              )}

              {currentStep === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {["firstName", "lastName", "email", "phone", "location"].map(
                    (field) => (
                      <div key={field}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {field.charAt(0).toUpperCase() + field.slice(1)} *
                        </label>

                        {field === "phone" ? (
                          <div className="flex">
                            {/* Country Code */}
                            <CountryCodeSelect
                              value={formData?.contactCountryCode || "+91"}
                              onChange={(val) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  contactCountryCode: val,
                                }))
                              }
                              className={`border rounded-l-md ${
                                errors[field]
                                  ? "border-red-300"
                                  : "border-gray-300"
                              }`}
                            />

                            {/* Phone */}
                            <input
                              type="text"
                              name={field}
                              value={formData[field as keyof FormData]}
                              onChange={handleInputChange}
                              className={`flex-1 p-2 border-t border-b border-r rounded-r-md dark:bg-gray-800 ${
                                errors[field]
                                  ? "border-red-300"
                                  : "border-gray-300"
                              }`}
                              placeholder="Enter phone"
                            />
                          </div>
                        ) : (
                          <input
                            type={field === "email" ? "email" : "text"}
                            name={field}
                            value={formData[field as keyof FormData]}
                            onChange={handleInputChange}
                            className={`w-full border dark:bg-gray-800 rounded-md p-2 ${
                              errors[field]
                                ? "border-red-300"
                                : "border-gray-300"
                            }`}
                            placeholder={`Enter ${field}`}
                          />
                        )}

                        {errors[field] && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors[field]}
                          </p>
                        )}
                      </div>
                    ),
                  )}

                  {/* ✅ Nearest Branch */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nearest Branch
                    </label>

                    <select
                      name="branchId"
                      value={formData.branchId}
                      onChange={handleInputChange}
                      className={`w-full border dark:bg-gray-800 rounded-md p-2 ${
                        errors.branchId ? "border-red-300" : "border-gray-300"
                      }`}
                    >
                      <option value="">Select branch</option>
                      {activeBranch?.map((e: any) => (
                        <option key={e.id} value={e.id}>
                          {e.branchName}
                        </option>
                      ))}
                    </select>

                    {errors.branchId && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.branchId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <>
                  {" "}
                  <div className="p-6 overflow-y-auto  flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Job Title */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Job Title *
                        </label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          className={`form-input w-full border rounded-md p-2 ${
                            errors.title ? "border-red-300" : "border-gray-300"
                          }`}
                          placeholder="Enter job title"
                        />
                        {errors.title && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.title}
                          </p>
                        )}
                      </div>
                      {/* Category */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className={`form-input w-full border rounded-md p-2 ${
                            errors.category
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                        >
                          <option value="">Select category</option>
                          {categorie.map((cat) => (
                            <option key={cat?.id} value={cat?.id}>
                              {cat?.name}
                            </option>
                          ))}
                        </select>
                        {errors.category && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.category}
                          </p>
                        )}
                      </div>
                      {/* Priority */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Latitude <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.000001"
                          name="latitude"
                          value={formData.latitude}
                          disabled
                          // onChange={handleLocationChange}
                          className={`form-input ${
                            errors.latitude
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                          placeholder="+27 11 123 4567"
                        />
                        {errors.latitude && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.latitude}
                          </p>
                        )}
                      </div>{" "}
                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Longitude <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center gap-2">
                          {/* Input with right icon */}
                          <input
                            type="number"
                            step="0.000001"
                            name="longitude"
                            disabled
                            value={formData.longitude}
                            className={`form-input w-full pr-10 ${errors.longitude ? "border-red-300" : "border-gray-300"}`}
                            placeholder="+27 11 123 4567"
                          />

                          {/* Error message */}
                          {errors.longitude && (
                            <p className="mt-1 text-sm text-red-600">
                              {errors.longitude}
                            </p>
                          )}

                          {/* Icon inside input on the right */}
                          <button
                            type="button"
                            onClick={() => setModalOpen(true)}
                            className="p-3  hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"
                            title="Choose Location"
                          >
                            <LucideMapPinned className="h-6 w-6 text-blue-600 dark:hover:bg-gray-800" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                          Location <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          name="businessAddress"
                          value={formData.jobLocation}
                          onChange={handleInputChange}
                          rows={2}
                          className={`form-input ${
                            errors.jobLocation
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                          placeholder="Complete business address"
                        />
                        {errors.jobLocation && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.jobLocation}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={requestCurrentLocation}
                        className="absolute top-3 right-3 z-[9999] bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
                      >
                        <LocateFixed className="h-5 w-5 text-blue-600" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Priority *
                        </label>
                        <select
                          name="priority"
                          value={formData.priority}
                          onChange={handleInputChange}
                          className={`form-input w-full border rounded-md p-2 ${
                            errors.priority
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                        >
                          <option value="">Select priority</option>
                          {prioritie.map((p) => (
                            <option key={p?.id} value={p?.id}>
                              {p?.name}
                            </option>
                          ))}
                        </select>
                        {errors.priority && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.priority}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 mt-6">
                        Description *
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={2}
                        className={`form-input w-full border rounded-md p-2 ${
                          errors.description
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                        placeholder="Enter job description"
                      />
                      {errors.description && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.description}
                        </p>
                      )}
                    </div>

                    {/* Document Attachments */}
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Attach Documents (optional)
                      </label>

                      {/* Upload area */}
                      <div
                        className="w-full border-2 border-dashed dark:hover:bg-gray-700 border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
                        onClick={() =>
                          document.getElementById("fileUpload").click()
                        }
                      >
                        <input
                          id="fileUpload"
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files);
                            setFormData((prev) => ({
                              ...prev,
                              documents: [...(prev.documents || []), ...files],
                            }));
                          }}
                        />
                        <p className="text-gray-600 text-sm">
                          <span className="font-medium text-blue-600">
                            Click to upload
                          </span>{" "}
                          or drag & drop
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          PDF, DOC, Images (Max 5MB each)
                        </p>
                      </div>

                      {/* Preview selected files */}
                      {formData.documents && formData.documents.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mt-4">
                          {formData?.documents?.map((doc, idx) => (
                            <li
                              key={idx}
                              className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 hover:bg-gray-100 transition"
                            >
                              <div className="flex items-center gap-3">
                                {/* File Icon */}
                                <File className="w-6 h-6 text-gray-400" />
                                <span className="text-gray-800 dark:text-gray-100 text-sm font-medium truncate max-w-[150px]">
                                  {doc.name || `Document ${idx + 1}`}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    documents: prev.documents.filter(
                                      (_, i) => i !== idx,
                                    ),
                                  }))
                                }
                                className="text-red-500 hover:text-red-600 text-sm font-medium"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}

                      {errors.documents && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.documents}
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {currentStep === 3 && (
                <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
                  <h2 className="text-3xl font-bold text-gray-800 text-center">
                    Review Your Request
                  </h2>

                  {/* Personal Information Card */}
                  <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200">
                    <h3 className="text-2xl font-semibold text-gray-700 mb-6">
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <p className="text-gray-400 text-sm">First Name</p>
                        <p className="font-medium text-gray-900">
                          {formData.firstName}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 text-sm">Last Name</p>
                        <p className="font-medium text-gray-900">
                          {formData.lastName}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 text-sm">Email</p>
                        <p className="font-medium text-gray-900">
                          {formData.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Phone</p>
                        <p className="font-medium text-gray-900">
                          {formData.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Location</p>
                        <p className="font-medium text-gray-900">
                          {formData.location}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white shadow-md rounded-xl p-6 border border-gray-200">
                    <h3 className="text-2xl font-semibold text-gray-700 mb-6">
                      Job Information
                    </h3>

                    {/* Job Info Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <p className="text-gray-400 text-sm">Job Title</p>
                        <p className="font-medium text-gray-900">
                          {formData.title}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Description</p>
                        <p className="font-medium text-gray-900">
                          {formData.description}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Job Location</p>
                        <p className="font-medium text-gray-900">
                          {formData.jobLocation}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Latitude</p>
                        <p className="font-medium text-gray-900">
                          {formData.latitude}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Longitude</p>
                        <p className="font-medium text-gray-900">
                          {formData.longitude}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Category</p>
                        <p className="font-medium text-gray-900">
                          {
                            categorie?.find(
                              (cat) => cat.id === Number(formData.category),
                            )?.name
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Priority</p>
                        <span
                          className={`inline-block   rounded-full  font-medium ${
                            formData.priority === "3"
                              ? "text-orange-500"
                              : formData.priority === "2"
                                ? "text-yellow-500"
                                : formData.priority === "1"
                                  ? "text-green-500"
                                  : "text-red-500"
                          }`}
                        >
                          {
                            prioritie?.find(
                              (cat) => cat.id === Number(formData.priority),
                            )?.name
                          }
                        </span>
                      </div>
                    </div>

                    {/* Documents List */}
                    {formData.documents?.length > 0 && (
                      <div className="mt-6">
                        <p className="text-gray-400 text-sm">Attached</p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 mt-3 gap-4 max-w-2xl">
                          {formData.documents.map((doc, idx) => (
                            <li
                              key={idx}
                              className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 hover:bg-gray-100 transition"
                            >
                              <div className="flex items-center gap-3">
                                {/* File Icon */}
                                <File className="w-6 h-6 text-gray-400" />
                                <span className="text-gray-800 dark:text-gray-100 text-sm font-medium truncate max-w-[150px]">
                                  {doc.name || `Document ${idx + 1}`}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="bg-gray-50 px-6 py-4 flex justify-between items-center">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed dark:hover:bg-gray-500"
              >
                Previous
              </button>

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="
      bg-green-500 hover:bg-green-600 text-white font-medium
      px-6 py-2 rounded-lg shadow-md h-11
      flex items-center gap-2
      disabled:opacity-50 disabled:cursor-not-allowed
      transition-colors duration-200
    "
                >
                  {loading && <LoadingSpinner size="sm" />}
                  {loading ? "Submitting..." : "Submit Request"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <PrivateFooter />
    </>
  );
};

export default RequestServicePage;
