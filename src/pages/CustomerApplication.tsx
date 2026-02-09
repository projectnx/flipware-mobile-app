import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  MapPinIcon,
  MapPinOffIcon,
  MapPinnedIcon,
  MapPinned,
  MapPin,
  LocateFixed,
  LucideMapPinned,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import Logo from "../components/PublicLogo";
import ThemeToggle from "../components/ThemeToggle";
import { apiService, BASE_URL } from "../services/api";
import { showError, showSuccess } from "../services/toast";
import PrivateFooter from "../components/Privatefooter";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import LocationPickerModal from "../components/Model/MaplocationModel";
import PaymentModal from "../components/Model/PaymentModal";
import CountryCodeSelect from "../components/CountryCodeSelect";

const customIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface FormData {
  // Company Information
  firstName: string;
  lastName: string;
  name: string;
  registrationNumber: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  businessAddress: string;
  // Additional Information
  latitude: number;
  longitude: number;
  businessDescription: string;
  yearsInBusiness: string;
  numberOfEmployees: string;
  serviceCategories: string[];
  termsAccepted: boolean;
  Website: string;
  serviceRange: number;
  type: number;
  CompanyLogo: object;
}

const CustomerApplicationPage = () => {
  const navigate = useNavigate();
  const { register, isLoading, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [serviceCategoriesData, setServiceCategories] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [vendor, setVendor] = useState({
    latitude: 0, // default (Indore)
    longitude: 0,
    serviceRadius: 20000, // 20 km in meters
  });

  // Update center when formData changes
  const scrollRef = useRef(null);

  const [subscriptions, setSubscriptions] = useState([]);
  const [activeBranch, setActiveBranch] = useState([]);

  const [formData, setFormData] = useState({
    // 1️⃣ COMPANY INFORMATION
    CompanyLogo: null as File | null, // added CompanyLogo
    companyName: "",
    registrationNumber: "",
    vatNumber: "",
    csdNumber: "",
    industry: "",
    branchId: null,

    // 2️⃣ CONTACT DETAILS
    contactPerson: "",
    designation: "",
    email: "",
    mobileNumber: "",
    landline: "",
    contactCountryCode: "",

    // 3️⃣ OPERATIONAL INFORMATION
    numberOfEmployees: "",
    numberOfSites: "",
    currentSystemsUsed: "",
    improvementAreas: "",
    kpiTracked: "",

    // 4️⃣ SERVICE REQUIREMENTS
    operationsManagement: false,
    fieldServiceTracking: false,
    maintenanceScheduling: false,
    performanceAnalytics: false,
    assetManagement: false,
    customModuleDevelopment: false,
    trainingAndSupport: false,
    otherServices: "",

    // 5️⃣ ACCESS AND SETUP
    numberOfUsers: "",
    accessLevels: [], // e.g., ["Admin", "Supervisor"]
    preferredGoLiveDate: "",
    dataImportRequired: "",
    integrationRequired: "",
    integrationSystems: "",

    // 6️⃣ BILLING INFORMATION
    billingContact: "",
    billingEmail: "",
    billingCycle: "",
    purchaseOrderRequired: "",
    paymentMethod: "",

    // 7️⃣ TERMS AND CONFIRMATION
    confirmName: "",
    confirmDesignation: "",
    confirmSignature: "",
    confirmDate: "",
    termsAccepted: false,

    // 8️⃣ INTERNAL USE ONLY (Flipware Team)
    createdBy: "",
    systemAccessGranted: "",
    trainingDate: "",
    internalNotes: "",
  });

  const [mapCenter, setMapCenter] = React.useState([
    formData.latitude,
    formData.longitude,
  ]);

  const [certificate, setCertificate] = useState<
    Record<string, { file: File | null; status: string }>
  >({
    registrationDocument: { file: null, status: "Pending" },
    taxClearanceCertificate: { file: null, status: "Pending" },
    sectoralCertifications: { file: null, status: "Pending" },
    csdRegistration: { file: null, status: "Pending" },
  });

  const [errors, setErrors] = useState<any>({});
  const [uploadProgress, setUploadProgress] = useState<any>({});
  const [showPayment, setShowPayment] = useState(false);

  const handlePlanSelect = (plan) => {
    setFormData({ ...formData, selectedPlan: plan });

    // IF FREE PLAN → DO NOT SHOW PAYMENT MODAL
    if (plan.isFree) {
      setShowPayment(false);
      return;
    }

    // PAID PLAN → OPEN PAYMENT MODAL
    setShowPayment(true);
  };

  React.useEffect(() => {
    if (selectedLocation?.length) {
      setFormData({
        ...formData,
        latitude: selectedLocation[0],
        longitude: selectedLocation[1],
      });
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      fetch(
        `https://photon.komoot.io/reverse?lat=${formData.latitude}&lon=${formData.longitude}`,
      )
        .then((res) => res.json())
        .then((data) => {
          setFormData({
            ...formData,
            businessAddress: data.display_name || "Address not found",
          });
          setErrors((prev) => ({ ...prev, businessAddress: "" }));
        })
        .catch(() => console.log("Unable to fetch address"));
    }
  }, [formData.latitude, formData.longitude]);

  const steps = [
    { id: 1, name: "Basic", description: " Details" },
    { id: 2, name: "Contact ", description: "Details" },
    { id: 3, name: "Operational ", description: "Details" },
    { id: 4, name: "Service ", description: "Details" },
    { id: 5, name: "Access Setup", description: "Details" },
    { id: 6, name: "Billing ", description: "Details" },
    // { id: 7, name: "Terms and Confirmation", description: "Agree to terms and confirm submission" },
    // { id: 8, name: "Internal Use Only", description: "Internal review and approval section" },
    { id: 7, name: "Preview", description: "Preview and submit" },
  ];

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") scrollLeft();
      if (e.key === "ArrowRight") scrollRight();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const target = e.target as HTMLInputElement;
    if (type === "checkbox") {
      if (name === "serviceCategories") {
        const currentCategories = formData.serviceCategories;

        if (target.checked) {
          // find the full category object by id
          const categoryObj = serviceCategoriesData.find(
            (cat) => String(cat.id) === value,
          );

          if (categoryObj) {
            setFormData((prev) => ({
              ...prev,
              serviceCategories: [...currentCategories, categoryObj],
            }));
          }
        } else {
          setFormData((prev) => ({
            ...prev,
            serviceCategories: currentCategories.filter(
              (cat) => String(cat.id) !== value,
            ),
          }));
        }
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: target.checked,
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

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

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: string,
    id: number, // pass docType when calling
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadProgress((prev) => ({ ...prev, [fieldName]: 0 }));

      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          const progress = prev[fieldName] + 20;
          if (progress >= 100) {
            clearInterval(interval);

            // ✅ Save file + docType to certificate state
            setCertificate((prev) => ({
              ...prev,
              [fieldName]: { file, status: "Uploaded", id },
            }));

            // ✅ Clear error for this field
            setErrors((prev) => ({
              ...prev,
              [fieldName]: "",
            }));

            return { ...prev, [fieldName]: 100 };
          }
          return { ...prev, [fieldName]: progress };
        });
      }, 200);
    }
  };

  const getSubscriptionList = async () => {
    try {
      const list = await apiService.getSubscription();
      setSubscriptions(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    console.log("FormData at step", step, formData);
    console.log("Contact Step Values:", {
      contactPerson: formData.contactPerson,
      designation: formData.designation,
      email: formData.email,
      mobileNumber: formData.mobileNumber,
    });

    const emailRegex =
      /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,255}\.[a-zA-Z]{2,}$/;

    const phoneRegex = /^\+(?:[1-9]\d{0,3})(?:[\s-]?\d){6,19}$/;

    switch (step) {
      // 1️⃣ COMPANY INFORMATION
      case 1:
        if (!formData.companyName)
          newErrors.companyName = "Company name is required";
        if (!formData.registrationNumber)
          newErrors.registrationNumber = "Registration number is required";
        if (!formData.vatNumber) newErrors.vatNumber = "VAT number is required";
        if (!formData.industry) newErrors.industry = "Industry is required";

        break;

      // 2️⃣ CONTACT DETAILS
      case 2:
        if (!formData.contactPerson)
          newErrors.contactPerson = "Contact person is required";
        if (!formData.designation)
          newErrors.designation = "Designation is required";
        if (!formData.email?.trim()) {
          newErrors.email = "Email address is required";
        } else if (!emailRegex.test(formData.email.trim())) {
          newErrors.email = "Enter a valid email address";
        }

        // MOBILE
        if (!formData.mobileNumber?.trim()) {
          newErrors.mobileNumber = "Mobile number is required";
        } else {
          // Extract only digits
          const digits = formData.mobileNumber.replace(/\D/g, "");
          if (digits.length < 10) {
            newErrors.mobileNumber = "Phone number must be at least 10 digits";
          }
        }
        break;

      // 3️⃣ OPERATIONAL INFORMATION
      case 3:
        if (!formData.numberOfEmployees)
          newErrors.numberOfEmployees = "Number of employees is required";
        if (!formData.numberOfSites)
          newErrors.numberOfSites = "Number of sites/branches is required";
        if (!formData.currentSystemsUsed)
          newErrors.currentSystemsUsed =
            "Current systems/software used is required";
        if (!formData.improvementAreas)
          newErrors.improvementAreas =
            "Please specify areas requiring improvement";
        if (!formData.kpiTracked)
          newErrors.kpiTracked = "Please specify KPIs tracked";
        break;

      // 4️⃣ SERVICE REQUIREMENTS
      case 4:
        if (
          !(
            formData.operationsManagement ||
            formData.fieldServiceTracking ||
            formData.maintenanceScheduling ||
            formData.performanceAnalytics ||
            formData.assetManagement ||
            formData.customModuleDevelopment ||
            formData.trainingAndSupport ||
            formData.otherServices
          )
        ) {
          newErrors.serviceRequirements =
            "Select at least one service requirement";
        }
        break;

      // 5️⃣ ACCESS AND SETUP
      case 5:
        if (!formData.numberOfUsers)
          newErrors.numberOfUsers = "Number of users required is mandatory";
        if (!formData.accessLevels?.length)
          newErrors.accessLevels = "Select at least one access level";
        if (!formData.preferredGoLiveDate)
          newErrors.preferredGoLiveDate = "Preferred go-live date is required";
        if (!formData.dataImportRequired)
          newErrors.dataImportRequired =
            "Please specify if data import is required";
        if (
          formData.integrationRequired === "Yes" &&
          !formData.integrationSystems
        )
          newErrors.integrationSystems = "Please specify integration system(s)";
        break;

      // 6️⃣ BILLING INFORMATION
      case 6:
        if (!formData.billingContact)
          newErrors.billingContact = "Billing contact is required";
        if (!formData.billingEmail)
          newErrors.billingEmail = "Billing email is required";
        if (!formData.billingCycle)
          newErrors.billingCycle = "Select preferred billing cycle";
        if (!formData.paymentMethod)
          newErrors.paymentMethod = "Select a payment method";
        break;

      // 7️⃣ TERMS AND CONFIRMATION
      case 7:
        if (!formData.confirmName) newErrors.confirmName = "Name is required";
        if (!formData.confirmDesignation)
          newErrors.confirmDesignation = "Designation is required";
        if (!formData.confirmSignature)
          newErrors.confirmSignature = "Signature is required";
        if (!formData.confirmDate) newErrors.confirmDate = "Date is required";
        if (!formData.termsAccepted)
          newErrors.termsAccepted = "You must accept the terms and conditions";
        break;

      // 8️⃣ INTERNAL USE ONLY (optional validation)
      case 8:
        if (!formData.createdBy)
          newErrors.createdBy = "Account created by is required";
        break;

      default:
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 9));
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const GetserviceCategoriesList = async () => {
    try {
      const response = await apiService.getserviceCategories();
      console.log("User List:", response?.data);
      setServiceCategories(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useLayoutEffect(() => {
    GetserviceCategoriesList();
    getSubscriptionList();
    getActiveBranchList();
  }, []);

  const subscribe = async (id) => {
    try {
      const res = await apiService.subscribe(id, formData?.selectedPlan?.id, 4);
      if (res?.statusCode === 200 || res?.success) {
        showSuccess("Customer  onbord submitted successfully!");
        navigate("/login", {
          state: {
            message:
              "Application submitted successfully! You will receive an email once your application is reviewed.",
          },
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    try {
      setLoading(true);

      const formDataUpload = new FormData();

      // 🏢 Company Information
      formDataUpload.append("CompanyName", formData.companyName || "");
      formDataUpload.append(
        "RegistrationNumber",
        formData.registrationNumber || "",
      );
      formDataUpload.append("VatNumber", formData.vatNumber || "");
      formDataUpload.append("Industry", formData.industry || "");
      formDataUpload.append("BranchId", formData.branchId || null);

      // 📞 Contact Details (nested)
      formDataUpload.append(
        "Contact.ContactPerson",
        formData.contactPerson || "",
      );
      formDataUpload.append("Contact.Designation", formData.designation || "");
      formDataUpload.append("Contact.Email", formData.email || "");
      formDataUpload.append(
        "Contact.Mobile",
        `${formData?.contactCountryCode || ""}${formData?.mobileNumber?.trim() || ""}`,
      );

      formDataUpload.append("Contact.Landline", formData.landline || "");

      // 🏭 Operational Details (nested)
      formDataUpload.append(
        "Operational.NumberOfEmployees",
        Number(formData.numberOfEmployees || 0),
      );
      formDataUpload.append(
        "Operational.NumberOfSites",
        Number(formData.numberOfSites || 0),
      );
      formDataUpload.append(
        "Operational.CurrentSystems",
        formData.currentSystems || "",
      );
      formDataUpload.append(
        "Operational.ImprovementAreas",
        formData.improvementAreas || "",
      );
      formDataUpload.append(
        "Operational.KPIsTracked",
        formData.kpisTracked || "",
      );

      // ⚙️ Service Requirements (nested)
      formDataUpload.append(
        "ServiceRequirement.OperationsManagement",
        formData.operationsManagement ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.FieldServiceTracking",
        formData.fieldServiceTracking ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.MaintenanceScheduling",
        formData.maintenanceScheduling ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.PerformanceAnalytics",
        formData.performanceAnalytics ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.AssetManagement",
        formData.assetManagement ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.CustomModuleDevelopment",
        formData.customModuleDevelopment ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.TrainingAndSupport",
        formData.trainingAndSupport ? "true" : "false",
      );
      formDataUpload.append(
        "ServiceRequirement.Other",
        formData.otherServices || "",
      );

      // 🔐 Access Setup (nested)
      formDataUpload.append(
        "AccessSetup.NumberOfUsers",
        Number(formData.numberOfUsers || 0),
      );
      formDataUpload.append(
        "AccessSetup.AccessLevels",
        formData.accessLevels || "",
      );
      formDataUpload.append(
        "AccessSetup.PreferredGoLiveDate",
        formData.preferredGoLiveDate || "",
      );
      formDataUpload.append(
        "AccessSetup.DataImportRequired",
        formData.dataImportRequired ? "true" : "false",
      );
      formDataUpload.append(
        "AccessSetup.IntegrationRequired",
        formData.integrationRequired ? "true" : "false",
      );
      formDataUpload.append(
        "AccessSetup.IntegrationSystems",
        formData.integrationSystems || "",
      );

      // 💳 Billing Information (nested)
      formDataUpload.append(
        "Billing.BillingContact",
        formData.billingContact || "",
      );
      formDataUpload.append(
        "Billing.BillingEmail",
        formData.billingEmail || "",
      );
      formDataUpload.append(
        "Billing.BillingCycle",
        formData.billingCycle || "",
      );
      formDataUpload.append(
        "Billing.PurchaseOrderRequired",
        formData.purchaseOrderRequired ? "true" : "false",
      );
      formDataUpload.append(
        "Billing.PaymentMethod",
        formData.paymentMethod || "",
      );

      // 🖼️ Company Logo
      if (formData.companyLogo) {
        formDataUpload.append("CompanyLogo", formData.companyLogo);
      }

      // 🚀 Submit vendor application
      const response = await apiService.createCustomer(formDataUpload);

      if (response?.data?.id) {
        subscribe(response?.data?.id);
        // Now handle document upload (if any)
      }
    } catch (error) {
      console.error("Submission error:", error);
      setErrors({
        general:
          "An error occurred while submitting your application. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }
  console.log("mapCenter", mapCenter);
  console.log("vendor.serviceRadius", vendor.serviceRadius);
  return (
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
                className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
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

            {/* Mobile menu toggle */}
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
      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Customer Onboarding
            </h1>
            <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
              Join our network of trusted service providers and grow your
              business with us.
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="relative w-full max-w-6xl mx-auto px-4 py-6">
          {/* MOBILE — PREMIUM VIEW */}
          <div className="lg:hidden space-y-4">
            {steps.map((step, index) => {
              const isCompleted = step.id < currentStep;
              const isActive = step.id === currentStep;

              return (
                <div key={step.id} className="flex gap-4">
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

                  {/* Content Card */}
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
              );
            })}
          </div>

          {/* DESKTOP — ORIGINAL VIEW */}
          <div className="hidden lg:flex justify-between items-center w-full max-w-6xl mx-auto px-4 py-6">
            {steps.map((step, index) => {
              const isCompleted = step.id < currentStep;
              const isActive = step.id === currentStep;
              const isLast = index === steps.length - 1;

              return (
                <div key={step.id} className="flex flex-1 items-center">
                  {/* Step Circle + Label */}
                  <div className="flex flex-col items-center text-center relative">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition-all duration-300
                ${isCompleted && "bg-green-600 text-white"}
                ${isActive && "bg-blue-600 text-white"}
                ${!isCompleted && !isActive && "bg-gray-700 text-gray-300"}
              `}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        step.id
                      )}
                    </div>

                    <div className="mt-3 w-24">
                      <p
                        className={`text-sm font-medium
                  ${isActive ? "text-blue-400" : isCompleted ? "text-gray-900" : "text-gray-500"}
                `}
                      >
                        {step.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  {!isLast && (
                    <div
                      className={`flex-1 h-0.5 mx-2 transition-all duration-300
                ${isCompleted ? "bg-green-500" : isActive ? "bg-blue-600" : "bg-gray-300"}
              `}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
          <div className="px-6 py-8">
            {errors.general && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex">
                  <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
                  <p className="text-sm text-red-600">{errors.general}</p>
                </div>
              </div>
            )}

            {/* Step 1: Company Information */}
            {currentStep === 1 && (
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Basic Detail
                </h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                    Company Logo
                  </label>
                  <div className="flex items-center gap-4">
                    {/* Circle preview */}
                    <div
                      className="w-24 h-24 rounded-full overflow-hidden border border-gray-300 dark:border-gray-600 relative cursor-pointer group"
                      onClick={() =>
                        document.getElementById("logoInput")?.click()
                      }
                    >
                      {formData.CompanyLogo ? (
                        <img
                          src={URL.createObjectURL(formData.CompanyLogo)}
                          alt="Logo Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-400">
                          <span>Upload</span>
                        </div>
                      )}

                      {/* Edit icon (visible on hover) */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536M16 3l5 5-12 12H4v-4L16 3z"
                          />
                        </svg>
                      </div>
                    </div>

                    {/* Hidden file input */}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="logoInput"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file)
                          setFormData((prev) => ({
                            ...prev,
                            CompanyLogo: file,
                          }));
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  {/* Company Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.companyName
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="Enter company name"
                    />
                    {errors.companyName && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.companyName}
                      </p>
                    )}
                  </div>

                  {/* Registration Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Registration Number{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.registrationNumber
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="Enter registration number"
                    />
                    {errors.registrationNumber && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.registrationNumber}
                      </p>
                    )}
                  </div>

                  {/* VAT Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      VAT Number
                    </label>
                    <input
                      type="text"
                      name="vatNumber"
                      value={formData.vatNumber}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="Enter VAT number (optional)"
                    />
                  </div>

                  {/* CSD Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CSD Number
                    </label>
                    <input
                      type="text"
                      name="csdNumber"
                      value={formData.csdNumber}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="Enter CSD number"
                    />
                  </div>

                  {/* Industry */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Industry <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="industry"
                      value={formData.industry}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.industry ? "border-red-300" : "border-gray-300"
                      }`}
                      placeholder="e.g., Construction, IT, Manufacturing"
                    />
                    {errors.industry && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.industry}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 ">
                      Nearest Branch{" "}
                    </label>
                    <select
                      name="branchId"
                      value={formData.branchId}
                      onChange={handleInputChange}
                      className={`form-input  "border-gray-300"`}
                    >
                      <option value="">Select branch</option>
                      {Array.isArray(activeBranch) &&
                        activeBranch.map((e: any) => (
                          <option key={e.id} value={e.id}>
                            {e?.branchDisplayName}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Contact Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Contact Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.contactPerson
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                      placeholder="Enter contact person's name"
                    />
                    {errors.contactPerson && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.contactPerson}
                      </p>
                    )}
                  </div>

                  {/* Designation */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Designation
                    </label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="e.g., Manager, Director"
                    />
                  </div>

                  {/* Phone Number */}
                  <div className="grid grid-cols-1 gap-6 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <div
                        className={`flex items-center rounded-md overflow-hidden border ${
                          errors.mobileNumber
                            ? "border-red-500"
                            : "border-gray-300 dark:border-gray-700"
                        }`}
                      >
                        {/* Country Code */}
                        <div className="flex-shrink-0">
                          <CountryCodeSelect
                            value={formData?.contactCountryCode}
                            onChange={(val) =>
                              setFormData((prev) => ({
                                ...prev,
                                contactCountryCode: val,
                              }))
                            }
                          />
                        </div>

                        {/* Divider */}
                        <div className="w-px bg-gray-300 dark:bg-gray-700"></div>

                        {/* Phone Input */}
                        <input
                          type="text"
                          name="mobileNumber"
                          value={formData.mobileNumber}
                          onChange={handleInputChange}
                          className={`flex-1 px-3 py-2 text-sm outline-none ${
                            errors.mobileNumber ? "border-red-500" : ""
                          }`}
                          placeholder="Enter phone number"
                        />
                      </div>
                      {errors.mobileNumber && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email Address */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.email ? "border-red-300" : "border-gray-300"
                      }`}
                      placeholder="Enter email address"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Company Contact */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Landline
                    </label>
                    <input
                      type="text"
                      name="landline"
                      value={formData.landline}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="Enter alternate company contact"
                    />
                  </div>

                  {/* Province */}

                  {/* City */}

                  {/* Postal Code */}
                </div>
              </div>
            )}

            {/* Step 3: Business Details */}
            {/* STEP 3️⃣ — OPERATIONAL INFORMATION */}

            {currentStep === 3 && (
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Operational Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Number of Employees */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Employees
                    </label>
                    <input
                      type="number"
                      name="numberOfEmployees"
                      value={formData.numberOfEmployees}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="Enter number of employees"
                    />
                  </div>

                  {/* Number of Sites */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Sites
                    </label>
                    <input
                      type="number"
                      name="numberOfSites"
                      value={formData.numberOfSites}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="Enter total number of sites"
                    />
                  </div>

                  {/* Current Systems Used */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Systems Used
                    </label>
                    <input
                      type="text"
                      name="currentSystemsUsed"
                      value={formData.currentSystemsUsed}
                      onChange={handleInputChange}
                      className="form-input border-gray-300"
                      placeholder="e.g., SAP, Oracle, MS Dynamics"
                    />
                  </div>

                  {/* Improvement Areas */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Areas of Improvement
                    </label>
                    <textarea
                      name="improvementAreas"
                      value={formData.improvementAreas}
                      onChange={handleInputChange}
                      rows={3}
                      className="form-input border-gray-300"
                      placeholder="Mention areas where improvements are required"
                    />
                  </div>

                  {/* KPI Tracked */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      KPIs Tracked
                    </label>
                    <textarea
                      name="kpiTracked"
                      value={formData.kpiTracked}
                      onChange={handleInputChange}
                      rows={3}
                      className="form-input border-gray-300"
                      placeholder="List the key performance indicators your company tracks"
                    />
                  </div>

                  {/* References */}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Service Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Operations Management */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="operationsManagement"
                      checked={formData.operationsManagement}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Operations Management
                    </label>
                  </div>

                  {/* Field Service Tracking */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="fieldServiceTracking"
                      checked={formData.fieldServiceTracking}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Field Service Tracking
                    </label>
                  </div>

                  {/* Maintenance Scheduling */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="maintenanceScheduling"
                      checked={formData.maintenanceScheduling}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Maintenance Scheduling
                    </label>
                  </div>

                  {/* Performance Analytics */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="performanceAnalytics"
                      checked={formData.performanceAnalytics}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Performance Analytics
                    </label>
                  </div>

                  {/* Asset Management */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="assetManagement"
                      checked={formData.assetManagement}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Asset Management
                    </label>
                  </div>

                  {/* Custom Module Development */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="customModuleDevelopment"
                      checked={formData.customModuleDevelopment}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Custom Module Development
                    </label>
                  </div>

                  {/* Training & Support */}
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="trainingAndSupport"
                      checked={formData.trainingAndSupport}
                      onChange={handleInputChange}
                      className="h-5 w-5 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Training & Support
                    </label>
                  </div>

                  {/* Other Services */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Other Services (please specify)
                    </label>
                    <textarea
                      name="otherServices"
                      value={formData.otherServices}
                      onChange={handleInputChange}
                      rows={3}
                      className="form-input border-gray-300"
                      placeholder="Enter any additional services offered"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP — SYSTEM SETUP / IMPLEMENTATION DETAILS */}
            {currentStep === 5 && (
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Access Setup Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Number of Users */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Users
                    </label>
                    <input
                      type="number"
                      name="numberOfUsers"
                      value={formData.numberOfUsers}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                      placeholder="Enter number of users"
                    />
                  </div>

                  {/* Access Levels */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Access Levels
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {["Admin", "Supervisor", "User", "Viewer"].map(
                        (level) => (
                          <label
                            key={level}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              name="accessLevels"
                              value={level}
                              checked={formData.accessLevels.includes(level)}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setFormData((prev) => ({
                                  ...prev,
                                  accessLevels: checked
                                    ? [...prev.accessLevels, level]
                                    : prev.accessLevels.filter(
                                        (l) => l !== level,
                                      ),
                                }));
                              }}
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            />
                            <span className="text-sm text-gray-700">
                              {level}
                            </span>
                          </label>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Preferred Go-Live Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Go-Live Date
                    </label>
                    <input
                      type="date"
                      name="preferredGoLiveDate"
                      value={formData.preferredGoLiveDate}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                    />
                  </div>

                  {/* Data Import Required */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Data Import Required
                    </label>
                    <select
                      name="dataImportRequired"
                      value={formData.dataImportRequired}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                    >
                      <option value="">Select Option</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                      <option value="Partial">Partial</option>
                    </select>
                  </div>

                  {/* Integration Required */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Integration Required
                    </label>
                    <select
                      name="integrationRequired"
                      value={formData.integrationRequired}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                    >
                      <option value="">Select Option</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  {/* Integration Systems */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Integration Systems (if any)
                    </label>
                    <textarea
                      name="integrationSystems"
                      value={formData.integrationSystems}
                      onChange={handleInputChange}
                      rows={3}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                      placeholder="List systems that need to be integrated (e.g., SAP, Oracle, Salesforce)"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 6 && (
              <div className="p-6">
                {/* Section Header */}
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Billing Details
                </h2>

                {/* ---------- Billing Form Fields ---------- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Billing Contact
                    </label>
                    <input
                      type="text"
                      name="billingContact"
                      value={formData.billingContact}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                      placeholder="Enter billing contact name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Billing Email
                    </label>
                    <input
                      type="email"
                      name="billingEmail"
                      value={formData.billingEmail}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                      placeholder="Enter billing email address"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Billing Cycle
                    </label>
                    <select
                      name="billingCycle"
                      value={formData.billingCycle}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                    >
                      <option value="">Select Billing Cycle</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Annually">Annually</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Purchase Order Required
                    </label>
                    <select
                      name="purchaseOrderRequired"
                      value={formData.purchaseOrderRequired}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                    >
                      <option value="">Select Option</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                      className="form-input border-gray-300 w-full rounded-lg p-2"
                    >
                      <option value="">Select Payment Method</option>
                      <option value="EFT">EFT</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* ---------- Subscription Plan Modal ---------- */}

                {/* Modal Header */}

                {/* Plan Cards */}
                <div className="mt-4 relative">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Subscription Plans
                  </label>

                  {/* LEFT ARROW */}
                  <button
                    onClick={scrollLeft}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-20 
      bg-white shadow-lg p-2 rounded-full hover:bg-gray-100 transition"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                  </button>

                  {/* RIGHT ARROW */}
                  <button
                    onClick={scrollRight}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20 
      bg-white shadow-lg p-2 rounded-full hover:bg-gray-100 transition"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                  </button>

                  {/* SCROLLABLE AREA */}
                  <div
                    ref={scrollRef}
                    className="flex gap-8 overflow-x-auto no-scrollbar py-6 px-6 mt-6"
                  >
                    {subscriptions?.map((plan) => {
                      const isSelected = formData?.selectedPlan?.id === plan.id;

                      return (
                        <div
                          key={plan.id}
                          onClick={() => handlePlanSelect(plan)}
                          className={`
            relative min-w-[280px] max-w-[280px] cursor-pointer 
            rounded-2xl border bg-white p-6 flex flex-col transition-all duration-300
            hover:shadow-xl hover:-translate-y-1
            ${
              isSelected
                ? "border-blue-600 shadow-lg ring-2 ring-blue-300"
                : "border-gray-200 shadow-sm"
            }
          `}
                        >
                          {/* FREE BADGE */}
                          {plan.isFree && (
                            <div
                              className="
              absolute -top-3 left-1/2 -translate-x-1/2 
              bg-green-700 text-white text-[11px] px-4 py-1 
              rounded-full shadow-lg z-30 font-semibold
            "
                            >
                              Free Plan
                            </div>
                          )}

                          {/* DAYS BADGE */}
                          <span
                            className="absolute top-4 right-4 bg-blue-600 text-white 
              text-[11px] px-3 py-1 rounded-full shadow-sm"
                          >
                            {plan.durationDays} Days
                          </span>

                          {/* NAME */}
                          <h3 className="text-lg font-bold text-gray-900 mb-1">
                            {plan.name}
                          </h3>

                          {/* DESCRIPTION */}
                          <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                            {plan.description}
                          </p>

                          <div className="my-4 border-t border-gray-200"></div>

                          {/* FEATURES */}
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-gray-700">
                              <span>Job Limit</span>
                              <span className="font-semibold">
                                {plan.jobLimit}
                              </span>
                            </div>

                            <div className="flex justify-between text-gray-700">
                              <span>Vendor Limit</span>
                              <span className="font-semibold">
                                {plan.vendorLimit}
                              </span>
                            </div>

                            <div className="flex justify-between text-gray-700">
                              <span>Team Limit</span>
                              <span className="font-semibold">
                                {plan.teamLimit}
                              </span>
                            </div>

                            <div className="flex justify-between text-gray-700">
                              <span>Client Limit</span>
                              <span className="font-semibold">
                                {plan.clientLimit}
                              </span>
                            </div>

                            <div className="flex justify-between text-gray-700">
                              <span>Commission</span>
                              <span className="font-semibold">
                                {plan.commissionPercentage}%
                              </span>
                            </div>
                          </div>

                          {/* PRICE */}
                          <div className="mt-6 text-center">
                            <p className="text-3xl font-bold text-gray-900">
                              {plan.isFree
                                ? "FREE"
                                : ` ${user?.currencySymbol} ${plan.price}`}
                            </p>
                            {!plan.isFree && (
                              <p className="text-xs text-gray-500">
                                for {plan.durationDays} days
                              </p>
                            )}
                          </div>

                          {/* BUTTON */}
                          <button
                            className={`
              mt-6 w-full py-3 rounded-xl font-semibold shadow-sm transition
              ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : "bg-blue-50 text-blue-700 hover:bg-blue-100"
              }
            `}
                          >
                            {isSelected ? "Selected" : "Choose Plan"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {showPayment && (
                  <PaymentModal
                    selectedPlan={formData?.selectedPlan}
                    amount={formData?.selectedPlan?.price}
                    onClose={() => setShowPayment(false)}
                  />
                )}
              </div>
            )}

            {currentStep === 7 && (
              <div className="p-6">
                <h2 className="text-3xl font-bold text-gray-900 mb-8">
                  Preview Application
                </h2>

                <div className="bg-white shadow-md rounded-xl p-6 space-y-8 border border-gray-200">
                  {/* 1️⃣ COMPANY INFORMATION */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Company Information
                    </h3>

                    {/* Company Logo */}
                    {formData.CompanyLogo ? (
                      <div className="flex justify-center mb-6">
                        <img
                          src={URL.createObjectURL(formData.CompanyLogo)}
                          alt="Company Logo"
                          className="w-24 h-24 rounded-lg object-contain border border-gray-200 shadow-sm"
                        />
                      </div>
                    ) : (
                      <div className="flex justify-center mb-6">
                        <div className="w-24 h-24 flex items-center justify-center rounded-lg bg-gray-100 border border-gray-200 text-gray-400 text-sm">
                          No Logo
                        </div>
                      </div>
                    )}

                    {/* Company Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                      <p>
                        <strong>Company Name:</strong>{" "}
                        {formData.companyName || "N/A"}
                      </p>
                      <p>
                        <strong>Registration Number:</strong>{" "}
                        {formData.registrationNumber || "N/A"}
                      </p>
                      <p>
                        <strong>VAT Number:</strong>{" "}
                        {formData.vatNumber || "N/A"}
                      </p>
                      <p>
                        <strong>CSD Number:</strong>{" "}
                        {formData.csdNumber || "N/A"}
                      </p>
                      <p>
                        <strong>Industry:</strong> {formData.industry || "N/A"}
                      </p>
                      <p>
                        <strong>Website:</strong> {formData.website || "N/A"}
                      </p>
                      <p className="md:col-span-2">
                        <strong>Physical Address:</strong>{" "}
                        {formData.physicalAddress || "N/A"}
                      </p>
                      <p className="md:col-span-2">
                        <strong>Postal Address:</strong>{" "}
                        {formData.postalAddress || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* 2️⃣ CONTACT DETAILS */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Contact Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <p>
                        <strong>Contact Person:</strong>{" "}
                        {formData.contactPerson || "N/A"}
                      </p>
                      <p>
                        <strong>Designation:</strong>{" "}
                        {formData.designation || "N/A"}
                      </p>
                      <p>
                        <strong>Email:</strong> {formData.email || "N/A"}
                      </p>
                      <p>
                        <strong>Mobile Number:</strong>{" "}
                        {formData.mobileNumber || "N/A"}
                      </p>
                      <p>
                        <strong>Landline:</strong> {formData.landline || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* 3️⃣ OPERATIONAL INFORMATION */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Operational Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <p>
                        <strong>Number of Employees:</strong>{" "}
                        {formData.numberOfEmployees || "N/A"}
                      </p>
                      <p>
                        <strong>Number of Sites:</strong>{" "}
                        {formData.numberOfSites || "N/A"}
                      </p>
                      <p>
                        <strong>Current Systems Used:</strong>{" "}
                        {formData.currentSystemsUsed || "N/A"}
                      </p>
                      <p>
                        <strong>Improvement Areas:</strong>{" "}
                        {formData.improvementAreas || "N/A"}
                      </p>
                      <p>
                        <strong>KPI Tracked:</strong>{" "}
                        {formData.kpiTracked || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* 4️⃣ SERVICE REQUIREMENTS */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Service Requirements
                    </h3>
                    <ul className="list-disc list-inside text-gray-700">
                      {[
                        {
                          label: "Operations Management",
                          value: formData.operationsManagement,
                        },
                        {
                          label: "Field Service Tracking",
                          value: formData.fieldServiceTracking,
                        },
                        {
                          label: "Maintenance Scheduling",
                          value: formData.maintenanceScheduling,
                        },
                        {
                          label: "Performance Analytics",
                          value: formData.performanceAnalytics,
                        },
                        {
                          label: "Asset Management",
                          value: formData.assetManagement,
                        },
                        {
                          label: "Custom Module Development",
                          value: formData.customModuleDevelopment,
                        },
                        {
                          label: "Training & Support",
                          value: formData.trainingAndSupport,
                        },
                      ].map((item, idx) => (
                        <li key={idx}>
                          {item.label}: {item.value ? "Yes" : "No"}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2">
                      <strong>Other Services:</strong>{" "}
                      {formData.otherServices || "N/A"}
                    </p>
                  </div>

                  {/* 5️⃣ ACCESS AND SETUP */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Access and Setup
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <p>
                        <strong>Number of Users:</strong>{" "}
                        {formData.numberOfUsers || "N/A"}
                      </p>
                      <p>
                        <strong>Access Levels:</strong>{" "}
                        {formData.accessLevels?.length > 0
                          ? formData.accessLevels.join(", ")
                          : "N/A"}
                      </p>
                      <p>
                        <strong>Preferred Go-Live Date:</strong>{" "}
                        {formData.preferredGoLiveDate || "N/A"}
                      </p>
                      <p>
                        <strong>Data Import Required:</strong>{" "}
                        {formData.dataImportRequired || "N/A"}
                      </p>
                      <p>
                        <strong>Integration Required:</strong>{" "}
                        {formData.integrationRequired || "N/A"}
                      </p>
                      <p>
                        <strong>Integration Systems:</strong>{" "}
                        {formData.integrationSystems || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* 6️⃣ BILLING INFORMATION */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      Billing Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <p>
                        <strong>Billing Contact:</strong>{" "}
                        {formData.billingContact || "N/A"}
                      </p>
                      <p>
                        <strong>Billing Email:</strong>{" "}
                        {formData.billingEmail || "N/A"}
                      </p>
                      <p>
                        <strong>Billing Cycle:</strong>{" "}
                        {formData.billingCycle || "N/A"}
                      </p>
                      <p>
                        <strong>Purchase Order Required:</strong>{" "}
                        {formData.purchaseOrderRequired || "N/A"}
                      </p>
                      <p>
                        <strong>Payment Method:</strong>{" "}
                        {formData.paymentMethod || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* 7️⃣ TERMS AND CONFIRMATION */}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="bg-gray-50 px-6 py-4 flex justify-between items-center">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed dark:hover:bg-gray-500"
            >
              Previous
            </button>

            {currentStep < 7 ? (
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
                {loading ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>
        </div>
      </div>
      <PrivateFooter />
    </div>
  );
};

export default CustomerApplicationPage;
