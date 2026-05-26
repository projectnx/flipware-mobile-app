import React, { useEffect, useState } from "react";
import {
  Search,
  Eye,
  Trash2,
  Plus,
  MonitorSmartphone,
  ClipboardCheck,
  Wrench,
  Trash,
  TrendingDown,
  Layers,
  Edit,
  LucideMapPinned,
  MapPin,
  Upload,
  FileSpreadsheet,
  QrCode,
  X,
  Download,
  Printer,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { useAuth } from "../../contexts/AuthContext";
import LocationPickerModal from "../Model/MaplocationModel";
import ViewLocationModal from "../Model/MapViewLocationModel";
import TableSkeleton from "../../services/TableSkeleton";

const AssetTracking = () => {
  const { user, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("assets");
  const [openModal, setOpenModal] = useState(false);
  const [newEntry, setNewEntry] = useState<any>({});
  const [isViewMode, setIsViewMode] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [reFresh, setRefresh] = useState(false);
  const [categories, setCategory] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [department, setDepartment] = useState<any[]>([]);
  const [reason, setReasons] = useState<any[]>([]);
  const [assestCondition, setAssestCondition] = useState<any[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [assetStatus, setAssetStatus] = useState<any[]>([]);
  const [assetsData, setAssetData] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [printModel, setPrintModel] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState({})
  const [deleteTarget, setDeleteTarget] = useState<{ id: number | null; tab: string }>({
    id: null,
    tab: "",
  });

  const tabs = [
    { id: "assets", name: "Assets", icon: MonitorSmartphone },
    { id: "assignments", name: "Assignment", icon: ClipboardCheck },
    { id: "maintenance", name: "Maintenance", icon: Wrench },
    { id: "depreciation", name: "Depreciation", icon: TrendingDown },
    { id: "disposal", name: "Disposal", icon: Trash },
  ];

  const Showtabs = user?.vendorId ? tabs.filter((t) => t.id === "assets") : tabs;

  // Data bucket for all tabs (list arrays)
  const [data, setData] = useState({
    assets: [],
    assignments: [],
    maintenance: [],
    disposal: [],
    depreciation: [],
  });

  const [totalCount, setTotalCount] = useState({
    assets: 0,
    assignments: 0,
    maintenance: 0,
    disposal: 0,
    depreciation: 0,
  });

  // Loading flags per tab
  const [loading, setLoading] = useState({
    assets: false,
    assignments: false,
    maintenance: false,
    disposal: false,
    depreciation: false,
  });

  // ================================
  // Dynamic filters per tab (Search, PageNumber, PageSize, SortColumn, SortOrder)
  // ================================
  const [filters, setFilters] = useState({
    assets: { Search: "", PageNumber: 1, PageSize: 10, SortColumn: "id", SortOrder: "desc", category: "", status: "", condition: "", assignTo: "" },
    assignments: { Search: "", PageNumber: 1, PageSize: 10, SortColumn: "id", SortOrder: "desc", assignTo: "" },
    maintenance: { Search: "", PageNumber: 1, PageSize: 10, SortColumn: "id", SortOrder: "desc" },
    disposal: { Search: "", PageNumber: 1, PageSize: 10, SortColumn: "id", SortOrder: "desc" },
    depreciation: { Search: "", PageNumber: 1, PageSize: 10, SortColumn: "id", SortOrder: "desc" },
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingUpload, setLoadingUpload] = useState(false)
  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {

    setLoadingUpload(true)
    try {
      const formData = new FormData();
      formData.append("File", selectedFile); // 👈 actual file binary
      formData.append("UserId", user?.id); // 👈 optional user ID if available

      // ✅ Call your API
      const response = await apiService.ImportAssetsDoc(formData);

      if (response.statusCode === 200) {
        showSuccess("File uploaded successfully!");
        setSelectedFile(null);
        setIsModalOpen(false);
        getAssestsList()
      } else {
        showError("Upload failed. Please try again.");
      }

      console.log("Uploaded file:", selectedFile);
    } catch (error) {
      console.error("Upload error:", error);
      alert("An error occurred while uploading the file.");
    } finally {
      setLoadingUpload(true)

    }
  };

  const handleDownloadSample = async () => {
    try {
      const blob = await apiService.ExportAssetsDoc();

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      // Set file name (you can make it dynamic from headers if needed)
      link.download = "Asset_export.xlsx";
      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }

  };

  React.useEffect(() => {
    if (selectedLocation?.length === 2) {
      setNewEntry((prev) => ({
        ...prev,
        latitude: selectedLocation[0],
        longitude: selectedLocation[1],
      }));
    }
  }, [selectedLocation]);

  // Supporting dropdown options getter (unchanged)
  const getDropdownOptions = (key) => {
    switch (key) {
      case "category":
        return categories || [];
      case "status":
        return assetStatus || [];
      case "condition":
        return assestCondition || [];
      case "assignTo":
        return users || [];
      case "year":
        return ["2025", "2024", "2023"];
      default:
        return [];
    }
  };

  // Form fields (unchanged, but uses assetsData etc.)
  const formFields = {
    assets: [
      { name: "supplierItemCode", label: "Item Code", type: "text" },
      { name: "supplierCode", label: "Supplier Code", type: "text" },
      { name: "assetName", label: "Asset Name", type: "text" },
      { name: "assetImage", label: "Asset Image", type: "file" },
      { name: "assetCode", label: "Serial Number", type: "text" },
      { name: "category", label: "Category", type: "select", options: categories },
      { name: "condition", label: "Condition", type: "select", options: assestCondition },
      { name: "purchaseDate", label: "Purchase Date", type: "date" },

      { name: "purchaseCost", label: "Purchase Cost", type: "number" },
      { name: "latitude", label: "Latitude", type: "text" },
      { name: "longitude", label: "Longitude", type: "text" },

      { name: "location", label: "Location", type: "text" },
    ],

    assignments: [
      { name: "assetId", label: "Asset", type: "select", options: assetsData },
      { name: "assignedTo", label: "Assign To", type: "select", options: users },
      { name: "department", label: "Department", type: "select", options: department },
      { name: "assignedDate", label: "Assign Date", type: "date" },
      { name: "returnDate", label: "Return Date", type: "date" },



    ],

    maintenance: [
      { name: "assetId", label: "Asset", type: "select", options: assetsData },
      { name: "maintenanceDate", label: "Maintain Date", type: "date" },
      { name: "description", label: "Description", type: "text" },
      { name: "cost", label: "Cost", type: "number" },
    ],

    disposal: [
      { name: "assetId", label: "Asset", type: "select", options: assetsData },
      { name: "disposalDate", label: "Dispose Date", type: "date" },
      { name: "reason", label: "Reason", type: "select", options: reason },
      { name: "remarks", label: "Remarks", type: "text" },
      { name: "saleAmount", label: "Sale Amount", type: "number" },
    ],

    depreciation: [
      { name: "assetId", label: "Asset", type: "select", options: assetsData },
      { name: "depreciationDate", label: "Depreciate Date", type: "date" },
      { name: "depreciationAmount", label: "Depreciation Amount", type: "number" },
      { name: "currentValue", label: "Current Value", type: "number" },
    ],
  };

  // =================================
  // Fetching functions (now accept filterData and send Search, PageNumber, PageSize, SortColumn, SortOrder)
  // =================================

  const getAssests = async () => {
    // This fetch is for dropdown 'assetsData' (all assets), keep unchanged but safe-guarded
    try {
      const res = await apiService.getAssests();
      if (Array.isArray(res?.data)) setAssetData(res.data);
      else setAssetData([]);
    } catch (err) {
      console.error("Error fetching assets (dropdown)", err);
      setAssetData([]);
    }
  };

  const getAssestsList = async (filterData = filters.assets) => {
    setLoading((p) => ({ ...p, assets: true }));
    try {
      const res = await apiService.getAssestsList({
        Search: filterData.Search || "",
        PageNumber: filterData.PageNumber || 1,
        PageSize: filterData.PageSize || 10,
        SortColumn: filterData.SortColumn || "",
        SortOrder: filterData.SortOrder || "asc",
        Category: filterData.category || "",
        Status: filterData.status || "",
        Condition: filterData.condition || "",
        // include other filter params if required by backend
      });

      // expecting res.data.items as earlier
      if (Array.isArray(res?.data?.items)) {
        setData((p) => ({ ...p, assets: res.data.items }));
        setTotalCount((p) => ({ ...p, assets: res.data.totalCount }))
      } else if (Array.isArray(res?.data)) {
        // fallback if API returns array directly
        setData((p) => ({ ...p, assets: res.data }));
        setTotalCount((p) => ({ ...p, assets: res.data.totalCount }))
      } else {
        setData((p) => ({ ...p, assets: [] }));
        setTotalCount((p) => ({ ...p, assets: 0 }))

      }
    } catch (err) {
      console.error("Error fetching assets list", err);
      setData((p) => ({ ...p, assets: [] }));
    } finally {
      setLoading((p) => ({ ...p, assets: false }));
    }
  };

  const getAssetAssignmentList = async (filterData = filters.assignments) => {
    setLoading((p) => ({ ...p, assignments: true }));
    try {
      const res = await apiService.getAssetAssignment({
        Search: filterData.Search || "",
        PageNumber: filterData.PageNumber || 1,
        PageSize: filterData.PageSize || 10,
        SortColumn: filterData.SortColumn || "",
        SortOrder: filterData.SortOrder || "asc",
      });

      if (Array.isArray(res?.data?.items)) {
        setData((p) => ({ ...p, assignments: res.data.items }));
        setTotalCount((p) => ({ ...p, assignments: res.data.totalCount }))
      } else if (Array.isArray(res?.data)) {
        setData((p) => ({ ...p, assignments: res.data }));
        setTotalCount((p) => ({ ...p, assignments: res.data.totalCount }))
      } else {
        setData((p) => ({ ...p, assignments: [] }));
        setTotalCount((p) => ({ ...p, assignments: 0 }))
      }
    } catch (err) {
      console.error("Error fetching assignments list", err);
      setData((p) => ({ ...p, assignments: [] }));
    } finally {
      setLoading((p) => ({ ...p, assignments: false }));
    }
  };

  const getAssetMaintenanceList = async (filterData = filters.maintenance) => {
    setLoading((p) => ({ ...p, maintenance: true }));
    try {
      const res = await apiService.getAssetMaintenance({
        Search: filterData.Search || "",
        PageNumber: filterData.PageNumber || 1,
        PageSize: filterData.PageSize || 10,
        SortColumn: filterData.SortColumn || "",
        SortOrder: filterData.SortOrder || "asc",
      });

      if (Array.isArray(res?.data?.items)) {
        setData((p) => ({ ...p, maintenance: res.data.items }));
        setTotalCount((p) => ({ ...p, maintenance: res.data.totalCount }))

      } else if (Array.isArray(res?.data)) {
        setData((p) => ({ ...p, maintenance: res.data }));
        setTotalCount((p) => ({ ...p, maintenance: res.data.totalCount }))

      } else {
        setData((p) => ({ ...p, maintenance: [] }));
      }
    } catch (err) {
      console.error("Error fetching maintenance list", err);
      setData((p) => ({ ...p, maintenance: [] }));
    } finally {
      setLoading((p) => ({ ...p, maintenance: false }));
    }
  };

  const getAssetDisposalList = async (filterData = filters.disposal) => {
    setLoading((p) => ({ ...p, disposal: true }));
    try {
      const res = await apiService.getAssetDisposal({
        Search: filterData.Search || "",
        PageNumber: filterData.PageNumber || 1,
        PageSize: filterData.PageSize || 10,
        SortColumn: filterData.SortColumn || "",
        SortOrder: filterData.SortOrder || "asc",
      });

      if (Array.isArray(res?.data?.items)) {
        setData((p) => ({ ...p, disposal: res.data.items }));
        setTotalCount((p) => ({ ...p, disposal: res.data.totalCount }))

      } else if (Array.isArray(res?.data)) {
        setData((p) => ({ ...p, disposal: res.data }));
        setTotalCount((p) => ({ ...p, disposal: res.data.totalCount }))

      } else {
        setData((p) => ({ ...p, disposal: [] }));
        setTotalCount((p) => ({ ...p, disposal: 0 }))

      }
    } catch (err) {
      console.error("Error fetching disposal list", err);
      setData((p) => ({ ...p, disposal: [] }));
    } finally {
      setLoading((p) => ({ ...p, disposal: false }));
    }
  };

  const getAssetDepreciationList = async (filterData = filters.depreciation) => {
    setLoading((p) => ({ ...p, depreciation: true }));
    try {
      const res = await apiService.getAssetDepreciation({
        Search: filterData.Search || "",
        PageNumber: filterData.PageNumber || 1,
        PageSize: filterData.PageSize || 10,
        SortColumn: filterData.SortColumn || "",
        SortOrder: filterData.SortOrder || "asc",
      });

      if (Array.isArray(res?.data?.items)) {
        setData((p) => ({ ...p, depreciation: res.data.items }));
        setTotalCount((p) => ({ ...p, depreciation: res.data.totalCount }))
      } else if (Array.isArray(res?.data)) {
        setData((p) => ({ ...p, depreciation: res.data }));
        setTotalCount((p) => ({ ...p, depreciation: res.data.totalCount }))
      } else {
        setData((p) => ({ ...p, depreciation: [] }));
        setTotalCount((p) => ({ ...p, depreciation: 0 }))
      }
    } catch (err) {
      console.error("Error fetching depreciation list", err);
      setData((p) => ({ ...p, depreciation: [] }));
    } finally {
      setLoading((p) => ({ ...p, depreciation: false }));
    }
  };

  // Supporting data fetchers (categories, users, departments, reasons, condition, status)
  const GetCategroiesList = async () => {
    try {
      const res = await apiService.getAssesCategories();
      setCategory(res || []);
    } catch (err) {
      console.error("Error fetching categories", err);
      setCategory([]);
    }
  };

  const GetDepartmentList = async () => {
    try {
      const res = await apiService.getAssestDepartment();
      setDepartment(res || []);
    } catch (err) {
      console.error("Error fetching departments", err);
      setDepartment([]);
    }
  };

  const GetUserList = async () => {
    try {
      const res = await apiService.getsUserBytypes(2);
      setUsers(res || []);
    } catch (err) {
      console.error("Error fetching users", err);
      setUsers([]);
    }
  };

  const GeReasonList = async () => {
    try {
      const res = await apiService.getReasons();
      setReasons(res || []);
    } catch (err) {
      console.error("Error fetching reasons", err);
      setReasons([]);
    }
  };

  const GetAccestConsitonList = async () => {
    try {
      const res = await apiService.getAssetsCondition();
      setAssestCondition(res || []);
    } catch (err) {
      console.error("Error fetching asset condition", err);
      setAssestCondition([]);
    }
  };

  const GetAssetStatusList = async () => {
    try {
      const res = await apiService.getAssetStatus();
      setAssetStatus(res || []);
    } catch (err) {
      console.error("Error fetching asset status", err);
      setAssetStatus([]);
    }
  };

  // Single dispatcher to fetch the active tab's data using its filter object
  const fetchActiveTabData = async () => {
    switch (activeTab) {
      case "assets":
        await getAssestsList(filters.assets);
        break;
      case "assignments":
        await getAssetAssignmentList(filters.assignments);
        break;
      case "maintenance":
        await getAssetMaintenanceList(filters.maintenance);
        break;
      case "disposal":
        await getAssetDisposalList(filters.disposal);
        break;
      case "depreciation":
        await getAssetDepreciationList(filters.depreciation);
        break;
      default:
        break;
    }
  };

  // Apply filters explicitly (keeps previous behavior)
  const applyFilters = () => {
    fetchActiveTabData();
  };

  // Reset filters for a tab to defaults
  const resetFilters = (section) => {
    setFilters((prev) => {
      const resetSection = Object.fromEntries(
        Object.keys(prev[section]).map((k) => [k, ""])
      );

      return {
        ...prev,
        [section]: resetSection,
      };
    });
  }

  // Handler: change a single filter key for the active tab (or passed section)
  const handleFilterChange = (section, key, value) => {
    setFilters((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
        PageNumber: key === "Search" ? 1 : prev[section].PageNumber, // reset page on search
      },
    }));
  };

  // Sorting handler (toggles order if same column clicked)
  const handleSort = (section, column) => {
    setFilters((prev) => {
      const current = prev[section] || {};
      const newOrder = current.SortColumn === column && current.SortOrder === "asc" ? "desc" : "asc";
      return {
        ...prev,
        [section]: {
          ...current,
          SortColumn: column,
          SortOrder: newOrder,
          PageNumber: 1,
        },
      };
    });
  };

  // Pagination handlers
  const handlePageChange = (section, newPage) => {
    setFilters((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        PageNumber: newPage < 1 ? 1 : newPage,
      },
    }));
  };

  useEffect(() => {
    // initial supporting lists and dropdowns + dropdown assets
    (async () => {
      await Promise.all([
        GetUserList(),
        GetDepartmentList(),
        GeReasonList(),
        GetCategroiesList(),
        GetAccestConsitonList(),
        GetAssetStatusList(),
        getAssests(),
      ]);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch active tab whenever activeTab or its filters change
  useEffect(() => {
    fetchActiveTabData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filters.assets, filters.assignments, filters.maintenance, filters.disposal, filters.depreciation, reFresh]);

  // ================================
  // Handlers (Add/Edit/Delete/View) - mostly unchanged but integrated with refresh
  // ================================
  const handleAdd = async () => {
    if (!newEntry || Object.keys(newEntry).length === 0) {
      showError("Please fill all fields before saving.");
      return;
    }

    setIsSaving(true);
    try {
      let response;
      const isUpdate = !!newEntry.id;
      let payload: any;

      if (activeTab === "assets") {
        payload = new FormData();
        Object.entries(newEntry).forEach(([k, v]) =>
          payload.append(k, v instanceof File ? v : v ?? "")
        );
      } else {
        payload = { ...newEntry };
      }

      switch (activeTab) {
        case "assets":
          response = isUpdate ? await apiService.updateAssets(payload, newEntry.id) : await apiService.createAssets(payload);
          break;
        case "assignments":
          response = isUpdate ? await apiService.updateAssetassignment(payload, newEntry.id) : await apiService.createAssetassignment(payload);
          break;
        case "maintenance":
          response = isUpdate ? await apiService.updateAssetMaintenance(payload, newEntry.id) : await apiService.createAssetMaintenance(payload);
          break;
        case "disposal":
          response = isUpdate ? await apiService.updateAssetDisposal(payload, newEntry.id) : await apiService.createAssetDisposal(payload);
          break;
        case "depreciation":
          response = isUpdate ? await apiService.updateAssetDepreciation(payload, newEntry.id) : await apiService.createAssetDepreciation(payload);
          break;
        default:
          break;
      }

      if (response?.data || response) {
        setRefresh((p) => !p);
      }

      setNewEntry({});
      setOpenModal(false);
      showSuccess(`Record ${isUpdate ? "updated" : "added"} successfully!`);
    } catch (err) {
      console.error("Error saving:", err);
      showError("Failed to save record.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = (id: number) => {
    setDeleteTarget({ id, tab: activeTab });
    setConfirmDelete(true);
  };

  const handleEdit = async (item: any) => {
    setIsViewMode(false);
    setOpenModal(true);
    setNewEntry({});

    try {
      if (activeTab === "assets") {
        setIsEditLoading(true);
        const response = await apiService.getAssestById(item.id);
        if (response?.data) setNewEntry(response.data);
      } else {
        setNewEntry(item);
      }
    } catch (error) {
      showError("Failed to fetch details.");
    } finally {
      setIsEditLoading(false);
    }
  };

  const handleView = (item: any) => {
    setIsViewMode(true);
    setNewEntry(item);
    setOpenModal(true);
  };

  const confirmDeleteAction = async () => {
    const { id, tab } = deleteTarget;
    if (!id || !tab) return;

    setDeleteLoading(true);
    try {
      let response;

      switch (tab) {
        case "assets":
          response = await apiService.deleteAssets(id);
          break;
        case "assignments":
          response = await apiService.deleteAssetassignment(id);
          break;
        case "maintenance":
          response = await apiService.deleteAssetMaintenance(id);
          break;
        case "disposal":
          response = await apiService.deleteAssetDisposal(id);
          break;
        case "depreciation":
          response = await apiService.deleteAssetDepreciation(id);
          break;
        default:
          break;
      }

      // Successful deletion logic
      if (response?.statusCode === 200 || response?.data) {
        setData((prev) => ({
          ...prev,
          [tab]: prev[tab].filter((item) => item.id !== id),
        }));
        setConfirmDelete(false);
        showSuccess(`${tab.charAt(0).toUpperCase() + tab.slice(1, -1)} deleted successfully!`);
      } else {
        showError("Failed to delete record. Please try again.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      showError("An error occurred while deleting the record.");
    } finally {
      setDeleteTarget({ id: null, tab: "" });
      setDeleteLoading(false);
    }
  };

  useEffect(() => {
    const { latitude, longitude } = newEntry;

    if (latitude && longitude) {
      fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
      )
        .then((res) => res.json())
        .then((data) => {
          setNewEntry((prev) => ({
            ...prev,
            location: data.display_name || "Address not found",
          }));
          // setErrors((prev) => ({ ...prev, JobLocation: "" }));
        })
        .catch(() => console.log("Unable to fetch address"));
    }
  }, [newEntry.latitude, newEntry.longitude]);

  // =================================
  // Table rendering + sort indicator + pagination UI
  // =================================
  const renderTable = () => {
    const currentData = data[activeTab];
    const total = totalCount[activeTab] || 0;

    const isLoading = loading[activeTab];
    const currentFilters = filters[activeTab] || { SortColumn: "", SortOrder: "asc", PageNumber: 1, PageSize: 10 };

    if (isLoading)
      return (
         
            <TableSkeleton  />
          
      );

    if (!currentData || currentData.length === 0)
      return (
        <div className="text-center py-8 text-gray-500 flex flex-col items-center">
          <Layers className="w-6 h-6 mb-2" /> No records found
        </div>
      );

    const headers = Object.keys(currentData[0]).filter(
      (k) => !["id", "qrCodeBase64", "assetImage", "department", "assetId", "serialNumber", "longitude", "latitude"].includes(k)
    );

    // Table header click handler to set sort
    const onHeaderClick = (head) => {
      // convert header label to likely API column name
      // If your backend column names differ, map here accordingly.
      // We'll use camelCase conversion from header
      const camel = head.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
        index === 0 ? word.toLowerCase() : word.toUpperCase()
      ).replace(/\s+/g, "");
      handleSort(activeTab, camel);
    };

    const sortColumn = currentFilters.SortColumn;
    const sortOrder = currentFilters.SortOrder;

   return (
  <div className="w-full">
    {/* ===================== DESKTOP TABLE (md+) ===================== */}
    <div className="hidden md:block">
      <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {/* Image column */}
              {activeTab === "assets" && (
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                  Image
                </th>
              )}

              {headers.map((col) => {
                const head = col.replace(/([A-Z])/g, " $1").trim();

                return (
                  <th
                    key={col}
                    onClick={() => onHeaderClick(head)}
                    className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase cursor-pointer select-none"
                  >
                    <div className="flex items-center">
                      {head}
                      {sortColumn === head.replace(/\s+/g, "") && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}

              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 bg-white dark:bg-gray-900">
            {currentData.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                {/* Image */}
                {activeTab === "assets" && (
                  <td className="px-4 py-3 text-center">
                    <img
                      src={
                        item.assetImage
                          ? item.assetImage.startsWith("http")
                            ? item.assetImage
                            : `${BASE_URL}/${item.assetImage}`
                          : "https://previews.123rf.com/images/muslumstock/muslumstock1811/muslumstock181109632/112693281-product-icon-black-filled-vector-illustration-product-symbol-on-white-background-can-be-used-in.jpg"
                      }
                      alt="Asset"
                      className="w-12 h-12 object-cover rounded-xl border mx-auto"
                    />
                  </td>
                )}

                {/* Columns */}
                {headers.map((col, index) => {
                  const value = item[col];
                  const lowerCol = col.toLowerCase();

                  const isDate =
                    value &&
                    (lowerCol.includes("date") || lowerCol.includes("time")) &&
                    !isNaN(new Date(value).getTime());

                  const isCurrency = lowerCol === "purchasecost";
                  const isCurrencyConvert = lowerCol.includes("converted");

                  let formattedValue;
                  if (isDate) {
                    formattedValue = new Date(value).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    });
                  } else if (isCurrency && !isNaN(value)) {
                    formattedValue = `${user?.currencySymbol} ${parseFloat(value).toFixed(2)}`;
                  } else if (isCurrencyConvert && !isNaN(value)) {
                    formattedValue = `${user?.MainCurrencySymbol} ${parseFloat(value).toFixed(2)}`;
                  } else {
                    formattedValue = value || "-";
                  }

                  const widthClass =
                    lowerCol.includes("description") ||
                    lowerCol.includes("remark") ||
                    lowerCol.includes("name")
                      ? "max-w-[220px]"
                      : "max-w-[140px]";

                  // LOCATION column
                  if (lowerCol.includes("location")) {
                    const hasStringLocation =
                      typeof value === "string" && value.trim().length > 0;

                    const hasValidCoords =
                      item.latitude &&
                      item.longitude &&
                      !isNaN(Number(item.latitude)) &&
                      !isNaN(Number(item.longitude));

                    const showIcon = hasStringLocation && hasValidCoords;

                    return (
                      <td
                        key={index}
                        className={`px-4 py-3 text-sm text-gray-700 dark:text-gray-200 text-left ${widthClass}`}
                        title={String(formattedValue)}
                      >
                        <div className="flex items-center gap-2 min-h-[28px]">
                          {showIcon && (
                            <div className="flex items-center justify-center w-5 h-5 flex-shrink-0">
                              <MapPin
                                onClick={() => {
                                  setIsViewOpen(true);
                                  setSelectedLocation({
                                    latitude: Number(item.latitude) || null,
                                    longitude: Number(item.longitude) || null,
                                    address: value || "",
                                    serviceRadius: Number(item.serviceRange || 0),
                                  });
                                }}
                                className="w-4 h-4 text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                              />
                            </div>
                          )}

                          <span className="truncate text-gray-900 dark:text-gray-200 leading-none max-w-[220px]">
                            {formattedValue || "N/A"}
                          </span>
                        </div>
                      </td>
                    );
                  }

                  return (
                    <td
                      key={index}
                      className={`px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-200 text-left ${widthClass}`}
                      title={String(formattedValue)}
                    >
                      <span className="block truncate">{formattedValue}</span>
                    </td>
                  );
                })}

                {/* Actions */}
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setPrintModel(true);
                        setSelectedAsset(item);
                      }}
                      className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                      title="Print QR"
                    >
                      <QrCode className="w-4 h-4 text-gray-800 dark:text-gray-200" />
                    </button>

                    <button
                      onClick={() => handleView(item)}
                      className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                      title="View"
                    >
                      <Eye className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                    </button>

                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4 text-green-600 dark:text-green-300" />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                      title="Delete"
                    >
                      <Trash className="w-4 h-4 text-red-600 dark:text-red-300" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* ===================== MOBILE CARDS (sm only) ===================== */}
    <div className="block md:hidden">
      {currentData?.length > 0 ? (
        <div className="space-y-3">
          {currentData.map((item) => {
            // helper
            const getValue = (col) => {
              const value = item[col];
              const lowerCol = col.toLowerCase();

              const isDate =
                value &&
                (lowerCol.includes("date") || lowerCol.includes("time")) &&
                !isNaN(new Date(value).getTime());

              const isCurrency = lowerCol === "purchasecost";
              const isCurrencyConvert = lowerCol.includes("converted");

              if (isDate) {
                return new Date(value).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });
              } else if (isCurrency && !isNaN(value)) {
                return `${user?.currencySymbol} ${parseFloat(value).toFixed(2)}`;
              } else if (isCurrencyConvert && !isNaN(value)) {
                return `${user?.MainCurrencySymbol} ${parseFloat(value).toFixed(2)}`;
              }
              return value || "-";
            };

            const mainTitleKey =
              headers.find((h) => h.toLowerCase().includes("name")) ||
              headers[0];

            const subKey =
              headers.find((h) => h.toLowerCase().includes("code")) ||
              headers.find((h) => h.toLowerCase().includes("id")) ||
              headers[1];

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden"
              >
                {/* Top */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Image */}
                      {activeTab === "assets" ? (
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shrink-0">
                          <img
                            src={
                              item.assetImage
                                ? item.assetImage.startsWith("http")
                                  ? item.assetImage
                                  : `${BASE_URL}/${item.assetImage}`
                                : "https://previews.123rf.com/images/muslumstock/muslumstock1811/muslumstock181109632/112693281-product-icon-black-filled-vector-illustration-product-symbol-on-white-background-can-be-used-in.jpg"
                            }
                            alt="Asset"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center border border-blue-100 dark:border-blue-900/40 text-blue-700 dark:text-blue-300 font-bold shrink-0">
                          {String(getValue(mainTitleKey)).charAt(0).toUpperCase()}
                        </div>
                      )}

                      {/* Title */}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {getValue(mainTitleKey)}
                        </p>
                        {subKey ? (
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                            {getValue(subKey)}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* Quick badge */}
                    <div className="shrink-0">
                      <span className="px-2 py-1 rounded-full text-[11px] font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
                        ID: {item.id}
                      </span>
                    </div>
                  </div>

                  {/* Info Grid (compact) */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {headers.slice(0, 4).map((col) => {
                      const lowerCol = col.toLowerCase();

                      // Skip if already shown
                      if (col === mainTitleKey || col === subKey) return null;

                      // Location special
                      if (lowerCol.includes("location")) {
                        const value = item[col];

                        const hasStringLocation =
                          typeof value === "string" && value.trim().length > 0;

                        const hasValidCoords =
                          item.latitude &&
                          item.longitude &&
                          !isNaN(Number(item.latitude)) &&
                          !isNaN(Number(item.longitude));

                        const showIcon = hasStringLocation && hasValidCoords;

                        return (
                          <div
                            key={col}
                            className="rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40 p-3"
                          >
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              {col.replace(/([A-Z])/g, " $1").trim()}
                            </p>

                            <div className="mt-1 flex items-center gap-2">
                              {showIcon && (
                                <MapPin
                                  onClick={() => {
                                    setIsViewOpen(true);
                                    setSelectedLocation({
                                      latitude: Number(item.latitude) || null,
                                      longitude: Number(item.longitude) || null,
                                      address: value || "",
                                      serviceRadius: Number(item.serviceRange || 0),
                                    });
                                  }}
                                  className="w-4 h-4 text-blue-500 cursor-pointer"
                                />
                              )}

                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {getValue(col)}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={col}
                          className="rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40 p-3"
                        >
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            {col.replace(/([A-Z])/g, " $1").trim()}
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white mt-1 truncate">
                            {getValue(col)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Actions
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setPrintModel(true);
                        setSelectedAsset(item);
                      }}
                      className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                      title="Print QR"
                    >
                      <QrCode className="w-4 h-4 text-gray-800 dark:text-gray-200" />
                    </button>

                    <button
                      onClick={() => handleView(item)}
                      className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                      title="View"
                    >
                      <Eye className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                    </button>

                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4 text-green-600 dark:text-green-300" />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                      title="Delete"
                    >
                      <Trash className="w-4 h-4 text-red-600 dark:text-red-300" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
          <Users className="w-7 h-7 mb-2" />
          <p className="text-sm">No data found</p>
        </div>
      )}
    </div>

    {/* ===================== PAGINATION (Same logic) ===================== */}
    {currentData.length > 0 && (
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 sm:px-6 rounded-2xl shadow-sm">
        {/* Left */}
        <div className="text-sm text-gray-700 dark:text-gray-200 mb-3 sm:mb-0">
          Showing{" "}
          <span className="font-medium">
            {(currentFilters.PageNumber - 1) * currentFilters.PageSize + 1}
          </span>{" "}
          to{" "}
          <span className="font-medium">
            {Math.min(
              currentFilters.PageNumber * currentFilters.PageSize,
              total
            )}
          </span>{" "}
          of <span className="font-medium">{total}</span> results
        </div>

        {/* Right */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() =>
              handlePageChange(activeTab, currentFilters.PageNumber - 1)
            }
            disabled={currentFilters.PageNumber <= 1}
            className={`inline-flex items-center px-3 py-1 rounded-xl border text-sm font-medium
              border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700
              ${currentFilters.PageNumber <= 1 ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            Prev
          </button>

          {Array.from(
            { length: Math.ceil(total / currentFilters.PageSize) },
            (_, i) => i + 1
          )
            .slice(
              Math.max(0, currentFilters.PageNumber - 3),
              currentFilters.PageNumber + 2
            )
            .map((num) => (
              <button
                key={num}
                onClick={() => handlePageChange(activeTab, num)}
                className={`px-3 py-1 rounded-xl text-sm font-medium ${
                  currentFilters.PageNumber === num
                    ? "bg-blue-600 text-white"
                    : "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                {num}
              </button>
            ))}

          <button
            onClick={() =>
              handlePageChange(activeTab, currentFilters.PageNumber + 1)
            }
            disabled={
              currentData.length < currentFilters.PageSize ||
              currentFilters.PageNumber >=
                Math.ceil(total / currentFilters.PageSize)
            }
            className={`inline-flex items-center px-3 py-1 rounded-xl border text-sm font-medium
              border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700
              ${
                currentData.length < currentFilters.PageSize
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
          >
            Next
          </button>

          <select
            value={currentFilters.PageSize}
            onChange={(e) =>
              handleFilterChange(
                activeTab,
                "PageSize",
                Number(e.target.value)
              )
            }
            className="ml-3 px-3 py-2 border rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700"
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>
      </div>
    )}
  </div>
);

  };
  console.log("selectedAsset", selectedAsset)
  // ================================
  // JSX
  // ================================
 return (
  <div className="w-full">
    {/* ===================== PAGE HEADER ===================== */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Asset Management
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
          Manage assets, assignments, maintenance, disposal, and depreciation.
        </p>
      </div>
    </div>

    {/* ===================== MAIN CARD ===================== */}
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mt-4 overflow-hidden">
      {/* ===================== TABS ===================== */}
      <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
  <div className="px-4 sm:px-6 py-4">
    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
      {Showtabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold transition border
              ${
                isActive
                  ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20"
                  : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-500 dark:text-gray-300"}`} />
            <span className="truncate">{tab.name}</span>
          </button>
        );
      })}
    </div>
  </div>
</div>

      {/* ===================== LOCATION MODALS (SAME LOGIC) ===================== */}
      <LocationPickerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={(pos) => {
          setSelectedLocation(pos);
          setModalOpen(false);
        }}
        serviceRadius={20000}
      />

      {selectedLocation && (
        <ViewLocationModal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          latitude={Number(selectedLocation.latitude)}
          longitude={Number(selectedLocation.longitude)}
          serviceRadius={Number(selectedLocation.serviceRadius || 20000)}
        />
      )}

      {/* ===================== SEARCH + FILTER BAR ===================== */}
      <div className="px-4 sm:px-6 py-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* LEFT: Search + Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder={`Search ${
                  activeTab.charAt(0).toUpperCase() + activeTab.slice(1)
                }...`}
                value={filters[activeTab]?.Search || ""}
                onChange={(e) =>
                  handleFilterChange(activeTab, "Search", e.target.value)
                }
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Dynamic dropdowns */}
            {Object.keys(filters[activeTab] || {})
              .filter(
                (k) =>
                  ![
                    "Search",
                    "PageNumber",
                    "PageSize",
                    "SortColumn",
                    "SortOrder",
                  ].includes(k)
              )
              .map((key) => (
                <select
                  key={key}
                  value={filters[activeTab][key] ?? ""}
                  onChange={(e) =>
                    handleFilterChange(activeTab, key, e.target.value)
                  }
                  className="border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white px-3 py-2.5 rounded-xl text-sm min-w-[160px]"
                >
                  <option value="">
                    {`All ${key.charAt(0).toUpperCase() + key.slice(1)}`}
                  </option>
                  {getDropdownOptions(key).map((opt, idx) => (
                    <option key={opt?.id || idx} value={opt?.id ?? opt}>
                      {opt?.name || opt}
                    </option>
                  ))}
                </select>
              ))}

            {/* Reset */}
            <button
              onClick={() => resetFilters(activeTab)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              Reset
            </button>

            {/* Apply */}
            <button
              onClick={() => applyFilters()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
            >
              Apply
            </button>
          </div>

          {/* RIGHT: Buttons */}
          <div className="flex items-center justify-end gap-3">
            {/* Import */}
            {!user?.vendorId && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-100 dark:bg-gray-800 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                Import
              </button>
            )}

            {/* Add New */}
            {!user?.vendorId && (
              <button
                onClick={() => {
                  setNewEntry({});
                  setIsViewMode(false);
                  setOpenModal(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                Add New
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===================== TABLE / CARDS AREA ===================== */}
      <div className="p-4 sm:p-6">{renderTable()}</div>
    </div>

    {/* ===================== ADD / EDIT / VIEW MODAL ===================== */}
    {openModal && (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
              {isViewMode
                ? "View"
                : newEntry?.id
                ? "Edit"
                : "Add New"}{" "}
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>

            <button
              onClick={() => {
                setOpenModal(false);
                setNewEntry({});
              }}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Close"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto">
            {/* VIEW MODE */}
            {isViewMode ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {Object.entries(newEntry || {}).map(([key, value]) => {
                    if (
                      [
                        "id",
                        "assetImage",
                        "qrCodeBase64",
                        "assetId",
                        "department",
                        "serialNumber",
                      ].includes(key)
                    )
                      return null;

                    if (typeof value === "object" && value !== null) {
                      value = JSON.stringify(value);
                    }

                    const isDate =
                      value &&
                      key.toLowerCase().includes("date") &&
                      !isNaN(new Date(value).getTime());

                    const lowerKey = key.toLowerCase();
                    const isMoneyField = lowerKey === "purchasecost";
                    const isCurrencyConvert = lowerKey.includes("converted");

                    let formattedValue = "-";
                    if (value) {
                      if (isDate) {
                        formattedValue = new Date(value).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        );
                      } else if (isMoneyField && !isNaN(value)) {
                        formattedValue = `${
                          user?.currencySymbol || ""
                        } ${parseFloat(value).toLocaleString()}`;
                      } else if (isCurrencyConvert && !isNaN(value)) {
                        formattedValue = `${
                          user?.MainCurrencySymbol || ""
                        } ${parseFloat(value).toLocaleString()}`;
                      } else {
                        formattedValue = value;
                      }
                    }

                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3"
                      >
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 uppercase">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </p>
                        <p className="font-semibold text-gray-900 dark:text-white break-words mt-1">
                          {formattedValue}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Image + QR */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-5">
                  {activeTab === "assets" && newEntry.assetImage && (
                    <div className="rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 uppercase mb-2">
                        Asset Image
                      </p>
                      <img
                        src={`${BASE_URL}/${newEntry.assetImage}`}
                        alt="Asset"
                        className="w-40 h-40 object-cover rounded-xl border"
                      />
                    </div>
                  )}

                  {activeTab === "assets" && newEntry.qrCodeBase64 && (
                    <div className="rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3">
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 uppercase mb-2">
                        QR Code
                      </p>
                      <img
                        src={
                          newEntry.qrCodeBase64.startsWith("data:image")
                            ? newEntry.qrCodeBase64
                            : `data:image/png;base64,${newEntry.qrCodeBase64}`
                        }
                        alt="QR Code"
                        className="w-40 h-40 object-cover rounded-xl border"
                      />
                    </div>
                  )}
                </div>
              </>
            ) : isEditLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-pulse text-gray-500 text-base font-medium">
                    Loading{" "}
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}{" "}
                    Detail...
                  </div>
                </div>
              </div>
            ) : (
              /* ADD / EDIT FORM */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formFields[activeTab].map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1">
                      {field.label}
                    </label>

                    {field.type === "select" ? (
                      <select
                        disabled={isViewMode}
                        value={(() => {
                          const currentVal = newEntry?.[field.name];
                          if (!currentVal) return "";
                          const foundOpt = field.options.find(
                            (opt) =>
                              opt.id === currentVal ||
                              opt.name === currentVal ||
                              opt.assetName === currentVal ||
                              opt.departmentName === currentVal
                          );
                          return foundOpt
                            ? foundOpt.id ?? foundOpt.name
                            : currentVal;
                        })()}
                        onChange={(e) => {
                          const val = e.target.value;
                          const parsedVal =
                            !isNaN(Number(val)) && val.trim() !== ""
                              ? Number(val)
                              : val;
                          setNewEntry({
                            ...newEntry,
                            [field.name]: parsedVal,
                          });
                        }}
                        className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 w-full text-sm dark:bg-gray-800 dark:text-white"
                      >
                        <option value="">Select {field.label}</option>
                        {field.options.map((opt) => (
                          <option
                            key={opt.id || opt.name}
                            value={opt.id ?? opt.name ?? ""}
                          >
                            {opt.name ||
                              opt.assetName ||
                              opt.departmentName ||
                              `${opt.firstName ?? ""} ${opt.lastName ?? ""}`}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "file" ? (
                      <input
                        type="file"
                        disabled={isViewMode}
                        onChange={(e) =>
                          setNewEntry({
                            ...newEntry,
                            [field.name]: e.target.files?.[0],
                          })
                        }
                        className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 w-full text-sm dark:bg-gray-800 dark:text-white"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          type={field.type}
                          value={
                            field.type === "date" && newEntry?.[field.name]
                              ? new Date(newEntry[field.name])
                                  .toISOString()
                                  .split("T")[0]
                              : newEntry?.[field.name] || ""
                          }
                          disabled={
                            isViewMode ||
                            field.name === "latitude" ||
                            field.name === "longitude"
                          }
                          onChange={(e) =>
                            setNewEntry({
                              ...newEntry,
                              [field.name]: e.target.value,
                            })
                          }
                          className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 w-full text-sm dark:bg-gray-800 dark:text-white"
                        />

                        {field.name === "longitude" && (
                          <button
                            type="button"
                            onClick={() => setModalOpen(true)}
                            className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                            title="Choose location"
                          >
                            <LucideMapPinned className="h-5 w-5 text-blue-600" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {/* Preview */}
                {activeTab === "assets" &&
                  (newEntry?.assetImage || newEntry?.assetImage?.name) && (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500 dark:text-gray-300 mb-2">
                        Preview:
                      </p>
                      <img
                        src={
                          newEntry.assetImage instanceof File
                            ? URL.createObjectURL(newEntry.assetImage)
                            : `${BASE_URL}/${newEntry.assetImage}`
                        }
                        alt="preview"
                        className="w-32 h-32 object-cover rounded-xl border"
                      />
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex justify-end gap-3">
            <button
              onClick={() => {
                setOpenModal(false);
                setNewEntry({});
              }}
              className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition font-semibold text-sm"
            >
              Close
            </button>

            {!isViewMode && (
              <button
                onClick={handleAdd}
                disabled={isSaving}
                className={`px-4 py-2.5 rounded-xl text-white font-semibold text-sm transition ${
                  isSaving
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {isSaving ? "Saving..." : newEntry.id ? "Update" : "Save"}
              </button>
            )}
          </div>
        </div>
      </div>
    )}

    {/* ===================== IMPORT MODAL ===================== */}
    {isModalOpen && (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
        <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-3 mb-5">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-green-600" />
              Asset Upload
            </h2>
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
            </button>
          </div>

          {/* Download */}
          <button
            onClick={handleDownloadSample}
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition mb-5"
          >
            <Download className="w-4 h-4" />
            Download Asset Template
          </button>

          {/* Upload */}
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200">
              Upload Asset File
            </label>

            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-6 text-center hover:border-green-500 transition cursor-pointer bg-gray-50 dark:bg-gray-800">
              <input
                type="file"
                accept=".xlsx,.csv"
                onChange={handleFileChange}
                className="hidden"
                id="asset-upload"
              />
              <label
                htmlFor="asset-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm text-gray-700 dark:text-gray-200 font-semibold">
                  Click to browse or drag & drop file
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Supported: .xlsx, .csv
                </span>
              </label>
            </div>

            {selectedFile && (
              <div className="flex items-center justify-between mt-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2">
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200 truncate">
                  <FileSpreadsheet className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <span className="truncate">
                    Selected:{" "}
                    <span className="font-semibold">{selectedFile.name}</span>
                  </span>
                </div>

                <button
                  onClick={() => setSelectedFile(null)}
                  className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                  title="Remove file"
                >
                  <X className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 mt-8 border-t border-gray-200 dark:border-gray-700 pt-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="inline-flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>

            <button
              onClick={handleUpload}
              disabled={loadingUpload || !selectedFile}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition
                ${
                  loadingUpload
                    ? "bg-green-400 cursor-not-allowed text-white"
                    : "bg-green-600 hover:bg-green-700 text-white"
                }`}
            >
              {loadingUpload ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin text-white"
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
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload Assets
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ===================== PRINT QR MODAL ===================== */}
    {printModel && selectedAsset && (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
        <div className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <QrCode className="w-5 h-5 text-green-600" />
              Asset QR Code
            </h2>

            <button
              onClick={() => setPrintModel(false)}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 text-center space-y-3">
            <p className="text-gray-900 dark:text-white font-semibold text-base">
              {selectedAsset?.assetName}
            </p>

            <div className="flex justify-center mt-3">
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-2xl bg-gray-50 dark:bg-gray-800">
                {selectedAsset?.qrCodeBase64 ? (
                  <img
                    src={
                      selectedAsset.qrCodeBase64.startsWith("data:image")
                        ? selectedAsset.qrCodeBase64
                        : `data:image/png;base64,${selectedAsset.qrCodeBase64}`
                    }
                    alt="QR Code"
                    className="w-36 h-36 object-contain"
                  />
                ) : (
                  <div className="text-gray-400 text-sm">No QR Available</div>
                )}
              </div>
            </div>

            <p className="text-gray-500 dark:text-gray-300 text-sm">
              {selectedAsset?.assetCode}
            </p>

            {/* <div className="pt-4">
              <button
                onClick={() => {
                  const printWindow = window.open("", "_blank");
                  printWindow.document.write(`
                    <html>
                      <head>
                        <title>Print QR - ${selectedAsset?.assetName}</title>
                        <style>
                          * { box-sizing: border-box; margin: 0; padding: 0; }
                          body {
                            font-family: Arial, sans-serif;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            background: #f3f4f6;
                          }
                          .print-card {
                            width: 500px;
                            min-height: 650px;
                            background: white;
                            border: 3px solid #9ca3af;
                            border-radius: 20px;
                            box-shadow: 0 0 12px rgba(0,0,0,0.1);
                            text-align: center;
                            padding: 40px 30px;
                          }
                          h2 {
                            font-size: 32px;
                            font-weight: 700;
                            color: #111827;
                            margin-bottom: 8px;
                          }
                          .code {
                            font-size: 20px;
                            color: #374151;
                            margin-bottom: 25px;
                          }
                          .qr-box {
                            border: 2px dashed #9ca3af;
                            border-radius: 16px;
                            padding: 25px;
                            background: #f9fafb;
                            display: inline-block;
                            margin-bottom: 20px;
                            margin-top: 20px;
                          }
                          .qr-box img {
                            width: 300px;
                            height: 300px;
                          }
                          .footer {
                            font-size: 16px;
                            color: #6b7280;
                            margin-top: 20px;
                            font-style: italic;
                          }
                          .brand {
                            font-size: 18px;
                            color: #4b5563;
                            margin-top: 25px;
                            font-weight: 600;
                            letter-spacing: 0.5px;
                          }
                          @media print {
                            body { background: white; }
                            .print-card { border: 2px solid #000; box-shadow: none; }
                          }
                        </style>
                      </head>
                      <body>
                        <div class="print-card">
                          <h2>${selectedAsset?.assetName || "Asset Name"}</h2>
                          <div class="qr-box">
                            <img src="${
                              selectedAsset?.qrCodeBase64?.startsWith("data:image")
                                ? selectedAsset.qrCodeBase64
                                : `data:image/png;base64,${selectedAsset?.qrCodeBase64}`
                            }" alt="QR Code" />
                          </div>
                          <div class="code">${selectedAsset?.assetCode || "N/A"}</div>
                          <div class="footer">📱 Scan this QR to view asset details</div>
                          <div class="brand">Asset Management System</div>
                        </div>
                        <script>
                          window.onload = () => window.print();
                        </script>
                      </body>
                    </html>
                  `);
                  printWindow.document.close();
                }}
                className="inline-flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition"
              >
                <Printer className="w-4 h-4" />
                Print QR
              </button>
            </div> */}
          </div>
        </div>
      </div>
    )}

    {/* ===================== DELETE CONFIRM MODAL ===================== */}
    {confirmDelete && (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-3">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-6 w-full max-w-md text-center border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Confirm Delete
          </h3>

          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
            Are you sure you want to delete this{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {deleteTarget.tab.slice(0, -1)}
            </span>{" "}
            record? This action cannot be undone.
          </p>

          <div className="flex justify-center gap-3 mt-6">
            <button
              onClick={() => {
                if (deleteLoading) return;
                setConfirmDelete(false);
                setDeleteTarget({ id: null, tab: "" });
              }}
              disabled={deleteLoading}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition ${
                deleteLoading
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200"
              }`}
            >
              Cancel
            </button>

            <button
              onClick={confirmDeleteAction}
              disabled={deleteLoading}
              className={`px-4 py-2.5 rounded-xl font-semibold text-sm text-white transition ${
                deleteLoading
                  ? "bg-red-400 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {deleteLoading ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);

};

export default AssetTracking;
