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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import Logo from "../components/PublicLogo";
import ThemeToggle from "../components/ThemeToggle";
import { apiService } from "../services/api";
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
  BranchId: number;
  PaymentTermId: any;
}

const VendorApplicationPage = () => {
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
  const [terms, setTerms] = useState([]);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    name: "",
    registrationNumber: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    businessAddress: "",
    businessDescription: "",
    yearsInBusiness: "",
    numberOfEmployees: "",
    serviceCategories: [],
    termsAccepted: false,
    latitude: 0,
    longitude: 0,
    Website: "",
    serviceRange: 20,
    type: 1,
    CompanyLogo: null as File | null, // added CompanyLogo
    branchId: null,
    contactCountryCode: "+91",
    PaymentTermId: "",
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
  const [showTerms, setShowTerms] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [termDetail, setTermDetail] = useState<any[]>([]);

  const handlePlanSelect = (plan) => {
    setFormData({ ...formData, selectedPlan: plan });

    // IF FREE PLAN → DO NOT SHOW PAYMENT MODAL
    if (plan?.isFree) {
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
    const fetchAddress = async () => {
      if (!formData.latitude || !formData.longitude) return;

      try {
        const res = await fetch(
          `https://photon.komoot.io/reverse?lat=${formData.latitude}&lon=${formData.longitude}`,
        );

        const data = await res.json();

        const address =
          data?.features?.[0]?.properties?.name ||
          data?.features?.[0]?.properties?.street ||
          data?.features?.[0]?.properties?.city ||
          data?.features?.[0]?.properties?.state ||
          "Address not found";

        setFormData((prev) => ({
          ...prev,
          businessAddress: address,
        }));

        setErrors((prev) => ({ ...prev, businessAddress: "" }));
      } catch (err) {
        console.log("Reverse geocode failed", err);
      }
    };

    fetchAddress();
  }, [formData.latitude, formData.longitude]);

  const steps = [
    {
      id: 1,
      name: "Personal Info",
      description: "Provide your basic personal details",
    },
    { id: 2, name: "Documents", description: "Upload the required documents" },
    {
      id: 3,
      name: "Business Details",
      description: "Enter your business-related information",
    },
    {
      id: 4,
      name: "Subscription Plans",
      description: "Choose the best plan for your needs",
    },
    {
      id: 5,
      name: "Review",
      description: "Review all details before submitting",
    },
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

  const getSubscriptionList = async () => {
    try {
      const list = await apiService.getSubscription();
      setSubscriptions(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  const handleOpenPaymentDetail = async (data: any) => {
    setShowModal(true); // open modal first
    setLoadingPayment(true); // start loader
    setTermDetail([]); // reset old data

    try {
      const list = await apiService.PaymentDetailById(data?.id);
      setTermDetail(list?.data || []);
    } catch (error) {
      console.error("Error fetching payment details:", error);
    } finally {
      setLoadingPayment(false); // stop loader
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

  const getPaymentTermsList = async () => {
    try {
      const list = await apiService.getPaymentTermsData();

      setTerms(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  useEffect(() => {
    if (formData.longitude && formData.latitude) {
      getActiveBranchList();
    }
  }, [formData]);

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
      let newValue = value;
      if (name === "contactPhone") {
        // Keep only digits
        const digits = value.replace(/\D/g, "");
        newValue = `${formData?.contactCountryCode} ${digits}`;
      }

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

  const validateStep = (step: number): boolean => {
    const newErrors: any = {};

    // Helper regex patterns
    const nameRegex = /^[A-Za-z\s'-]+$/; // Only letters, space, hyphen, apostrophe
    const regNoRegex = /^[A-Za-z0-9-]+$/; // Alphanumeric with optional dash
    const emailRegex =
      /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{2,255}\.[a-zA-Z]{2,}$/;

    const phoneRegex = /^\+(?:[1-9]\d{0,3})(?:[\s-]?\d){6,19}$/;
    const numericRegex = /^-?\d+(\.\d+)?$/; // For latitude/longitude
    const textRegex = /^[A-Za-z0-9\s.,'’"()-]+$/; // For business description and others
    const allowedFileTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/png",
      "image/jpeg",
    ];

    const maxFileSize = 10 * 1024 * 1024; // 10MB

    switch (step) {
      // -------------------------------------------------------
      // STEP 1: Basic Company Info
      // -------------------------------------------------------
      case 1:
        if (!formData.name?.trim()) newErrors.name = "Company name is required";

        if (!formData.firstName?.trim()) {
          newErrors.firstName = "First name is required";
        } else if (!nameRegex.test(formData.firstName)) {
          newErrors.firstName = "First name contains invalid characters";
        }

        if (!formData.lastName?.trim()) {
          newErrors.lastName = "Last name is required";
        } else if (!nameRegex.test(formData.lastName)) {
          newErrors.lastName = "Last name contains invalid characters";
        }

        if (!formData.registrationNumber?.trim()) {
          newErrors.registrationNumber = "Registration number is required";
        } else if (!regNoRegex.test(formData.registrationNumber)) {
          newErrors.registrationNumber = "Invalid registration number format";
        }

        if (!formData.contactPerson?.trim())
          newErrors.contactPerson = "Contact person is required";

        if (!formData.contactEmail?.trim()) {
          newErrors.contactEmail = "Email is required";
        } else if (!emailRegex.test(formData.contactEmail)) {
          newErrors.contactEmail = "Invalid email format";
        }

        // Phone (Country code mandatory)
        if (!formData.contactPhone?.trim()) {
          newErrors.contactPhone = "Phone number is required";
        } else {
          // Extract only digits
          const digits = formData.contactPhone.replace(/\D/g, "");
          if (digits.length < 10) {
            newErrors.contactPhone = "Phone number must be at least 10 digits";
          }
        }

        if (!formData.businessAddress?.trim())
          newErrors.businessAddress = "Business address is required";

        if (!formData.latitude) {
          newErrors.latitude = "Latitude is required";
        } else if (!numericRegex.test(formData.latitude)) {
          newErrors.latitude = "Latitude must be numeric";
        }

        if (!formData.longitude) {
          newErrors.longitude = "Longitude is required";
        } else if (!numericRegex.test(formData.longitude)) {
          newErrors.longitude = "Longitude must be numeric";
        }

        if (!formData.type) {
          newErrors.type = "Please select a vendor type";
        }

        break;

      // -------------------------------------------------------
      // STEP 2: Document Upload Validation
      // -------------------------------------------------------
      case 2:
        const validateFile = (fileObj: any, fieldName: string) => {
          if (!fileObj?.file) {
            newErrors[fieldName] = "This document is required";
          } else if (!allowedFileTypes.includes(fileObj.file.type)) {
            newErrors[fieldName] =
              "Invalid file type. Allowed: PDF, DOC, DOCX, PNG, JPEG";
          } else if (fileObj.file.size > maxFileSize) {
            newErrors[fieldName] = "File size exceeds 10MB limit";
          }
        };

        validateFile(certificate.registrationDocument, "registrationDocument");
        validateFile(
          certificate.taxClearanceCertificate,
          "taxClearanceCertificate",
        );
        validateFile(certificate.csdRegistration, "csdRegistration");

        break;

      // -------------------------------------------------------
      // STEP 3: Business Information
      // -------------------------------------------------------
      case 3:
        if (!formData.businessDescription?.trim()) {
          newErrors.businessDescription = "Business description is required";
        } else if (!textRegex.test(formData.businessDescription)) {
          newErrors.businessDescription =
            "Business description contains invalid characters";
        }

        if (!formData.yearsInBusiness)
          newErrors.yearsInBusiness = "Years in business is required";

        if (!formData.numberOfEmployees)
          newErrors.numberOfEmployees = "Number of employees is required";

        if (!formData.serviceCategories?.length)
          newErrors.serviceCategories = "Select at least one service category";

        break;

      // -------------------------------------------------------
      // STEP 4: Terms Acceptance
      // -------------------------------------------------------
      case 5:
        if (!formData.termsAccepted)
          newErrors.termsAccepted = "You must accept the Terms & Conditions";
        break;
    }

    // 🔒 Security & XSS Validation: Prevent <script> injections
    Object.entries(formData).forEach(([key, value]) => {
      if (
        typeof value === "string" &&
        /<script.*?>.*?<\/script>/gi.test(value)
      ) {
        newErrors[key] = "Invalid input detected";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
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
    getPaymentTermsList();
  }, []);

  const subscribe = async (id) => {
    try {
      const res = await apiService.subscribe(id, formData?.selectedPlan?.id, 2);
      if (res?.statusCode === 200 || res?.success) {
        showSuccess("Vendor application submitted successfully");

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
    if (!validateStep(5)) return;

    try {
      setLoading(true);

      const formDataUpload = new FormData();

      // Append all basic fields
      formDataUpload.append("FirstName", formData.firstName || "");
      formDataUpload.append("LastName", formData.lastName || "");
      formDataUpload.append("Name", formData.name || "");
      formDataUpload.append("BranchId", formData.branchId || null);
      formDataUpload.append("ContactPerson", formData.contactPerson || "");
      formDataUpload.append("ContactEmail", formData.contactEmail || "");
      formDataUpload.append(
        "ContactPhone",
        `${formData?.contactCountryCode || ""}${formData?.contactPhone?.trim() || ""}`,
      );
      formDataUpload.append("Latitude", String(formData.latitude || ""));
      formDataUpload.append("Longitude", String(formData.longitude || ""));
      formDataUpload.append("ServiceRange", Number(formData.serviceRange || 0));
      formDataUpload.append("Type", Number(formData?.type));
      formDataUpload.append("BusinessAddress", formData.businessAddress || "");
      formDataUpload.append("PaymentTermId", formData.PaymentTermId || "");

      formDataUpload.append(
        "RegistrationNumber",
        formData.registrationNumber || "",
      );
      formDataUpload.append("WebSite", formData.website || "");
      formDataUpload.append(
        "BusinessDescription",
        formData.businessDescription || "",
      );
      formDataUpload.append("YearsInBusiness", formData.yearsInBusiness || "");
      formDataUpload.append(
        "NumberOfEmployees",
        formData.numberOfEmployees || "",
      );

      // Company Logo (binary file)
      if (formData.CompanyLogo) {
        formDataUpload.append("CompanyLogo", formData.CompanyLogo);
      }

      // Service Categories (append each as array)
      if (Array.isArray(formData.serviceCategories)) {
        formData.serviceCategories.forEach((cat) => {
          formDataUpload.append("ServiceCategories", Number(cat.id));
        });
      }

      // Submit application with FormData
      const response = await apiService.createVendorApplication(formDataUpload);
      if (response) {
        const formDataUpload = new FormData();
        // First append all files
        Object.values(certificate).forEach((doc) => {
          if (doc?.file) {
            formDataUpload.append(`Files`, doc.file);
          }
        });

        // Then append all doc types
        Object.values(certificate).forEach((doc) => {
          if (doc?.file) {
            formDataUpload.append(`DocTypes`, 2);
          }
        });
        // Append files

        const data = await apiService.uploadVendordocument(
          formDataUpload,
          response?.data?.id,
        );
        console.log("Upload response:", data);
        if (data) {
          subscribe(response?.data?.id);
        }
      }
    } catch (error) {
      console.error("Submission error:", error);
      setLoading(false);
    }
  };

  console.log("errors", errors);
  const FileUploadField = ({
    name,
    label,
    required = false,
    accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
    id,
  }: {
    name: string;
    label: string;
    required?: boolean;
    accept?: string;
    id?: number;
  }) => {
    const file = certificate[name]?.file || null;
    const progress = uploadProgress[name];
    const hasError = errors[name];
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>

        <div
          className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
            hasError
              ? "border-red-300 bg-red-50"
              : "border-gray-300 hover:border-blue-400"
          }`}
        >
          {file ? (
            <div className="space-y-2">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
              <p className="text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          ) : progress !== undefined ? (
            <div className="space-y-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm text-gray-600">Uploading... {progress}%</p>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="text-sm text-gray-600">
                <span className="font-medium text-blue-600 cursor-pointer">
                  Click to upload
                </span>{" "}
                or drag and drop
              </p>
              <p className="text-xs text-gray-500">PDF, DOC, JPG up to 10MB</p>
            </div>
          )}

          <input
            type="file"
            accept={accept}
            onChange={(e) => handleFileUpload(e, name, id)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        {hasError && <p className="mt-1 text-sm text-red-600">{hasError}</p>}
      </div>
    );
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }
  console.log("mapCenter", mapCenter);
  console.log("vendor.serviceRadius", vendor.serviceRadius);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white px-5 py-1 shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto  sm:px-6 lg:px-8">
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
                to="/home"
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
            {/* <a
              href="/#services"
              className="block text-gray-700 hover:text-blue-600"
            >
              Services
            </a>
            <a
              href="/#features"
              className="block text-gray-700 hover:text-blue-600"
            >
              Features
            </a>
            <a
              href="/#testimonials"
              className="block text-gray-700 hover:text-blue-600"
            >
              Testimonials
            </a>
            <Link
              to="/pricing"
              className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
            >
              Pricing
            </Link> */}
            {/* <Link
              to="/support"
              className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
            >
              Contact
            </Link> */}
            <Link to="/home" className="block text-gray-700 hover:text-blue-600">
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Vendor Application
          </h1>
          <p className="mt-2 text-base sm:text-lg text-gray-600 px-4">
            Join our network of trusted service providers
          </p>
        </div>

        {/* Progress Steps */}
       <div className="mb-8">
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-0">

    {steps.map((step, index) => {
      const isCompleted = step.id < currentStep;
      const isActive = step.id === currentStep;

      return (
        <div
          key={step.id}
          className="relative flex lg:flex-1"
        >
          {/* MOBILE VIEW */}
          <div className="lg:hidden w-full flex gap-4 items-start">
            {/* Timeline */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shadow-md
                  ${isCompleted && "bg-green-600 text-white"}
                  ${isActive && "bg-blue-600 text-white"}
                  ${!isCompleted && !isActive && "bg-gray-200 text-gray-500"}
                `}
              >
                {isCompleted ? <CheckCircle className="w-5 h-5" /> : step.id}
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

          {/* DESKTOP VIEW (unchanged) */}
          <div className="hidden lg:flex flex-col lg:flex-row items-center w-full relative">
            <div className="flex flex-col items-center z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all
                  ${isCompleted && "bg-green-600 text-white"}
                  ${isActive && "bg-blue-600 text-white"}
                  ${!isCompleted && !isActive && "bg-gray-200 text-gray-600"}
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
                  backgroundColor: isCompleted ? "#22c55e" : "#e5e7eb",
                }}
              />
            )}
          </div>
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
              <div className="p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Personal Information
                </h2>
                <div className="p-6 overflow-y-auto  flex-1">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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

                  {/* Divider */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className={`form-input ${
                          errors.firstName
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                        placeholder="Enter first name"
                      />
                      {errors.firstName && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.firstName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className={`form-input ${
                          errors.lastName ? "border-red-300" : "border-gray-300"
                        }`}
                        placeholder="Enter last name"
                      />
                      {errors.lastName && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.lastName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`form-input ${
                          errors.name ? "border-red-300" : "border-gray-300"
                        }`}
                        placeholder="Enter company name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.name}
                        </p>
                      )}
                    </div>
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
                        placeholder="Company registration number"
                      />
                      {errors.registrationNumber && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.registrationNumber}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Person <span className="text-red-500">*</span>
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
                        placeholder="Full name of contact person"
                      />
                      {errors.contactPerson && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.contactPerson}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleInputChange}
                        className={`form-input ${
                          errors.contactEmail
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                        placeholder="contact@company.com"
                      />
                      {errors.contactEmail && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.contactEmail}
                        </p>
                      )}
                    </div>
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
                        className={`form-input ${
                          errors.latitude ? "border-red-300" : "border-gray-300"
                        }`}
                        placeholder="+27 11 123 4567"
                      />
                      {errors.latitude && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.latitude}
                        </p>
                      )}
                    </div>{" "}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Longitude <span className="text-red-500">*</span>
                      </label>

                      <div className="flex items-center gap-2">
                        {/* Input field */}
                        <input
                          type="number"
                          step="0.000001"
                          name="longitude"
                          disabled
                          value={formData.longitude}
                          className={`form-input flex-1 ${errors.longitude ? "border-red-300" : "border-gray-300"}`}
                          placeholder="Enter longitude"
                        />

                        {/* Icon button outside input */}
                        <button
                          type="button"
                          onClick={() => setModalOpen(true)}
                          className="p-3  hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center"
                          title="Choose Location"
                        >
                          <LucideMapPinned className="h-6 w-6 text-blue-600" />
                        </button>
                      </div>

                      {/* Error message */}
                      {errors.longitude && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.longitude}
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                        Business Address <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="businessAddress"
                        value={formData.businessAddress}
                        onChange={handleInputChange}
                        rows={3}
                        className={`form-input ${
                          errors.businessAddress
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                        placeholder="Complete business address"
                      />
                      {errors.businessAddress && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.businessAddress}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div className="w-full">
                      {/* Label */}
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Phone Number <span className="text-red-500">*</span>
                      </label>

                      {/* Input Wrapper */}
                      <div
                        className={`w-full flex items-center rounded-xl border bg-white dark:bg-gray-800 overflow-hidden
      ${
        errors.contactPhone
          ? "border-red-400"
          : "border-gray-300 dark:border-gray-600"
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

                        {/* Phone Input */}
                        <input
                          type="tel"
                          name="contactPhone"
                          value={formData.contactPhone}
                          onChange={handleInputChange}
                          placeholder="Enter phone number"
                          className="
        w-full
        min-w-0
        h-12
        px-3
        text-sm
        bg-transparent
        outline-none
        text-gray-800 dark:text-gray-200
        placeholder:text-gray-400
      "
                        />
                      </div>

                      {/* Error */}
                      {errors.contactPhone && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.contactPhone}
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
                        className="form-input border border-gray-300 max-w-full truncate"
                      >
                        <option value="">Select branch</option>

                        {Array.isArray(activeBranch) &&
                          activeBranch.map((e) => (
                            <option key={e.id} value={e.id}>
                              {e.branchDisplayName.length > 25
                                ? e.branchDisplayName.slice(0, 25) + "..."
                                : e.branchDisplayName}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Documents */}
            {currentStep === 2 && (
              <div className="">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Required Documents
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FileUploadField
                    name="registrationDocument"
                    label="Company Registration (CK Document)"
                    id={1}
                    required
                  />
                  <FileUploadField
                    name="taxClearanceCertificate"
                    label="Tax Clearance Certificate"
                    id={2}
                    required
                  />

                  <FileUploadField
                    name="sectoralCertifications"
                    label="Sectoral Certifications"
                    id={3}
                  />

                  <FileUploadField
                    name="csdRegistration"
                    label="CSD Registration Confirmation"
                    id={4}
                    required
                  />
                </div>

                <div className="bg-blue-50 dark:bg-gray-800  border border-blue-200 rounded-lg p-4 mt-4">
                  <div className="flex">
                    <FileText className="w-5 h-5 text-blue-400 mr-2 dark:text-white" />
                    <div>
                      <h3 className="text-sm font-medium text-blue-800 dark:text-white">
                        Document Requirements
                      </h3>
                      <ul className="mt-2 text-sm text-blue-700 list-disc dark:text-white list-inside space-y-1">
                        <li>All documents must be clear and legible</li>
                        <li>Accepted formats: PDF, DOC, DOCX, JPG, PNG</li>
                        <li>Maximum file size: 10MB per document</li>
                        <li>Documents must be current and valid</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Business Details */}
            {currentStep === 3 && (
              <div className="">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Business Details
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="businessDescription"
                    value={formData.businessDescription}
                    onChange={handleInputChange}
                    rows={4}
                    className={`form-input ${
                      errors.businessDescription
                        ? "border-red-300"
                        : "border-gray-300"
                    }`}
                    placeholder="Describe your business, services, and experience"
                  />
                  {errors.businessDescription && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.businessDescription}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                      Years in Business <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="yearsInBusiness"
                      value={formData.yearsInBusiness}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.yearsInBusiness
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                    >
                      <option value="">Select years</option>
                      <option value="0-1">0-1 years</option>
                      <option value="2-5">2-5 years</option>
                      <option value="5-10">5-10 years</option>
                      <option value="10+">10+ years</option>
                    </select>
                    {errors.yearsInBusiness && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.yearsInBusiness}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                      Number of Employees{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="numberOfEmployees"
                      value={formData.numberOfEmployees}
                      onChange={handleInputChange}
                      className={`form-input ${
                        errors.numberOfEmployees
                          ? "border-red-300"
                          : "border-gray-300"
                      }`}
                    >
                      <option value="">Select range</option>
                      <option value="1-5">1-5 employees</option>
                      <option value="6-20">6-20 employees</option>
                      <option value="21-50">21-50 employees</option>
                      <option value="50+">50+ employees</option>
                    </select>
                    {errors.numberOfEmployees && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.numberOfEmployees}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                      Payment Terms
                    </label>

                    {/* Input Box */}
                    <div
                      onClick={() => setShowTerms(!showTerms)}
                      className={`flex items-center justify-between border rounded-md px-3 py-2 cursor-pointer bg-white
        ${errors.yearsInBusiness ? "border-red-300" : "border-gray-300"}`}
                    >
                      {/* Left side */}
                      <div className="flex items-center gap-2">
                        {selectedTerm ? (
                          <>
                            <span className="text-gray-800">
                              {selectedTerm.termName}
                            </span>
                          </>
                        ) : (
                          <span className="text-gray-400">Select term</span>
                        )}
                      </div>

                      {/* Right side (ONLY when selected) */}
                      <div className="flex items-center gap-2">
                        {selectedTerm && (
                          <button
                            type="button"
                            title="View payment term"
                            onClick={(e) => {
                              e.stopPropagation();
                              console.log("View term details", selectedTerm);
                              // yaha modal / drawer open karo
                              handleOpenPaymentDetail(selectedTerm);
                            }}
                            className="p-1 rounded-md text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.458 12C3.732 7.943 7.523 5 12 5
         c4.478 0 8.268 2.943 9.542 7
         -1.274 4.057-5.064 7-9.542 7
         -4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                          </button>
                        )}
                        <span className="text-gray-500 text-xs">▼</span>
                      </div>
                    </div>

                    {/* Dropdown */}
                    {showTerms && (
                      <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-56 overflow-auto">
                        {terms?.map((term) => (
                          <div
                            key={term.id}
                            onClick={() => {
                              setSelectedTerm(term);
                              setFormData({
                                ...formData,
                                PaymentTermId: term.id,
                              });
                              setShowTerms(false);
                            }}
                            className="px-3 py-2 hover:bg-blue-50 cursor-pointer"
                          >
                            {term.termName}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Error */}
                    {errors.yearsInBusiness && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.yearsInBusiness}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4 mt-4">
                    Service Categories <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {serviceCategoriesData &&
                      serviceCategoriesData?.map((category) => (
                        <label
                          key={category?.id}
                          className="flex items-center p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            name="serviceCategories"
                            value={category.id}
                            checked={formData.serviceCategories.some(
                              (cat) => String(cat.id) === String(category.id),
                            )}
                            onChange={handleInputChange}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />

                          <span className="ml-3 text-sm text-gray-700">
                            {category?.name}
                          </span>
                        </label>
                      ))}
                  </div>
                  {errors.serviceCategories && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.serviceCategories}
                    </p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="mt-4 relative">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Subscription Plans
                </h2>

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
                            {plan.isFree ? "FREE" : ` ${plan.price}`}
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
                {showPayment && (
                  <PaymentModal
                    selectedPlan={formData?.selectedPlan}
                    amount={formData?.selectedPlan?.price}
                    onClose={() => setShowPayment(false)}
                  />
                )}
              </div>
            )}

            {/* Step 4: Review */}
            {currentStep === 5 && (
              <div className="">
                {/* Step Title */}
                <h2 className="text-3xl font-bold text-gray-900 mb-8">
                  Review Application
                </h2>

                {/* Review Card */}
                <div className="bg-white shadow-md rounded-xl p-6 space-y-8 border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                  {/* Company Logo */}
                  {formData.CompanyLogo && (
                    <div className="flex flex-col items-center">
                      <img
                        src={URL.createObjectURL(formData?.CompanyLogo)}
                        alt="Company Logo"
                        className="w-28 h-28 object-cover rounded-full border-4 border-gray-200 shadow-sm mb-3"
                      />
                      <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                        {formData.name}
                      </p>
                    </div>
                  )}

                  {/* Company Information */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 border-b pb-2 border-gray-200 dark:border-gray-700">
                      Company Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Company:
                        </strong>{" "}
                        {formData.name}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Registration:
                        </strong>{" "}
                        {formData.registrationNumber}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Contact:
                        </strong>{" "}
                        {formData.contactPerson}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Email:
                        </strong>{" "}
                        {formData.contactEmail}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Phone:
                        </strong>{" "}
                        {formData.contactPhone}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Latitude:
                        </strong>{" "}
                        {formData.latitude}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Longitude:
                        </strong>{" "}
                        {formData.longitude}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Type:
                        </strong>{" "}
                        {Number(formData.type) === 1
                          ? "General"
                          : "Municipality"}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg col-span-1 md:col-span-2">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Address:
                        </strong>{" "}
                        {formData.businessAddress}
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 border-b pb-2 border-gray-200 dark:border-gray-700">
                      Documents
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>
                          Registration Document:{" "}
                          {certificate.registrationDocument?.file?.name}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>
                          Tax Clearance:{" "}
                          {certificate.taxClearanceCertificate?.file?.name}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={
                            certificate.sectoralCertifications
                              ? "text-green-600 font-bold"
                              : "text-gray-400"
                          }
                        >
                          {certificate.sectoralCertifications ? "✓" : "○"}
                        </span>
                        <span>
                          Sectoral Certifications:{" "}
                          {certificate.sectoralCertifications?.file?.name ||
                            "Not provided"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-green-600 font-bold">✓</span>
                        <span>
                          CSD Registration:{" "}
                          {certificate.csdRegistration?.file?.name}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Business Details */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 border-b pb-2 border-gray-200 dark:border-gray-700">
                      Business Details
                    </h3>
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Years in Business:
                        </strong>{" "}
                        {formData.yearsInBusiness}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Employees:
                        </strong>{" "}
                        {formData.numberOfEmployees}
                      </div>
                      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <strong className="text-gray-700 dark:text-gray-200">
                          Service Categories:
                        </strong>{" "}
                        {formData.serviceCategories
                          .map((cat) => cat.name)
                          .join(", ")}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alert Box */}
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-5 mt-8">
                  <div className="flex">
                    <AlertCircle className="w-6 h-6 text-yellow-500 mr-3 mt-1" />
                    <div>
                      <h3 className="text-base font-semibold text-yellow-900">
                        Before You Submit
                      </h3>
                      <ul className="mt-2 text-sm text-yellow-800 list-disc list-inside space-y-1">
                        <li>Review all information for accuracy</li>
                        <li>Ensure all required documents are uploaded</li>
                        <li>
                          Applications typically take 5-7 business days to
                          review
                        </li>
                        <li>
                          You will receive email updates on your application
                          status
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Terms Checkbox */}
                <div className="flex items-start mt-6">
                  <input
                    id="termsAccepted"
                    name="termsAccepted"
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={handleInputChange}
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                  />
                  <label
                    htmlFor="termsAccepted"
                    className="ml-3 text-sm text-gray-700 leading-6"
                  >
                    I accept the{" "}
                    <a
                      href="#"
                      className="text-blue-600 hover:text-blue-500 font-medium"
                    >
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a
                      href="#"
                      className="text-blue-600 hover:text-blue-500 font-medium"
                    >
                      Privacy Policy
                    </a>
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                </div>
                {errors.termsAccepted && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.termsAccepted}
                  </p>
                )}
              </div>
            )}
          </div>

          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="bg-white w-full max-w-xl rounded-xl shadow-lg p-6 relative">
                {/* Close */}
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-black"
                >
                  ✕
                </button>

                <h2 className="text-lg font-semibold mb-4">
                  Payment Term Details
                </h2>

                {/* Loader */}
                {loadingPayment && (
                  <div className="flex justify-center py-10">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
                  </div>
                )}

                {/* Data */}
                {!loadingPayment && termDetail && (
                  <div className="border rounded-xl p-5 bg-white shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 text-sm">
                      {/* Left Column */}
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Term Code</span>
                          <span className="font-semibold text-gray-900">
                            {termDetail.termCode}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-gray-500">Net Days</span>
                          <span className="font-semibold text-gray-900">
                            {termDetail.netDays} Days
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-gray-500">Discount</span>
                          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                            {termDetail.discountPercentage}%
                          </span>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Term Name</span>
                          <span className="font-semibold text-gray-900">
                            {termDetail.termName}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-gray-500">Advance</span>
                          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                            {termDetail.advancePercentage}%
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-gray-500">Late Fee</span>
                          <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                            {termDetail.lateFeePercentage}%
                          </span>
                        </div>
                      </div>

                      {/* Description - Full Width */}
                      <div className="md:col-span-2 pt-2">
                        <span className="text-gray-500 block mb-2">
                          Description
                        </span>
                        <div className="bg-gray-50 border rounded-lg px-4 py-3 text-gray-800 leading-relaxed">
                          {termDetail.description}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* No Data */}
                {!loadingPayment && !termDetail && (
                  <p className="text-center text-gray-500 py-6">
                    No payment details found
                  </p>
                )}
              </div>
            </div>
          )}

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

            {currentStep < 5 ? (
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

export default VendorApplicationPage;
