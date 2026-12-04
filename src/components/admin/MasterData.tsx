import React, { useEffect, useRef, useState } from "react";
import {
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Database,
  Tag,
  Users,
  Shield,
  MapPin,
  Wrench,
  Loader2,
  ChevronDown,
  Coins,
  Mail,
  View,
  ViewIcon,
  Eye,
  CheckCircle,
  XCircle,
  Currency,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import TableSkeleton from "../../services/TableSkeleton";
import { useLocation } from "react-router-dom";

const MasterData = () => {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("categories");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit">("add");
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [openModal, setOpenModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedEmailTYpe, setSelectedEmailType] = useState("");
  const [materials, setMaterials] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [uoms, setUoms] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState("desc");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.tab && location.state?.subTab) {
      setMaterialSubTab(location.state?.subTab);
      setActiveTab(location.state?.tab);
    }
  }, [location]);

  const tabs = [
    { id: "categories", name: "Service Categories", icon: Tag },
    // { id: 'locations', name: 'Service Areas', icon: MapPin },
    { id: "skills", name: "Skills & Certifications", icon: Wrench },
    { id: "materials", name: "Materials", icon: Shield },
    { id: "subscription", name: "Subscription Plans", icon: Database },
    { id: "currency", name: "Currency & Country ", icon: Coins },
    { id: "emailTemplates", name: "Email Template ", icon: Mail },
    { id: "paymentTerms", name: "Payment Terms ", icon: Mail },
  ];

  const [categories, setCategories] = useState([]);
  const [previewHtml, setPreviewHtml] = useState("");
  const [showModalPre, setShowModalPre] = useState(false);
  const [emailtemplates, setEmailtemplates] = useState();
  const [materialSubTab, setMaterialSubTab] = useState<"approved" | "pending">(
    "approved",
  );
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: null, // "approve" | "reject"
    materialId: null,
  });
  const [actionLoading, setActionLoading] = useState(false);

  const [skills, setSkills] = useState();
  const [emailTypes, setEmailTypes] = useState([]);
  const [emailPlaceholders, setemailPlaceholders] = useState([]);
  const [pendingApproveMaterial, setPendinApprveMaterial] = useState([]);
  const [currencyData, setCurrencyData] = useState([]);
  const [formData, setFormData] = useState<any>({});
  const [emailCategorys, setEmailCategroys] = useState([]);
  const [paymentTerms, setPaymentTermsData] = useState([]);

  const preventDecimal = (e) => {
    if (
      e.key === "." ||
      e.key === "e" ||
      e.key === "E" ||
      e.key === "+" ||
      e.key === "-"
    ) {
      e.preventDefault();
    }
  };

  const preventInvalidNumberKeys = (e) => {
    if (["e", "E", "+", "-"].includes(e.key)) {
      e.preventDefault();
    }
  };

const handlePercentageChange = (key, value, setFormData) => {
  try {
    // allow empty input
    if (value === "") {
      setFormData((prev) => ({
        ...prev,
        [key]: "",
      }));
      return;
    }

    const num = Number(value);

    if (!isNaN(num) && num >= 0.01 && num <= 100) {
      setFormData((prev) => ({
        ...prev,
        [key]: num,
      }));
    }
  } catch (error) {
    console.error("Percentage input error:", error);
  }
};

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // ⏱ debounce time (ms)

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getCurrentData = () => {
    switch (activeTab) {
      case "categories":
        return categories;

      case "skills":
        return skills;

      case "materials":
        return materialSubTab === "approved"
          ? materials
          : pendingApproveMaterial;

      case "subscription":
        return subscriptions;

      case "currency":
        return currencyData;

      case "emailTemplates":
        return emailtemplates;

      case "paymentTerms":
        return paymentTerms;

      default:
        return [];
    }
  };

  const handlePreview = (template) => {
    setPreviewHtml(template);
    setShowModalPre(true);
  };
  const getSubscriptionPlans = async () => {
    try {
      // const res = await apiService.getSubscriptionPlans();
      // setSubscriptions(res?.data || []);
    } catch (err) {
      showError("Failed to load plans");
    }
  };

  const getEmailTypes = async () => {
    try {
      const res = await apiService.getemailTypes();
      setEmailTypes(res || []);
    } catch (err) {
      showError("Failed to load plans");
    }
  };

  const getEmailCategories = async () => {
    try {
      const res = await apiService.getEmailcategories();
      setEmailCategroys(res || []);
    } catch (err) {
      showError("Failed to load plans");
    }
  };

  const getEmailtemplates = async () => {
    setLoadingData(true); // stop loader

    try {
      const params = {
        EmailType: selectedEmailTYpe || "",
        Search: debouncedSearch || "",
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn || "emailType", // default
        SortOrder: sortOrder || "asc", // default
      };
      const res = await apiService.getEmailtemplate(params);
      setEmailtemplates(res?.data?.items || []);
      setTotalCount(res?.data?.totalCount || 0);
      setLoadingData(false); // stop loader
    } catch (err) {
      setLoadingData(false); // stop loader
    }
  };
  const getEmailPlaceholders = async () => {
    try {
      const res = await apiService.getemailPlaceholders();
      setemailPlaceholders(res || []);
    } catch (err) {
      showError("Failed to load plans");
    }
  };

  const handleAdd = () => {
    setModalType("add");
    setSelectedItem(null);
    setFormData({});
    setShowModal(true);
  };

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };
  const handleEdit = (item: any) => {
    setModalType("edit");
    setSelectedItem(item);
    setFormData(item);
    setShowModal(true);
  };

  const textareaRef = useRef(null);
  const insertPlaceholder = (key: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Current cursor positions
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    // Use empty string if bodyHtml is undefined
    const currentText = formData.bodyHtml || "";

    // Insert placeholder at cursor
    const updatedText =
      currentText.slice(0, start) + key + currentText.slice(end);

    // Update state
    setFormData({ ...formData, bodyHtml: updatedText });

    // Restore cursor position after inserted placeholder
    setTimeout(() => {
      textarea.focus();
      const cursorPos = start + key.length;
      textarea.selectionStart = textarea.selectionEnd = cursorPos;
    }, 0);
  };

  const getCategoriesList = async () => {
    setLoadingData(true);
    try {
      const list = await apiService.getserviceCategories();
      console.log(list?.data);
      setCategories(list?.data);
    } catch (error) {
      showError(error?.message || "Something went wrong");
    } finally {
      setLoadingData(false); // stop loader
    }
  };

  const getPaymentTerms = async () => {
    setLoadingData(true); // stop loader

    try {
      const params = {
        Search: debouncedSearch || "",
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn || "name", // default
        SortOrder: sortOrder || "asc", // default
      };

      const list = await apiService.getPaymentTermList(params);
      setPaymentTermsData(list?.data?.items || []);
      setTotalCount(list?.data?.totalCount || 0);
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoadingData(false); // stop loader
    }
  };

  const handleApproveMaterial = (id) => {
    setConfirmModal({
      open: true,
      type: "approve",
      materialId: id,
    });
  };

  const handleRejectMaterial = (id) => {
    setConfirmModal({
      open: true,
      type: "reject",
      materialId: id,
    });
  };

  const handleConfirmAction = async () => {
    const { type, materialId } = confirmModal;
    if (!materialId) return;

    setActionLoading(true);

    try {
      if (type === "approve") {
        await apiService.MaterialApprove(materialId);
        showSuccess("Material approved successfully");
      } else if (type === "reject") {
        await apiService.MaterialReject(materialId);
        showSuccess("Material rejected successfully");
      }
      getMaterialsPendingApprovalList();
    } catch (error) {
      console.error(error);
    } finally {
      setActionLoading(false);
      setConfirmModal({ open: false, type: null, materialId: null });
    }
  };

  const getCurrencyList = async () => {
    setLoadingData(true);
    try {
      const list = await apiService.getCurrencies();
      console.log(list?.data);
      setCurrencyData(list?.data);
    } catch (error) {
      showError(error?.message || "Something went wrong");
    } finally {
      setLoadingData(false); // stop loader
    }
  };

  const getuomsList = async () => {
    try {
      const list = await apiService.getuoms();
      console.log(list?.data);
      setUoms(list);
    } catch (error) {
      showError(error?.message || "Something went wrong");
    }
  };

  const getSkillList = async () => {
    try {
      const list = await apiService.getSkills();
      console.log(list?.data);
      setSkills(list?.data);
    } catch (error) {
      showError(error?.message || "Something went wrong");
    }
  };

  const getMaterialsList = async () => {
    setLoadingData(true); // stop loader

    try {
      const params = {
        CategoryId: selectedCategory || "",
        UOM: selectedStatus || "", // if you’re using UOM filter as "status"
        Search: debouncedSearch || "",
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn || "name", // default
        SortOrder: sortOrder || "asc", // default
      };

      const list = await apiService.getMaterialsList(params);
      setMaterials(list?.data?.items || []);
      setTotalCount(list?.data?.totalCount || 0);
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoadingData(false); // stop loader
    }
  };

  const getMaterialsPendingApprovalList = async () => {
    setLoadingData(true); // stop loader
    try {
      const list = await apiService.getMaterialsPendingApproval();
      setPendinApprveMaterial(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoadingData(false); // stop loader
    }
  };

  const getSubscriptionList = async () => {
    setLoadingData(true); // stop loader

    try {
      const list = await apiService.getSubscription();
      setSubscriptions(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoadingData(false); // stop loader
    }
  };

  useEffect(() => {
    if (activeTab === "emailTemplates") {
      getEmailtemplates();
    }
  }, [
    activeTab,
    selectedEmailTYpe,
    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);

  useEffect(() => {
    if (activeTab === "materials" && materialSubTab === "approved") {
      getMaterialsList();
    }
  }, [
    activeTab,
    selectedCategory,
    selectedStatus,
    debouncedSearch,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
    materialSubTab,
  ]);

  useEffect(() => {
    if (activeTab === "paymentTerms") {
      getPaymentTerms();
    }
  }, [activeTab, debouncedSearch, pageNumber, pageSize, sortColumn, sortOrder]);

  useEffect(() => {
    if (activeTab === "materials" && materialSubTab === "pending") {
      getMaterialsPendingApprovalList();
    }
  }, [materialSubTab]);

  useEffect(() => {
    getCategoriesList();
    getCurrencyList();
    getSkillList();
    getuomsList();
    getSubscriptionPlans();
    getSubscriptionList();
    getEmailTypes();
    getEmailCategories();
    getEmailPlaceholders();
    getEmailtemplates();
  }, []);
  const handleDelete = (id: number) => {
    setOpenModal(true);
    setDeleteId(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      switch (activeTab) {
        case "categories":
          try {
            if (modalType === "add") {
              await apiService.createServiceCategory(formData);
              showSuccess("Category added successfully");
            } else {
              await apiService.updateServiceCategory(selectedItem.id, formData);
              showSuccess("Category updated successfully");
            }

            // ✅ Refresh list after success
            await getCategoriesList();
          } catch (error: any) {
            showError(error?.message || "Something went wrong");
          }
          break;

        case "skills":
          try {
            if (modalType === "add") {
              await apiService.createSkill(formData);
              showSuccess("Skill created successfully");
            } else {
              await apiService.updateSkill(formData.id, {
                name: formData?.name,
                categoryId: formData.categoryId,
                description: formData?.description,
                certificationRequired: formData?.certificationRequired,
                isActive: formData?.isActive,
              });
              showSuccess("Skill updated successfully");
            }
            await getSkillList();
          } catch (error: any) {
            showError(error?.message || "Error saving skill");
          }
          break;
        case "materials":
          try {
            if (modalType === "add") {
              await apiService.createMaterial({
                name: formData?.name,
                description: formData?.description,
                materialCode: formData?.materialCode,
                unitOfMeasure: Number(formData?.unitOfMeasure),
                categoryId: Number(formData?.categoryId),
              });
              showSuccess("Material created successfully");
            } else {
              await apiService.updateMaterial(formData.id, {
                name: formData?.name,
                description: formData?.description,
                materialCode: formData?.materialCode,
                unitOfMeasure: Number(formData?.unitOfMeasure),
                categoryId: Number(formData?.categoryId),
              });
              showSuccess("Material updated successfully");
            }
            await getMaterialsList();
          } catch (error: any) {
            showError(error?.message || "Error saving skill");
          }
          break;
        case "subscription":
          try {
            const payload = {
              id: formData?.id || 0,
              name: formData?.name,
              description: formData?.description,
              durationDays: Number(formData?.durationDays),
              jobLimit: Number(formData?.jobLimit),
              vendorLimit: Number(formData?.vendorLimit),
              productLimit: Number(formData?.productLimit),
              assetLimit: Number(formData?.assetLimit),
              staffLimit: Number(formData?.staffLimit),
              teamLimit: Number(formData?.teamLimit),
              clientLimit: Number(formData?.clientLimit),
              commissionPercentage: Number(formData?.commissionPercentage),
              price: Number(formData?.price),
              isFree: formData?.isFree,
            };

            if (modalType === "add") {
              await apiService.createSubscription(payload);
              showSuccess("Subscription plan created successfully");
            } else {
              await apiService.updateSubscription(payload);
              showSuccess("Subscription plan updated successfully");
            }

            await getSubscriptionList();
          } catch (error: any) {
            showError(error?.message || "Error saving subscription plan");
          }
          break;
        case "currency":
          try {
            if (modalType === "add") {
              const formDataCur = new FormData();
              formDataCur.append("CurrencyCode", formData.currencyCode);
              formDataCur.append("CurrencyName", formData.currencyName);
              formDataCur.append("Symbol", formData.symbol);
              formDataCur.append("CountryName", formData.countryName);

              formDataCur.append("Flag", formData.flagFile); // File (PNG/JPG)

              await apiService.createCurrencies(formDataCur);
              showSuccess("Currency created successfully");
            } else {
              const formDataCur = new FormData();

              formDataCur.append("CurrencyCode", formData.currencyCode);
              formDataCur.append("CurrencyName", formData.currencyName);
              formDataCur.append("Symbol", formData.symbol);
              formDataCur.append("CountryName", formData.countryName);

              formDataCur.append(
                "Flag",
                formData.flagFile ? formData.flagFile : formData?.flagUrl,
              ); // File (PNG/JPG)

              await apiService.updateCurrencies(formData.id, formDataCur);
              showSuccess("Currency updated successfully");
            }
            await getCurrencyList();
          } catch (error: any) {
            showError(error?.message || "Error saving skill");
          }
          break;

        case "emailTemplates":
          try {
            const payload = {
              emailType: formData?.emailType,
              subject: formData?.subject || "",
              bodyHtml: formData?.bodyHtml || "",
              bodyText: formData?.bodyText || "",
            };

            if (modalType === "add") {
              await apiService.createEmailtemplates(payload);
              showSuccess("Email template created successfully");
            } else {
              const payload = {
                subject: formData?.subject || "",
                bodyHtml: formData?.bodyHtml || "",
                bodyText: formData?.bodyHtml || "",
              };
              await apiService.updateEmailtemplate(formData.id, payload);
              showSuccess(" Email template updated successfully");
            }

            await getEmailtemplates();
          } catch (error: any) {
            showError(error?.message || "Error saving subscription plan");
          }
          break;
        case "paymentTerms":
          try {
            const payload = {
              termCode: formData?.termCode?.trim(),
              termName: formData?.termName?.trim(),
              description: formData?.description || "",
              netDays: Number(formData?.netDays) || 0,

              isAdvancePayment: Boolean(formData?.isAdvancePayment),
              advancePercentage: formData?.isAdvancePayment
                ? Number(formData?.advancePercentage) || 0
                : 0,

              hasEarlyDiscount: Boolean(formData?.hasEarlyDiscount),
              discountPercentage: formData?.hasEarlyDiscount
                ? Number(formData?.discountPercentage) || 0
                : 0,
              discountDays: formData?.hasEarlyDiscount
                ? Number(formData?.discountDays) || 0
                : 0,

              hasLateFee: Boolean(formData?.hasLateFee),
              lateFeePercentage: formData?.hasLateFee
                ? Number(formData?.lateFeePercentage) || 0
                : 0,
              graceDays: formData?.hasLateFee
                ? Number(formData?.graceDays) || 0
                : 0,

              isDefault: Boolean(formData?.isDefault),
            };

            if (modalType === "add") {
              await apiService.createPaymentTerms(payload);
              showSuccess("Payment term created successfully");
            } else {
              await apiService.updatePaymentTerms(formData.id, payload);
              showSuccess("Payment term updated successfully");
            }

            await getPaymentTerms();
          } catch (error: any) {
            showError(
              error?.response?.data?.message ||
                error?.message ||
                "Error saving payment term",
            );
          }
          break;

        default:
          console.warn("Unknown tab:", activeTab);
      }
      // ✅ Reset form & close modal
      setShowModal(false);
      setFormData({});
    } catch (error) {
      console.error("Error saving item:", error);
      showError("Error saving item. Please try again.");
    } finally {
      setOpenModal(false);
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setLoading(true);

    try {
      switch (activeTab) {
        case "categories":
          try {
            await apiService.deleteServiceCategory(deleteId);
            showSuccess("Category deleted successfully");
            await getCategoriesList();
          } catch (error: any) {
            showError(error?.message || "Failed to delete category");
          }
          break;

        case "skills":
          try {
            await apiService.deleteSkill(deleteId);
            showSuccess("Skill deleted successfully");
            await getSkillList();
          } catch (error: any) {
            showError(error?.message || "Failed to delete skill");
          }
          break;

        case "materials":
          try {
            await apiService.deleteMaterial(deleteId);
            showSuccess("Material deleted successfully");
            await getMaterialsList();
          } catch (error: any) {
            showError(error?.message || "Failed to delete material");
          }
          break;

        case "subscription":
          try {
            await apiService.deleteSubscription(deleteId);
            showSuccess("Subscription deleted successfully");
            await getSubscriptionList();
          } catch (error: any) {
            showError(error?.message || "Failed to delete subscription");
          }
          break;
        case "currency":
          try {
            await apiService.deleteCurrencies(deleteId);
            showSuccess("Currencies deleted successfully");
            await getSubscriptionList();
          } catch (error: any) {
            showError(error?.message || "Failed to delete Currencies");
          }
          break;
        case "emailTemplates":
          try {
            await apiService.deleteEmailtemplate(deleteId);
            showSuccess("Email template deleted successfully");
            await getSubscriptionList();
          } catch (error: any) {
            showError(error?.message || "Failed to delete Email template");
          }
          break;
        case "paymentTerms":
          try {
            await apiService.deletePayment(deleteId);
            showSuccess("Payment Term deleted successfully");
            await getPaymentTerms();
          } catch (error: any) {
            showError(error?.message || "Failed to delete Email template");
          }
          break;
        default:
          console.warn("Unknown tab:", activeTab);
      }

      // ✅ Close modal after success
      setOpenModal(false);
      setDeleteId(null);
    } catch (error) {
      console.error("Error deleting item:", error);
      showError("Error deleting item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    setPageNumber(1);
  }, [activeTab, materialSubTab]);

  const data = getCurrentData();
  const disableSortingTabs = ["materials", "emailTemplates"];

  const sortedData = React.useMemo(() => {
    if (!sortColumn || disableSortingTabs.includes(activeTab)) {
      return data || [];
    }

    return [...data].sort((a, b) => {
      const valA = a?.[sortColumn]?.toString().toLowerCase() || "";
      const valB = b?.[sortColumn]?.toString().toLowerCase() || "";

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sortColumn, sortOrder, activeTab]);

  const disablePaginationTabs = ["materials", "emailTemplates"];

  React.useEffect(() => {
    if (disablePaginationTabs.includes(activeTab)) {
      return; // ❌ skip totalCount update
    }

    setTotalCount(sortedData.length);
  }, [sortedData, activeTab]);

 const renderForm = () => {
  const InputClass =
    "w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:bg-gray-900 dark:border-gray-800 dark:text-white";

  const TextareaClass =
    "w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:bg-gray-900 dark:border-gray-800 dark:text-white";

  const SelectClass =
    "w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:bg-gray-900 dark:border-gray-800 dark:text-white";

  const LabelClass = "text-xs font-medium text-gray-600 dark:text-gray-300";

  const CardClass =
    "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:bg-gray-950 dark:border-gray-800";

  const SectionTitle =
    "text-sm font-semibold text-gray-900 dark:text-white";

  const Switch = ({ checked, onChange, label }) => (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-gray-700 dark:text-gray-200">{label}</p>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
          checked ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );

  switch (activeTab) {
    // =========================
    // ✅ CATEGORIES
    // =========================
    case "categories":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Category Details</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LabelClass}>Category Name *</label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Electrical, Stationery..."
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className={TextareaClass}
                  rows={3}
                  placeholder="Write a short description..."
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <label className={LabelClass}>Color</label>
                  <p className="text-xs text-gray-500">
                    Choose a label color
                  </p>
                </div>

                <input
                  type="color"
                  value={formData.color || "#3B82F6"}
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                  className="h-10 w-14 rounded-xl border border-gray-200 bg-white p-1 dark:border-gray-700"
                />
              </div>

              <Switch
                checked={formData.isActive !== false}
                onChange={(val) =>
                  setFormData({ ...formData, isActive: val })
                }
                label="Active"
              />
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ MATERIALS
    // =========================
    case "materials":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Material Details</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LabelClass}>Name *</label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Cement, Laptop..."
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Code *</label>
                <input
                  type="text"
                  value={formData.materialCode || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, materialCode: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: MAT-001"
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className={TextareaClass}
                  rows={3}
                  placeholder="Write a short description..."
                />
              </div>

              <div>
                <label className={LabelClass}>Unit Of Measure *</label>
                <select
                  value={formData.unitOfMeasure || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, unitOfMeasure: e.target.value })
                  }
                  className={SelectClass}
                  required
                >
                  <option value="">Select UOM</option>
                  {uoms?.map((u) => (
                    <option key={u?.id} value={u?.id}>
                      {u?.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LabelClass}>Category *</label>
                <select
                  value={formData.categoryId || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className={SelectClass}
                  required
                >
                  <option value="">Select Category</option>
                  {categories?.map((c) => (
                    <option key={c?.id} value={c?.id}>
                      {c?.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ LOCATIONS
    // =========================
    case "locations":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Location Details</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LabelClass}>Location Name *</label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Indore Warehouse"
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className={TextareaClass}
                  rows={3}
                  placeholder="Write a short description..."
                />
              </div>

              <div>
                <label className={LabelClass}>Coordinates</label>
                <input
                  type="text"
                  value={formData.coordinates || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, coordinates: e.target.value })
                  }
                  placeholder="latitude, longitude"
                  className={InputClass}
                />
              </div>

              <Switch
                checked={formData.isActive !== false}
                onChange={(val) =>
                  setFormData({ ...formData, isActive: val })
                }
                label="Active"
              />
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ SKILLS
    // =========================
    case "skills":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Skill Details</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LabelClass}>Skill Name *</label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Welding, JavaScript..."
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className={TextareaClass}
                  rows={3}
                  placeholder="Write a short description..."
                />
              </div>

              <div>
                <label className={LabelClass}>Category *</label>
                <select
                  value={formData.categoryId || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className={SelectClass}
                  required
                >
                  <option value="">Select Category</option>
                  {categories?.map((c) => (
                    <option key={c?.id} value={c?.id}>
                      {c?.name}
                    </option>
                  ))}
                </select>
              </div>

              <Switch
                checked={!!formData.certificationRequired}
                onChange={(val) =>
                  setFormData({ ...formData, certificationRequired: val })
                }
                label="Certification Required"
              />

              <Switch
                checked={formData.isActive !== false}
                onChange={(val) =>
                  setFormData({ ...formData, isActive: val })
                }
                label="Active"
              />
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ SUBSCRIPTION
    // =========================
    case "subscription":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Plan Details</p>

            <div className="mt-4 grid grid-cols-1 gap-4">
              <div>
                <label className={LabelClass}>Plan Name</label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Starter, Pro..."
                />
              </div>

              <div>
                <label className={LabelClass}>Duration (Days)</label>
                <input
                  type="number"
                  value={formData.durationDays || ""}
                  onKeyDown={preventDecimal}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      durationDays: e.target.value,
                    })
                  }
                  className={InputClass}
                  placeholder="Eg: 30"
                />
              </div>

              <div>
                <label className={LabelClass}>
                  Price ({user?.currencySymbol})
                </label>
                <input
                  type="number"
                  value={formData.price || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: 999"
                />
              </div>

              <div>
                <label className={LabelClass}>Commission (%)</label>
                <input
                  type="number"
                  value={formData.commissionPercentage || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      commissionPercentage: e.target.value,
                    })
                  }
                  className={InputClass}
                  placeholder="Eg: 10"
                />
              </div>
            </div>
          </div>

          <div className={CardClass}>
            <p className={SectionTitle}>Limits</p>

            <div className="mt-4 grid grid-cols-1 gap-4">
              {[
                { key: "jobLimit", label: "Job Limit" },
                { key: "vendorLimit", label: "Vendor Limit" },
                { key: "productLimit", label: "Product Limit" },
                { key: "assetLimit", label: "Asset Limit" },
                { key: "staffLimit", label: "Staff Limit" },
                { key: "teamLimit", label: "Team Limit" },
                { key: "clientLimit", label: "Client Limit" },
              ].map((f) => (
                <div key={f.key}>
                  <label className={LabelClass}>{f.label}</label>
                  <input
                    type="number"
                    value={formData?.[f.key] || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, [f.key]: e.target.value })
                    }
                    className={InputClass}
                    placeholder={`Enter ${f.label}`}
                  />
                </div>
              ))}

              <div>
                <label className={LabelClass}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className={TextareaClass}
                  rows={3}
                  placeholder="Write plan details..."
                />
              </div>

              <Switch
                checked={!!formData?.isFree}
                onChange={(val) =>
                  setFormData({
                    ...formData,
                    isFree: val,
                    price: val ? 0 : formData.price,
                  })
                }
                label="Is Free Plan?"
              />
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ CURRENCY
    // =========================
    case "currency":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Currency Details</p>

            <div className="mt-4 grid grid-cols-1 gap-4">
              <div>
                <label className={LabelClass}>Currency Code</label>
                <input
                  type="text"
                  value={formData.currencyCode || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, currencyCode: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: INR"
                />
              </div>

              <div>
                <label className={LabelClass}>Currency Name</label>
                <input
                  type="text"
                  value={formData.currencyName || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, currencyName: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Indian Rupee"
                />
              </div>

              <div>
                <label className={LabelClass}>Symbol</label>
                <input
                  type="text"
                  value={formData.symbol || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, symbol: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: ₹"
                />
              </div>

              <div>
                <label className={LabelClass}>Country Name</label>
                <input
                  type="text"
                  value={formData.countryName || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, countryName: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: India"
                />
              </div>
            </div>
          </div>

          {/* FLAG UPLOAD CARD */}
          <div className={CardClass}>
            <p className={SectionTitle}>Flag</p>

            <div className="mt-4 flex items-center gap-4">
              <label className="cursor-pointer">
                <div className="px-4 py-3 rounded-2xl border border-gray-200 bg-gray-50 text-sm font-medium text-gray-700 dark:bg-gray-900 dark:border-gray-800 dark:text-gray-200">
                  Upload Flag
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const preview = URL.createObjectURL(file);
                        setFormData({
                          ...formData,
                          flagFile: file,
                          flagPreview: preview,
                          flagUrl: "",
                        });
                      }
                    }}
                  />
                </div>
              </label>

              {(formData.flagPreview || formData.flagUrl) && (
                <div className="relative w-16 h-16 rounded-2xl border overflow-hidden">
                  <img
                    src={
                      formData.flagPreview || `${BASE_URL}/${formData.flagUrl}`
                    }
                    alt="flag"
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        flagFile: null,
                        flagPreview: "",
                        flagUrl: "",
                      })
                    }
                    className="absolute top-1 right-1 w-7 h-7 rounded-full bg-red-600 text-white text-xs flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ EMAIL TEMPLATES
    // =========================
    case "emailTemplates":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Email Metadata</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LabelClass}>Email Category *</label>
                <select
                  value={formData.emailCategory || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emailCategory: Number(e.target.value),
                    })
                  }
                  className={SelectClass}
                  required
                >
                  <option value="">Select Email Category</option>
                  {emailCategorys?.map((e) => (
                    <option key={e?.id} value={e?.id}>
                      {e?.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LabelClass}>Email Type *</label>
                <select
                  value={formData.emailType || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emailType: Number(e.target.value),
                    })
                  }
                  className={SelectClass}
                  required
                >
                  <option value="">Select Email Type</option>
                  {emailTypes?.map((e) => (
                    <option key={e?.id} value={e?.id}>
                      {e?.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LabelClass}>Email Subject *</label>
                <input
                  type="text"
                  value={formData.subject || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Enter subject"
                  required
                />
              </div>
            </div>
          </div>

          <div className={CardClass}>
            <p className={SectionTitle}>Email Body</p>

            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                {emailPlaceholders?.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => insertPlaceholder(p)}
                    className="px-3 py-2 rounded-xl text-xs font-medium border bg-blue-50 text-blue-700 border-blue-200"
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div>
                <label className={LabelClass}>Body HTML</label>
                <textarea
                  ref={textareaRef}
                  value={formData.bodyHtml || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, bodyHtml: e.target.value })
                  }
                  className={`${TextareaClass} h-44`}
                  placeholder="Write your HTML here..."
                />
              </div>
            </div>
          </div>
        </div>
      );

    // =========================
    // ✅ PAYMENT TERMS
    // =========================
    case "paymentTerms":
      return (
        <div className="space-y-4">
          <div className={CardClass}>
            <p className={SectionTitle}>Payment Term</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LabelClass}>Term Code *</label>
                <input
                  type="text"
                  value={formData.termCode || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, termCode: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: NET30"
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Term Name *</label>
                <input
                  type="text"
                  value={formData.termName || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, termName: e.target.value })
                  }
                  className={InputClass}
                  placeholder="Eg: Net 30 Days"
                  required
                />
              </div>

              <div>
                <label className={LabelClass}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className={TextareaClass}
                  placeholder="Write details..."
                />
              </div>

              <div>
                <label className={LabelClass}>Net Days</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={formData.netDays || ""}
                  onKeyDown={preventDecimal}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      netDays: Number(e.target.value),
                    })
                  }
                  className={InputClass}
                  placeholder="Eg: 30"
                />
              </div>

              <Switch
                checked={!!formData.isAdvancePayment}
                onChange={(val) =>
                  setFormData({ ...formData, isAdvancePayment: val })
                }
                label="Advance Payment"
              />

              {formData.isAdvancePayment && (
                <div>
                  <label className={LabelClass}>Advance Percentage (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.advancePercentage || ""}
                    onKeyDown={preventInvalidNumberKeys}
                    onChange={(e) =>
                      handlePercentageChange(
                        "advancePercentage",
                        e.target.value,
                        setFormData,
                      )
                    }
                    className={InputClass}
                    placeholder="Eg: 20"
                  />
                </div>
              )}

              <Switch
                checked={!!formData.hasEarlyDiscount}
                onChange={(val) =>
                  setFormData({ ...formData, hasEarlyDiscount: val })
                }
                label="Early Payment Discount"
              />

              {formData.hasEarlyDiscount && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={LabelClass}>Discount %</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={formData.discountPercentage || ""}
                      onKeyDown={preventInvalidNumberKeys}
                      onChange={(e) =>
                        handlePercentageChange(
                          "discountPercentage",
                          e.target.value,
                          setFormData,
                        )
                      }
                      className={InputClass}
                      placeholder="Eg: 2"
                    />
                  </div>

                  <div>
                    <label className={LabelClass}>Discount Days</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={formData.discountDays || ""}
                      onKeyDown={preventDecimal}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discountDays: Number(e.target.value),
                        })
                      }
                      className={InputClass}
                      placeholder="Eg: 10"
                    />
                  </div>
                </div>
              )}

              <Switch
                checked={!!formData.hasLateFee}
                onChange={(val) =>
                  setFormData({ ...formData, hasLateFee: val })
                }
                label="Late Fee"
              />

              {formData.hasLateFee && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={LabelClass}>Late Fee %</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={formData.lateFeePercentage || ""}
                      onKeyDown={preventInvalidNumberKeys}
                      onChange={(e) =>
                        handlePercentageChange(
                          "lateFeePercentage",
                          e.target.value,
                          setFormData,
                        )
                      }
                      className={InputClass}
                      placeholder="Eg: 1"
                    />
                  </div>

                  <div>
                    <label className={LabelClass}>Grace Days</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={formData.graceDays || ""}
                      onKeyDown={preventDecimal}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          graceDays: Number(e.target.value),
                        })
                      }
                      className={InputClass}
                      placeholder="Eg: 5"
                    />
                  </div>
                </div>
              )}

              <Switch
                checked={!!formData.isDefault}
                onChange={(val) =>
                  setFormData({ ...formData, isDefault: val })
                }
                label="Default Payment Term"
              />
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
};

  const renderTable = () => {
  const paginatedData = React.useMemo(() => {
    const disablePaginationTabs = ["materials", "emailTemplates"];

    if (disablePaginationTabs.includes(activeTab)) {
      return sortedData; // no pagination
    }

    const startIndex = (pageNumber - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, pageNumber, pageSize, activeTab]);

  // ======= MOBILE PAGINATION DATA =======
  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="w-full">
      {loadingData ? (
        <div className="p-4">
          <TableSkeleton rows={7} columns={7} showHeader={true} showFilters />
        </div>
      ) : (
        <>
          {/* ========================= */}
          {/* MATERIAL SUB TABS + FILTERS */}
          {/* ========================= */}
          {activeTab === "materials" && (
            <>
              {/* Sub Tabs */}
              <div className="flex gap-4 mb-4 border-b overflow-x-auto">
                <button
                  onClick={() => setMaterialSubTab("approved")}
                  className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap ${
                    materialSubTab === "approved"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Materials
                </button>

                <button
                  onClick={() => setMaterialSubTab("pending")}
                  className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap ${
                    materialSubTab === "pending"
                      ? "border-yellow-500 text-yellow-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Pending Approval
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col gap-3 mb-6">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="border rounded-xl px-3 py-3 dark:bg-gray-800"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="border rounded-xl px-3 py-3 dark:bg-gray-800"
                >
                  <option value="">All UOMs</option>
                  {uoms.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Search material..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="border rounded-xl px-3 py-3 w-full dark:bg-gray-800"
                />
              </div>
            </>
          )}

          {/* ========================= */}
          {/* EMAIL TEMPLATE FILTERS */}
          {/* ========================= */}
          {activeTab === "emailTemplates" && (
            <div className="flex flex-col gap-3 mb-6">
              <select
                value={selectedEmailTYpe}
                onChange={(e) => setSelectedEmailType(e.target.value)}
                className="border rounded-xl px-3 py-3 dark:bg-gray-800"
              >
                <option value="">Select Email Type</option>
                {emailTypes?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Search email template..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border rounded-xl px-3 py-3 w-full dark:bg-gray-800"
              />
            </div>
          )}

          {/* ========================= */}
          {/* NO DATA */}
          {/* ========================= */}
          {data?.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <Users className="w-7 h-7 mb-2 text-gray-500" />
              <p className="text-gray-600 text-sm">
                No {activeTabName} found
              </p>
            </div>
          ) : (
            <>
              {/* ===================================================== */}
              {/* ✅ MOBILE CARD UI (APK Friendly) */}
              {/* ===================================================== */}
              <div className="block md:hidden space-y-3">
                {paginatedData?.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-gray-200 bg-white dark:bg-gray-900 dark:border-gray-800 p-4 shadow-sm"
                  >
                    {/* Title Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-gray-900 dark:text-white truncate">
                          {item.name ||
                            item?.termName ||
                            item?.currencyName ||
                            "N/A"}
                        </p>

                        {item?.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-3">
                        {/* Preview only for emailTemplates */}
                        {activeTab === "emailTemplates" && (
                          <button
                            onClick={() => handlePreview(item)}
                            className="w-9 h-9 rounded-xl border flex items-center justify-center text-blue-600"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}

                        {/* Pending Material Approve/Reject */}
                        {activeTab === "materials" &&
                          materialSubTab === "pending" && (
                            <>
                              <button
                                onClick={() => handleApproveMaterial(item.id)}
                                className="w-9 h-9 rounded-xl border flex items-center justify-center text-green-600"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleRejectMaterial(item.id)}
                                className="w-9 h-9 rounded-xl border flex items-center justify-center text-red-600"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}

                        {/* Edit/Delete */}
                        {materialSubTab !== "pending" && (
                          <>
                            <button
                              onClick={() => handleEdit(item)}
                              className="w-9 h-9 rounded-xl border flex items-center justify-center text-blue-600"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
                              className="w-9 h-9 rounded-xl border flex items-center justify-center text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      {/* CATEGORY */}
                      {activeTab === "materials" && (
                        <>
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                            <p className="text-gray-500">Category</p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {item.categoryName || "N/A"}
                            </p>
                          </div>

                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                            <p className="text-gray-500">UOM</p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {
                                uoms?.find((e) => e.id === item?.unitOfMeasure)
                                  ?.name
                              }
                            </p>
                          </div>
                        </>
                      )}

                      {/* SKILLS */}
                      {activeTab === "skills" && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 col-span-2">
                          <p className="text-gray-500">Category</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.categoryName || "N/A"}
                          </p>
                        </div>
                      )}

                      {/* PAYMENT TERMS */}
                      {activeTab === "paymentTerms" && (
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 col-span-2">
                          <p className="text-gray-500">Term Code</p>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.termCode || "N/A"}
                          </p>
                        </div>
                      )}

                      {/* CURRENCY */}
                      {activeTab === "currency" && (
                        <>
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                            <p className="text-gray-500">Country</p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {item.countryName || "N/A"}
                            </p>
                          </div>

                          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2">
                            <p className="text-gray-500">Code</p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {item.currencyCode || "N/A"}
                            </p>
                          </div>
                        </>
                      )}

                      {/* STATUS */}
                      {activeTab !== "subscription" &&
                        activeTab !== "emailTemplates" &&
                        activeTab !== "paymentTerms" && (
                          <div className="col-span-2 mt-2">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                item?.status === "Pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : item?.isActive
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                              }`}
                            >
                              {item?.status === "Pending"
                                ? "Pending"
                                : item?.isActive
                                  ? "Active"
                                  : "Inactive"}
                            </span>
                          </div>
                        )}
                    </div>
                  </div>
                ))}

                {/* MOBILE PAGINATION */}
                {activeTab !== "materials" && activeTab !== "emailTemplates" && (
                  <div className="flex items-center justify-between mt-5">
                    <button
                      onClick={() =>
                        setPageNumber((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={pageNumber === 1}
                      className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40"
                    >
                      Prev
                    </button>

                    <p className="text-sm text-gray-600">
                      Page {pageNumber} / {totalPages}
                    </p>

                    <button
                      onClick={() =>
                        setPageNumber((prev) =>
                          prev < totalPages ? prev + 1 : prev,
                        )
                      }
                      disabled={pageNumber >= totalPages}
                      className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>

              {/* ===================================================== */}
              {/* ✅ DESKTOP TABLE UI (Same as yours) */}
              {/* ===================================================== */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y">
                  <thead className="bg-gray-50">
                    <tr>
                      {activeTab !== "currency" &&
                        activeTab !== "emailTemplates" && (
                          <>
                            <th
                              className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort(sortColumn || "name")}
                            >
                              Name{" "}
                              {sortColumn === "name" &&
                                (sortOrder === "asc" ? "▲" : "▼")}
                            </th>

                            <th
                              className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider cursor-pointer"
                              onClick={() => handleSort("description")}
                            >
                              Description{" "}
                              {sortColumn === "description" &&
                                (sortOrder === "asc" ? "▲" : "▼")}
                            </th>
                          </>
                        )}

                      {activeTab === "categories" && (
                        <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                          Color
                        </th>
                      )}

                      {activeTab === "paymentTerms" && (
                        <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                          Code
                        </th>
                      )}

                      {activeTab === "skills" && (
                        <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                          Category
                        </th>
                      )}

                      {activeTab === "materials" && (
                        <>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            UOM
                          </th>
                        </>
                      )}

                      {activeTab === "currency" && (
                        <>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Flag
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Country Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Currency Code
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Currency Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Symbol
                          </th>
                        </>
                      )}

                      {activeTab === "subscription" && (
                        <>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Job Limit
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Staff Limit
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Team Limit
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Vendor Limit
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Commission %
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Client Limit
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Asset Limit
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Price
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Duration
                          </th>
                        </>
                      )}

                      {activeTab === "emailTemplates" && (
                        <>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Email Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Subject
                          </th>
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">
                            Category
                          </th>
                        </>
                      )}

                      {activeTab !== "subscription" &&
                        activeTab !== "emailTemplates" &&
                        activeTab !== "paymentTerms" && (
                          <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                        )}

                      <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedData?.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        {activeTab !== "currency" &&
                          activeTab !== "emailTemplates" && (
                            <>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {item.name || item?.termName}
                                </div>
                              </td>

                              <td className="px-6 py-4">
                                <div
                                  className="text-sm text-gray-900"
                                  title={item?.description}
                                >
                                  {item?.description?.length > 20
                                    ? item.description?.substring(0, 20) + "..."
                                    : item.description}
                                </div>
                              </td>
                            </>
                          )}

                        {activeTab === "categories" && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div
                                className="w-4 h-4 rounded mr-2"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="text-sm text-gray-900">
                                {item.color}
                              </span>
                            </div>
                          </td>
                        )}

                        {activeTab === "paymentTerms" && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900">
                              {item.termCode}
                            </span>
                          </td>
                        )}

                        {activeTab === "skills" && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs dark:text-white bg-gray-100 text-gray-800">
                              {item.categoryName}
                            </span>
                          </td>
                        )}

                        {activeTab === "materials" && (
                          <>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-50">
                                {item.categoryName}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-50">
                                {
                                  uoms?.find((e) => e.id === item?.unitOfMeasure)
                                    ?.name
                                }
                              </span>
                            </td>
                          </>
                        )}

                        {activeTab === "currency" && (
                          <>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {item.flagUrl ? (
                                <img
                                  src={`${BASE_URL}/${item.flagUrl}`}
                                  alt="flag"
                                  className="w-7 h-7 rounded-md object-cover border"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "/no-flag.png";
                                  }}
                                />
                              ) : (
                                <span className="text-gray-400 text-sm">
                                  No Flag
                                </span>
                              )}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              {item?.countryName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {item?.currencyCode}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {item?.currencyName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {item?.symbol}
                            </td>
                          </>
                        )}

                        {activeTab !== "subscription" &&
                          activeTab !== "emailTemplates" &&
                          activeTab !== "paymentTerms" && (
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs ${
                                  item?.status === "Pending"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : item?.isActive
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {item?.status === "Pending"
                                  ? "Pending"
                                  : item?.isActive
                                    ? "Active"
                                    : "Inactive"}
                              </span>
                            </td>
                          )}

                        {activeTab === "emailTemplates" && (
                          <>
                            <td className="px-6 py-4">{item.emailTypeName}</td>
                            <td className="px-6 py-4">{item.subject}</td>
                            <td className="px-6 py-4">
                              {item.emailCategoryName || "N/A"}
                            </td>
                          </>
                        )}

                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center space-x-2">
                            {activeTab === "emailTemplates" && (
                              <button
                                onClick={() => handlePreview(item)}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            )}

                            {activeTab === "materials" &&
                              materialSubTab === "pending" && (
                                <>
                                  <button
                                    onClick={() =>
                                      handleApproveMaterial(item.id)
                                    }
                                    className="text-green-600 hover:text-green-800"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={() =>
                                      handleRejectMaterial(item.id)
                                    }
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                </>
                              )}

                            {materialSubTab !== "pending" && (
                              <>
                                <button
                                  onClick={() => handleEdit(item)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() => handleDelete(item.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* DESKTOP PAGINATION */}
                {activeTab !== "materials" && activeTab !== "emailTemplates" && (
                  <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
                    <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                      <p className="text-sm text-gray-700">
                        Showing{" "}
                        <span className="font-medium">
                          {(pageNumber - 1) * pageSize + 1}
                        </span>{" "}
                        to{" "}
                        <span className="font-medium">
                          {Math.min(pageNumber * pageSize, totalCount)}
                        </span>{" "}
                        of <span className="font-medium">{totalCount}</span>{" "}
                        results
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() =>
                          setPageNumber((prev) => Math.max(prev - 1, 1))
                        }
                        disabled={pageNumber === 1}
                        className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Prev
                      </button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .slice(Math.max(0, pageNumber - 3), pageNumber + 2)
                        .map((num) => (
                          <button
                            key={num}
                            onClick={() => setPageNumber(num)}
                            className={`px-3 py-1 rounded-md text-sm font-medium ${
                              pageNumber === num
                                ? "bg-blue-600 text-white"
                                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            {num}
                          </button>
                        ))}

                      <button
                        onClick={() =>
                          setPageNumber((prev) =>
                            prev < totalPages ? prev + 1 : prev,
                          )
                        }
                        disabled={pageNumber >= totalPages}
                        className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>

                    <div>
                      <select
                        value={pageSize}
                        onChange={(e) => {
                          setPageNumber(1);
                          setPageSize(Number(e.target.value));
                        }}
                        className="ml-3 px-3 py-2 border rounded-md text-sm dark:text-white dark:bg-gray-700"
                      >
                        <option value={5}>5 / page</option>
                        <option value={10}>10 / page</option>
                        <option value={20}>20 / page</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};


  const activeTabName = tabs?.find((t) => t.id === activeTab)?.name || "";
  useEffect(() => {
    if (activeTab === "emailTemplates") {
      setSortColumn("emailType");
      setSortOrder("asc");
    } else if (activeTab === "currency") {
      setSortColumn("countryName");
      setSortOrder("asc");
    } else {
      setSortColumn("name");
      setSortOrder("asc");
    }
  }, [activeTab]);
return (
  <div className="w-full px-3 sm:px-6 py-4">
    {/* ===================== */}
    {/* HEADER (APK STYLE) */}
    {/* ===================== */}
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Master Data
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-300">
          Configure categories, materials, locations & more
        </p>
      </div>

      {/* Desktop Add Button */}
      <button
        onClick={handleAdd}
        className="hidden sm:flex bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl items-center shadow-sm"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add New
      </button>
    </div>

    {/* Floating Add Button (Mobile FAB) */}
    <button
      onClick={handleAdd}
      className="sm:hidden fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-40 w-13 h-13 p-3.5 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center active:scale-95"
    >
      <Plus className="w-6 h-6" />
    </button>

    {/* ===================== */}
    {/* TABS (APK PILL STYLE) */}
    {/* ===================== */}
  <div className="mt-5">
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
    {tabs.map((tab) => {
      const Icon = tab.icon;
      const isActive = activeTab === tab.id;

      return (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm font-medium border transition
          ${
            isActive
              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
              : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-800"
          }`}
        >
          <Icon className="w-4 h-4" />
          <span className="truncate">{tab.name}</span>
        </button>
      );
    })}
  </div>
</div>


    {/* ===================== */}
    {/* CONTENT */}
    {/* ===================== */}
    <div className="mt-4">
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-3 sm:p-6 shadow-sm">
        {renderTable()}
      </div>
    </div>

    {/* ===================== */}
    {/* ADD / EDIT MODAL (Bottom Sheet for APK) */}
    {/* ===================== */}
    {showModal && (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
        {/* Sheet */}
        <div
          className="
            w-full sm:w-[520px]
            bg-white dark:bg-gray-950
            rounded-t-3xl sm:rounded-2xl
            shadow-2xl
            p-5
            max-h-[90vh]
            overflow-y-auto
          "
        >
          {/* Top Handle (Mobile) */}
          <div className="sm:hidden flex justify-center mb-3">
            <div className="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-700" />
          </div>

          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {modalType === "add" ? "Add New" : "Edit"}{" "}
                {tabs.find((t) => t.id === activeTab)?.name.slice(0, -1)}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Fill details carefully before saving.
              </p>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-center text-gray-500 hover:text-gray-800 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {renderForm()}

            {/* Sticky Bottom Buttons (APK style) */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-950 pt-4 pb-2">
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setShowModal(false)}
                  className="w-1/2 px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-800 text-sm font-medium text-gray-700 dark:text-gray-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-1/2 px-4 py-3 rounded-2xl text-sm font-medium flex items-center justify-center gap-2
                  ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed text-white"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {loading ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {modalType === "add" ? "Add" : "Update"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    )}

    {/* ===================== */}
    {/* EMAIL PREVIEW MODAL (APK STYLE) */}
    {/* ===================== */}
    {showModalPre && (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
        <div className="w-full sm:max-w-3xl bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Email Preview
              </h3>
              <p className="text-xs text-gray-500">
                Preview how email will appear to the recipient.
              </p>
            </div>

            <button
              onClick={() => setShowModalPre(false)}
              className="w-10 h-10 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="p-4">
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-4 mb-4">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                {previewHtml?.subject || ""}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm p-4">
              <div
                className="prose max-w-full text-gray-800 dark:text-gray-200"
                dangerouslySetInnerHTML={{ __html: previewHtml?.bodyHtml }}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex justify-end">
            <button
              onClick={() => setShowModalPre(false)}
              className="px-5 py-3 rounded-2xl bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ===================== */}
    {/* DELETE CONFIRM MODAL (APK STYLE) */}
    {/* ===================== */}
    {openModal && (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
        <div className="w-full sm:max-w-md bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-2xl">
              <Trash2 className="text-red-600 w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Delete {tabs.find((t) => t.id === activeTab)?.name.slice(0, -1)}
            </h2>
          </div>

          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Are you sure you want to delete this item? This action cannot be
            undone.
          </p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setOpenModal(false)}
              className="w-1/2 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100 text-sm"
            >
              Cancel
            </button>

            <button
              onClick={confirmDelete}
              disabled={loading}
              className="w-1/2 px-4 py-3 rounded-2xl bg-red-600 text-white text-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ===================== */}
    {/* APPROVE / REJECT CONFIRM MODAL (APK STYLE) */}
    {/* ===================== */}
    {confirmModal.open && (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center">
        <div className="w-full sm:w-[420px] bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-2xl shadow-2xl p-5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {confirmModal.type === "approve"
              ? "Approve Material"
              : "Reject Material"}
          </h2>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Are you sure you want to{" "}
            <span className="font-semibold">
              {confirmModal.type === "approve" ? "approve" : "reject"}
            </span>{" "}
            this material?
          </p>

          <div className="flex gap-3 mt-6">
            <button
              disabled={actionLoading}
              onClick={() =>
                setConfirmModal({ open: false, type: null, materialId: null })
              }
              className="w-1/2 px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-800 text-sm"
            >
              Cancel
            </button>

            <button
              onClick={handleConfirmAction}
              disabled={actionLoading}
              className={`w-1/2 px-4 py-3 rounded-2xl text-sm text-white flex items-center justify-center gap-2
              ${
                confirmModal.type === "approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {actionLoading && (
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              )}
              {actionLoading
                ? "Processing..."
                : confirmModal.type === "approve"
                  ? "Approve"
                  : "Reject"}
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);

};

export default MasterData;
