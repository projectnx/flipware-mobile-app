import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Download,
  MoreHorizontal,
  Shield,
  User,
  Users,
  Briefcase,
  FileCheck,
  BookOpen,
  Building2,
  ClipboardCheck,
  Wrench,
  Headphones,
  Loader2,
  PencilIcon,
  DeleteIcon,
  Delete,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { SkillLevel } from "../../services/utils";
import { useAuth } from "../../contexts/AuthContext";
import ModuleStatsTabs from "../../pages/ModulePage";
import TableSkeleton from "../../services/TableSkeleton";
import TabsSkeleton from "../../services/TabSkeleton";

const ProducManagment = () => {
  const { user, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [catelog, setCatelog] = useState<any[]>([]);
  const [vendor, setVendor] = useState<any>([]);
  const [userRole, setUserRole] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [loadingButton, setLoadingModelButton] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [status, setStatus] = useState([]);
  const [skills, setSkills] = useState([]);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [catelogData, setCatelogData] = useState();
  const [activeTab, setActiveTab] = useState("catalog"); // "catalog" or "list"
  const [showModalCatalog, setShowModalCatalog] = useState(false);
  const [showDeleteCatalogModal, setShowDeleteCatalogModal] = useState(false);
  const [modalTypeCatalog, setModalTypeCatalog] = useState("add"); // "add" | "edit" | "view"
  const [selectedCatalog, setSelectedCatalog] = useState(null);
  const [formDataCatalog, setFormDataCatalog] = useState({
    code: "",
    name: "",
    description: "",
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const [loadingCatalogButton, setLoadingCatalogButton] = useState(false);
  const [loadingCatalogModel, setLoadingCatalogModel] = useState(false);
  const [loadingCatalogDelete, setLoadingCatalogDelete] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [productRoleFilter, setProductRoleFilter] = useState("all");
  const [productStatusFilter, setProductStatusFilter] = useState("all");
  const [productPageNumber, setProductPageNumber] = useState(1);
  const [productPageSize, setProductPageSize] = useState(5);
  const [productSortColumn, setProductSortColumn] = useState("name");
  const [productSortOrder, setProductSortOrder] = useState("asc");
  // Debounced states
  const [debouncedProductSearch, setDebouncedProductSearch] = useState("");
  const [debouncedCatalogSearch, setDebouncedCatalogSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  // Catalog tab states
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogRoleFilter, setCatalogRoleFilter] = useState("all");
  const [catalogStatusFilter, setCatalogStatusFilter] = useState("all");
  const [catalogPageNumber, setCatalogPageNumber] = useState(1);
  const [catalogPageSize, setCatalogPageSize] = useState(5);
  const [catalogSortColumn, setCatalogSortColumn] = useState("name");
  const [catalogSortOrder, setCatalogSortOrder] = useState("asc");
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    price: 0,
    extraCharge: 0,
    courierCharge: 0,
    taxAmount: 0,
    stockQuantity: 0,
    categoryId: 0,
    images: [],
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [showModalImage, setShowModalImage] = useState(false);
  // Total items count for pagination
  const [productTotalCount, setProductTotalCount] = useState(0);
  const [catalogTotalCount, setCatalogTotalCount] = useState(0);
  const [editImage, setEditImage] = useState([]);

  const handleImageClick = (images) => {
    setSelectedImages(images);
    setShowModalImage(true);
  };
  const confirmDeleteUser = (userId: number) => {
    setSelectedUserId(userId);
    setShowDeleteModal(true);
  };

  const confirmDeleteCatelog = (userId: number) => {
    setSelectedUserId(userId);
    setShowDeleteCatalogModal(true);
  };

  const closeModal = () => {
    setShowModalImage(false);
    setSelectedImages([]);
  };

  const toggleCategory = (id: string) => {
    if (id === "all") {
      setCategoryFilter((prev) =>
        prev.length === catelog.length ? [] : catelog.map((c) => c.id),
      );
    } else {
      setCategoryFilter((prev) =>
        prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
      );
      setShowDropdown(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const filesArray = Array.from(e.target.files);
    setFormData({ ...formData, images: filesArray });

    // Generate previews
    const previews = filesArray.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  // Remove image from preview
  const removeImage = (idx: number) => {
    const newImages = formData.images?.filter((_, i) => i !== idx) || [];
    const newPreviews = imagePreviews.filter((_, i) => i !== idx);
    setFormData({ ...formData, images: newImages });
    setImagePreviews(newPreviews);
  };

  const handleDeleteProductImage = async (id: any, user) => {
    // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader in modal

    try {
      // fetch latest user details
      const image = await apiService.getProductImageDeleteById(id);

      await GetImageById(user);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUserId) return;

    setLoadingDelete(true);
    try {
      await apiService.deleteProduct(selectedUserId);
      showSuccess("User deleted successfully!");
      GetProductList(); // refresh list
    } catch (err: any) {
      console.error("Error deleting user:", err);
      showError("Failed to delete user. Please try again.");
    } finally {
      setShowDeleteModal(false);
      setSelectedUserId(null);
      setLoadingDelete(false);
    }
  };

  const handleDeleteCatelog = async () => {
    if (!selectedUserId) return;

    setLoadingCatalogDelete(true);
    try {
      await apiService.deleteProductCatelog(selectedUserId);
      showSuccess("Catelog deleted successfully!");
      GetProductCatelogList(); // refresh list
    } catch (err: any) {
      console.error("Error deleting Catelog:", err);
      showError("Failed to delete Catelog. Please try again.");
    } finally {
      setShowDeleteCatalogModal(false);
      setSelectedUserId(null);
      setLoadingCatalogDelete(false);
    }
  };

  const handleEditcatelog = async (user: any) => {
    setModalTypeCatalog("edit");
    setShowModalCatalog(true); // ✅ open modal immediately
    setLoadingCatalogModel(true); // ✅ show loader in modal

    try {
      // fetch latest user details
      const response = await apiService.getProductCatelogById(user?.id);
      const data = response?.data ?? user;

      setSelectedCatalog(data);

      setFormDataCatalog({
        name: data.name || "",
        code: data.code || "",
        description: data.description || "",
      });
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingCatalogModel(false); // ✅ stop loader
    }
  };

  const handleViewcatelog = async (user: any) => {
    setModalTypeCatalog("view");
    setShowModalCatalog(true); // ✅ open modal immediately
    setLoadingCatalogModel(true); // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getProductCatelogById(user?.id);
      const data = response?.data ?? user;

      setSelectedCatalog(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingCatalogModel(false); // ✅ stop loader
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // toggle asc/desc
      setSortColumn(column);

      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc"); // default when switching column
    }

    // refetch data with updated sorting
    GetProductList({
      PageNumber: pageNumber,
      PageSize: pageSize,
      SortColumn: column,
      SortOrder: sortOrder === "asc" ? "desc" : "asc", // toggled value
    });
  };

  const GetImageById = async (user: any) => {
    setModalType("edit");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader in modal

    try {
      // fetch latest user details
      const image = await apiService.getProductImageById(user);

      setImagePreviews(image?.data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleEditUser = async (user: any) => {
    setModalType("edit");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader in modal

    try {
      // fetch latest user details
      const response = await apiService.getProducttById(user?.id);
      const data = response?.data ?? user;

      setSelectedProduct(data);
      await GetImageById(user?.id);
      setFormData({
        name: data.name || "",
        code: data.code || "",
        description: data.description || "",
        price: data.price ?? 0,
        stockQuantity: data.stockQuantity ?? 0,
        categoryId: data.categoryId ?? 0,
        images: data.images,
        id: user?.id,
      });
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleViewUser = async (user: any) => {
    setModalType("view");
    setShowModal(true); // ✅ open modal immediately
    setLoadingModel(true); // ✅ show loader

    try {
      // fetch latest user details
      const response = await apiService.getProducttById(user?.id);
      const data = response?.data ?? user;

      setSelectedProduct(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      // alert("Error loading user details. Please try again.");
    } finally {
      setLoadingModel(false); // ✅ stop loader
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingModelButton(true);

    try {
      // 1️⃣ Create JSON payload
      const payload = {
        name: formData.name || "",
        code: formData.code || "",
        description: formData.description || "",
        price: formData.price ?? 0,
        stockQuantity: formData.stockQuantity ?? 0,
        categoryId: formData.categoryId ?? 0,
        id: selectedProduct?.id ? selectedProduct?.id : 0,
        extraCharge: formData?.extraCharge,
        courierCharge: formData?.courierCharge,
        taxAmount: formData?.taxAmount,
      };

      let response;
      if (selectedProduct?.id) {
        response = await apiService.updateProduct(payload);
        showSuccess("Product updated successfully!");
      } else {
        response = await apiService.createProdcut(payload);
        showSuccess("Product created successfully!");
      }

      // 2️⃣ Upload images if available
      if (formData.images && formData.images.length > 0) {
        const uploadResponse = await handleUploadImage(
          response.data.id,
          formData.images,
        );

        if (!uploadResponse) {
          // If upload failed, stop here or show error
          // showError("Image upload failed. Please try again.");
          return; // Don't close modal or refresh list
        }
      }

      // 3️⃣ Only after all is done
      setShowModal(false);
      GetProductList();
    } catch (err: any) {
      console.error("Error creating/updating product:", err);
      showError("Something went wrong. Please try again.");
    } finally {
      setLoadingModelButton(false);
    }
  };

  const handleSubmitCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingCatalogButton(true);

    try {
      // 1️⃣ Create JSON payload
      const payload = {
        name: formDataCatalog.name || "",
        code: formDataCatalog.code || "",
        description: formDataCatalog.description || "",

        id: selectedCatalog?.id ? selectedCatalog?.id : 0,
      };

      let response;
      if (selectedProduct?.id) {
        response = await apiService.updateProductCatelog(payload);
        showSuccess("Product updated successfully!");
      } else {
        response = await apiService.createProductCatelog(payload);
        showSuccess("Product created successfully!");
      }

      // 2️⃣ Upload images if available
      if (formData.images && formData.images.length > 0) {
        const uploadResponse = await handleUploadImage(
          response.data.id,
          formData.images,
        );

        if (!uploadResponse) {
          // If upload failed, stop here or show error
          showError("Image upload failed. Please try again.");
          return; // Don't close modal or refresh list
        }
      }

      // 3️⃣ Only after all is done
      setShowModalCatalog(false);
      GetProductCatelogList();
    } catch (err: any) {
      console.error("Error creating/updating product:", err);
      showError("Something went wrong. Please try again.");
    } finally {
      setLoadingCatalogButton(false);
    }
  };

  // ✅ Update handleUploadImage to return success/failure
  const handleUploadImage = async (productId: number, files: File[]) => {
    try {
      const formDataData = new FormData();
      formDataData.append("ProductId", productId.toString());
      formDataData.append("IsPrimary", "true");
      files.forEach((file) => {
        formDataData.append("Files", file, file.name);
      });

      const response = await apiService.uploadProductImage(formDataData);
      console.log("Upload success:", response.data);
      return true; // success
    } catch (error) {
      console.error("Upload failed:", error);
      return false; // failure
    }
  };

  const GetProductList = async ({
    CategoryIds,
    Status,
    VendorId,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    CategoryIds?: number | string;
    Status?: number | string;
    VendorId?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setLoading(true);
    try {
      const filters: any = {};

      if (CategoryIds) filters.CategoryIds = categoryFilter;
      if (Status && Status !== "all") filters.Status = Status;
      if (VendorId) filters.VendorId = VendorId;
      if (Search) filters.Search = Search.trim();
      if (PageNumber) filters.PageNumber = PageNumber;
      if (PageSize) filters.PageSize = PageSize;
      if (SortColumn) filters.SortColumn = SortColumn;
      if (sortOrder) filters.SortOrder = sortOrder;

      const response = await apiService.getProductList(filters);

      console.log("User List:", response?.data);
      setUsers(response?.data);
      setProductTotalCount(response?.data?.totalCount || 0);

      setLoading(false);
      return response;
    } catch (error: any) {
      setLoading(false);
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  console.log("imagePreviews", imagePreviews);
  const GetProductCatelogList = async ({
    CategoryId,
    Status,
    VendorId,
    Search,
    PageNumber = 1,
    PageSize = 10,
    SortColumn,
    SortOrder,
  }: {
    CategoryId?: number | string;
    Status?: number | string;
    VendorId?: number | string;
    Search?: string;
    PageNumber?: number;
    PageSize?: number;
    SortColumn?: string;
    SortOrder?: "asc" | "desc";
  } = {}) => {
    setLoading(true);
    try {
      const filters: any = {};

      if (CategoryId && CategoryId !== "all") filters.CategoryId = CategoryId;
      if (Status && Status !== "all") filters.Status = Status;
      if (VendorId) filters.VendorId = VendorId;
      if (catalogSearch) filters.Search = catalogSearch.trim();
      if (catalogPageNumber) filters.PageNumber = catalogPageNumber;
      if (catalogPageSize) filters.PageSize = catalogPageSize;
      if (catalogSortColumn) filters.SortColumn = catalogSortColumn;
      if (catalogSortOrder) filters.SortOrder = catalogSortOrder;

      const response = await apiService.getProductCatelogList(filters);

      console.log("User List:", response?.data);
      setCatelogData(response?.data);
      setCatalogTotalCount(response?.data?.totalCount || 0);

      setLoading(false);
      return response;
    } catch (error: any) {
      setLoading(false);
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedProductSearch(productSearch);
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [productSearch]);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedCatalogSearch(catalogSearch);
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [catalogSearch]);

  const GetSkillList = async () => {
    try {
      const response = await apiService.getSkills();
      console.log("User List:", response?.data);
      setSkills(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetCatelogList = async () => {
    try {
      const response = await apiService.getProductCatelogs();
      console.log("User List:", response?.data);
      setCatelog(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetVendorList = async () => {
    try {
      const response = await apiService.getVendors();
      console.log("User List:", response?.data);
      setVendor(response?.data?.items);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetUserRoleList = async () => {
    try {
      const response = await apiService.getUserRoles();
      console.log("User ROle List:", response);
      setUserRole(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetUserStatusList = async () => {
    try {
      const response = await apiService.getUserStatus();
      console.log("User status List:", response);
      setStatus(response);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetCategoriesList = async () => {
    try {
      const response = await apiService.getserviceCategories();
      setCategories(response?.data || []);
    } catch (error: any) {
      console.error("Error fetching categories:", error.message || error);
    }
  };

  useEffect(() => {
    GetCategoriesList();

    GetVendorList();
    GetUserRoleList();
    GetSkillList();
    GetUserStatusList();
  }, []);

  useEffect(() => {
    GetCatelogList();
  }, []);

  // ✅ Handle Sorting
  const handleCatelogSort = (key: any) => {
    const order =
      catalogSortColumn === key && catalogSortOrder === "asc" ? "desc" : "asc";
    setCatalogSortColumn(key);
    setCatalogSortOrder(order);

    // Example: refresh list with sorting applied
  };

  const buttonLabel =
    categoryFilter.length === 0
      ? "Select Catelogs"
      : categoryFilter.length === catelog.length
        ? "All Catelogs"
        : `${categoryFilter.length} selected`;

  // ---------------- Product API ----------------
  useEffect(() => {
    GetProductList({
      CategoryIds: categoryFilter,
      Status: productStatusFilter !== "all" ? productStatusFilter : undefined,
      Search: debouncedProductSearch || undefined,
      PageNumber: productPageNumber,
      PageSize: productPageSize,
      SortColumn: productSortColumn,
    });
  }, [
    productRoleFilter,
    productStatusFilter,
    debouncedProductSearch,
    productPageNumber,
    productPageSize,
    productSortColumn,
    productSortOrder,
    categoryFilter,
  ]);

  // ---------------- Catalog API ----------------
  useEffect(() => {
    GetProductCatelogList({
      CategoryId: catalogRoleFilter !== "all" ? catalogRoleFilter : undefined,
      Status: catalogStatusFilter !== "all" ? catalogStatusFilter : undefined,
      Search: debouncedCatalogSearch || undefined,
      PageNumber: catalogPageNumber,
      PageSize: catalogPageSize,
      SortColumn: catalogSortColumn,
    });
  }, [
    catalogRoleFilter,
    catalogStatusFilter,
    debouncedCatalogSearch,
    catalogPageNumber,
    catalogPageSize,
    catalogSortColumn,
    catalogSortOrder,
  ]);

  const handleAddProduct = () => {
    setFormData({
      name: "",
      code: "",
      description: "",
      price: 0,
      extraCharge: 0,
      courierCharge: 0,
      taxAmount: 0,
      stockQuantity: 0,
      categoryId: 0,
      images: [],
    });
    setImagePreviews([]);
    setModalType("add");
    setShowModal(true);
  };

  // 🟩 Add Catalog Handler
  const handleAddCatalog = () => {
    setFormDataCatalog({
      code: "",
      name: "",
      description: "",
    });
    setModalTypeCatalog("add");
    setShowModalCatalog(true);
  };

  return (
    <div className="">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Product Management
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Manage product details, pricing, stock levels, and categories
            efficiently.
          </p>
        </div>

        <div className="w-full flex items-center justify-end gap-2 mt-3">
          {activeTab === "products" && (
            <button
              onClick={handleAddProduct}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl
      bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          )}

          {activeTab === "catalog" && (
            <button
              onClick={handleAddCatalog}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl
      bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Add Catalog
            </button>
          )}
        </div>
      </div>

      <div className="mt-4">
        <ModuleStatsTabs moduleId={8} />
      </div>

      {/* ================= TABS ================= */}
      <div className="mt-4">
        {loading ? (
          <TabsSkeleton />
        ) : (
          <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm">
            <button
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === "catalog"
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
              onClick={() => setActiveTab("catalog")}
            >
              Catalog
            </button>

            <button
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === "products"
                  ? "bg-blue-600 text-white shadow"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
              onClick={() => setActiveTab("products")}
            >
              Products
            </button>
          </div>
        )}
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="mt-4 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={7} columns={7} />
          </div>
        ) : activeTab === "catalog" ? (
          /* ================= CATALOG ================= */
          catelogData?.items?.length > 0 ? (
            <>
              {/* Filters */}
              <div className="p-5 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                  <div className="w-full sm:max-w-sm">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search catalog..."
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      {[
                        { label: "Name", key: "name" },
                        { label: "Code", key: "code" },
                        { label: "Description", key: "description" },
                        { label: "Actions", key: "actions" },
                      ].map(({ label, key }) => (
                        <th
                          key={key}
                          onClick={() =>
                            key !== "actions" && handleCatelogSort(key)
                          }
                          className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none"
                        >
                          {label}
                          {catalogSortColumn === key && (
                            <span className="ml-1 text-[10px]">
                              {catalogSortOrder === "asc" ? "▲" : "▼"}
                            </span>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
                    {catelogData?.items.map((product) => (
                      <tr
                        key={product.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                          {product.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                          {product.code}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                          {product.description || "—"}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleViewcatelog(product)}
                              className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                              title="View"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleEditcatelog(product)}
                              className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => confirmDeleteCatelog(product.id)}
                              className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden p-4 space-y-3">
                {catelogData?.items.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                          Code: {product.code}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">
                          {product.description || "No description"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewcatelog(product)}
                          className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleEditcatelog(product)}
                          className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => confirmDeleteCatelog(product.id)}
                          className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
              <Users className="w-7 h-7 mb-2" />
              <p className="text-sm">No Catalog Found</p>
            </div>
          )
        ) : /* ================= PRODUCTS ================= */
        users?.items?.length > 0 ? (
          <>
            {/* Filters */}
            <div className="p-5 border-b border-gray-200 dark:border-gray-700">
              <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
                {/* Search */}
                <div className="w-full lg:max-w-sm">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Multi Select Dropdown */}
                <div className="relative w-full lg:w-72">
                  <button
                    type="button"
                    className="w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-left
                  border border-gray-300 dark:border-gray-700
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                    onClick={() => setShowDropdown(!showDropdown)}
                  >
                    {buttonLabel}
                  </button>

                  {showDropdown && (
                    <div className="absolute z-20 w-full mt-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-xl max-h-64 overflow-y-auto">
                      <label className="flex items-center px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-sm">
                        <input
                          type="checkbox"
                          checked={categoryFilter.length === catelog.length}
                          onChange={() => toggleCategory("all")}
                          className="mr-3 h-4 w-4"
                        />
                        All Catalogs
                      </label>

                      <div className="border-t border-gray-100 dark:border-gray-800" />

                      {catelog.map((cat) => (
                        <label
                          key={cat.id}
                          className="flex items-center px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={categoryFilter.includes(cat.id)}
                            onChange={() => toggleCategory(cat.id)}
                            className="mr-3 h-4 w-4"
                          />
                          {cat.name}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    {[
                      { label: "Name", key: "name" },
                      { label: "Code", key: "code" },
                      { label: "Category", key: "categoryName" },
                      { label: "Price", key: "price" },
                      { label: "Converted Price", key: "convertedPrice" },
                      { label: "Stock", key: "stockQuantity" },
                      { label: "Images", key: "images" },
                      { label: "Actions", key: "actions" },
                    ].map(({ label, key }) => (
                      <th
                        key={key}
                        onClick={() =>
                          key !== "actions" &&
                          key !== "images" &&
                          handleSort(key)
                        }
                        className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none"
                      >
                        {label}
                        {sortColumn === key && (
                          <span className="ml-1 text-[10px]">
                            {sortOrder === "asc" ? "▲" : "▼"}
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
                  {users?.items.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                        {product.name}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                        {product.code}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                        {product.categoryName}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                        {user?.currencySymbol} {product.price}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                        {user?.currencySymbol !== user?.MainCurrencySymbol
                          ? `${user?.MainCurrencySymbol} ${product.convertedPrice}`
                          : "—"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-200">
                        {product.stockQuantity}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleImageClick(product.images)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold
                        bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300
                        border border-blue-200 dark:border-blue-900/50
                        hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewUser(product)}
                            className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleEditUser(product)}
                            className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 transition"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => confirmDeleteUser(product.id)}
                            className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden p-4 space-y-3">
              {users?.items.map((product) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                        {product.code} • {product.categoryName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewUser(product)}
                        className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleEditUser(product)}
                        className="p-2 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => confirmDeleteUser(product.id)}
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div className="rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Price
                      </p>
                      <p className="text-xs font-semibold mt-1 text-gray-900 dark:text-white">
                        {user?.currencySymbol} {product.price}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-3 py-2">
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        Stock
                      </p>
                      <p className="text-xs font-semibold mt-1 text-gray-900 dark:text-white">
                        {product.stockQuantity}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleImageClick(product.images)}
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold
                  bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300
                  border border-blue-200 dark:border-blue-900/50"
                  >
                    <Eye className="w-4 h-4" />
                    View Images
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
            <Users className="w-7 h-7 mb-2" />
            <p className="text-sm">No Products Found</p>
          </div>
        )}

        {/* ================= IMAGE MODAL ================= */}
        {showModalImage && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:px-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  Product Images
                </h2>
                <button
                  onClick={closeModal}
                  className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {selectedImages.map((img) => (
                    <div
                      key={img.id}
                      className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                    >
                      <img
                        src={
                          img.imageUrl?.startsWith("http")
                            ? img.imageUrl
                            : `${BASE_URL}/${img.imageUrl}`
                        }
                        alt="Product"
                        className="w-full h-40 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PAGINATION ================= */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Showing{" "}
            <span className="font-medium">
              {(activeTab === "catalog"
                ? catalogPageNumber -1
                : productPageNumber - 1) *
                (activeTab === "catalog" ? catalogPageSize : productPageSize) +
                1}
            </span>{" "}
            to{" "}
            <span className="font-medium">
              {Math.min(
                (activeTab === "catalog"
                  ? catalogPageNumber
                  : productPageNumber) *
                  (activeTab === "catalog" ? catalogPageSize : productPageSize),
                activeTab === "catalog" ? catalogTotalCount : productTotalCount,
              )}
            </span>{" "}
            of{" "}
            <span className="font-medium">
              {activeTab === "catalog" ? catalogTotalCount : productTotalCount}
            </span>{" "}
            results
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (activeTab === "catalog") {
                  setCatalogPageNumber((prev) => Math.max(prev - 1, 1));
                } else {
                  setProductPageNumber((prev) => Math.max(prev - 1, 1));
                }
              }}
              disabled={
                (activeTab === "catalog"
                  ? catalogPageNumber
                  : productPageNumber) === 1
              }
              className="px-3 py-1.5 rounded-xl border text-sm font-semibold
          border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800
          text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Prev
            </button>

            {Array.from({
              length: Math.ceil(
                (activeTab === "catalog"
                  ? catalogTotalCount
                  : productTotalCount) /
                  (activeTab === "catalog" ? catalogPageSize : productPageSize),
              ),
            })
              .map((_, i) => i + 1)
              .slice(
                Math.max(
                  0,
                  (activeTab === "catalog"
                    ? catalogPageNumber
                    : productPageNumber) - 3,
                ),
                (activeTab === "catalog"
                  ? catalogPageNumber
                  : productPageNumber) + 2,
              )
              .map((num) => (
                <button
                  key={num}
                  onClick={() => {
                    if (activeTab === "catalog") setCatalogPageNumber(num);
                    else setProductPageNumber(num);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition ${
                    (activeTab === "catalog"
                      ? catalogPageNumber
                      : productPageNumber) === num
                      ? "bg-blue-600 text-white"
                      : "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                  }`}
                >
                  {num}
                </button>
              ))}

            <button
              onClick={() => {
                if (activeTab === "catalog") {
                  setCatalogPageNumber((prev) =>
                    prev < Math.ceil(catalogTotalCount / catalogPageSize)
                      ? prev + 1
                      : prev,
                  );
                } else {
                  setProductPageNumber((prev) =>
                    prev < Math.ceil(productTotalCount / productPageSize)
                      ? prev + 1
                      : prev,
                  );
                }
              }}
              disabled={
                (activeTab === "catalog"
                  ? catalogPageNumber
                  : productPageNumber) >=
                Math.ceil(
                  (activeTab === "catalog"
                    ? catalogTotalCount
                    : productTotalCount) /
                    (activeTab === "catalog"
                      ? catalogPageSize
                      : productPageSize),
                )
              }
              className="px-3 py-1.5 rounded-xl border text-sm font-semibold
          border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800
          text-gray-600 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
            >
              Next
            </button>

            <select
              value={
                activeTab === "catalog" ? catalogPageSize : productPageSize
              }
              onChange={(e) => {
                if (activeTab === "catalog") {
                  setCatalogPageNumber(1);
                  setCatalogPageSize(Number(e.target.value));
                } else {
                  setProductPageNumber(1);
                  setProductPageSize(Number(e.target.value));
                }
              }}
              className="ml-2 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-xl text-sm
          bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ================= PRODUCT MODAL (APK) ==================== */}
      {/* ========================================================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                {modalType === "add"
                  ? "Add New Product"
                  : modalType === "edit"
                    ? "Edit Product"
                    : "Product Details"}
              </h3>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto flex-1 relative">
              {loadingModel && (
                <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl z-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="mt-3 text-gray-700 dark:text-gray-300 text-sm font-semibold">
                    Loading product details...
                  </p>
                </div>
              )}

              {modalType === "view" ? (
                /* VIEW */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: "Product Name", value: selectedProduct?.name },
                    { label: "Product Code", value: selectedProduct?.code },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800"
                    >
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {item.value || "—"}
                      </p>
                    </div>
                  ))}

                  <div className="md:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Description
                    </p>
                    <p className="mt-1 text-sm text-gray-900 dark:text-gray-200">
                      {selectedProduct?.description || "—"}
                    </p>
                  </div>

                  {/* Price blocks */}
                  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Price
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                      {user?.currencySymbol} {selectedProduct?.price ?? 0}
                    </p>
                    {selectedProduct?.convertedPrice ? (
                      <p className="text-xs text-gray-500 mt-1">
                        {user?.MainCurrencySymbol}{" "}
                        {selectedProduct.convertedPrice.toLocaleString()}
                      </p>
                    ) : null}
                  </div>

                  <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Stock Quantity
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                      {selectedProduct?.stockQuantity ?? 0}
                    </p>
                  </div>

                  <div className="md:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Product Images
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {selectedProduct?.images?.length ? (
                        selectedProduct.images.map((img) => (
                          <div
                            key={img.id}
                            className="w-24 h-24 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                          >
                            <img
                              src={
                                img.imageUrl.startsWith("http")
                                  ? img.imageUrl
                                  : `${BASE_URL}/${img.imageUrl}`
                              }
                              className="w-full h-full object-cover"
                              alt="product"
                            />
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          No images available
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* ADD/EDIT FORM */
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Product Name
                      </label>
                      <input
                        type="text"
                        value={formData.name || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    {/* Code */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Product Code
                      </label>
                      <input
                        type="text"
                        value={formData.code || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, code: e.target.value })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    {/* Price */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Price
                      </label>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price: parseFloat(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    {/* Extra */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Extra Charge
                      </label>
                      <input
                        type="number"
                        value={formData.extraCharge}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            extraCharge: parseFloat(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Courier */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Courier Charge
                      </label>
                      <input
                        type="number"
                        value={formData.courierCharge}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            courierCharge: parseFloat(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Tax */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Tax Amount
                      </label>
                      <input
                        type="number"
                        value={formData.taxAmount}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            taxAmount: parseFloat(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Stock */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Stock Quantity
                      </label>
                      <input
                        type="number"
                        value={formData.stockQuantity}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            stockQuantity: parseInt(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    {/* Category */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Catalog
                      </label>
                      <select
                        value={formData.categoryId || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            categoryId: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">Select Catalog</option>
                        {catelog.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={formData.description || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl text-sm
                    border border-gray-300 dark:border-gray-700
                    bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    {/* Images */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Product Images
                      </label>

                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        className="block w-full text-sm text-gray-600 dark:text-gray-300
                    file:border-0 file:bg-blue-50 file:text-blue-700
                    file:rounded-xl file:px-4 file:py-2 file:font-semibold"
                      />

                      <div className="mt-4 flex flex-wrap gap-3">
                        {imagePreviews.map((src, idx) => (
                          <div
                            key={idx}
                            className="relative w-24 h-24 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                          >
                            {src?.imageUrl ? (
                              <>
                                <img
                                  src={`${BASE_URL}/${src.imageUrl}`}
                                  alt={`preview-url-${idx}`}
                                  className="object-cover w-full h-full"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteProductImage(
                                      src?.id,
                                      formData?.id,
                                    )
                                  }
                                  className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 text-red-700 flex items-center justify-center shadow"
                                  title="Delete"
                                >
                                  <DeleteIcon />
                                </button>
                              </>
                            ) : (
                              <>
                                <img
                                  src={src}
                                  alt={`preview-file-${idx}`}
                                  className="object-cover w-full h-full"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeImage(idx)}
                                  className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 text-gray-700 flex items-center justify-center shadow"
                                  title="Remove"
                                >
                                  ✕
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Total */}
                    <div className="md:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Total (Price + Extra + Courier + Tax)
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-blue-600 dark:text-blue-300">
                        {user?.currencySymbol}{" "}
                        {(
                          (formData.price || 0) +
                          (formData.extraCharge || 0) +
                          (formData.courierCharge || 0) +
                          (formData.taxAmount || 0)
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            {modalType !== "view" && (
              <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={loadingButton}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700
              text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loadingButton}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition inline-flex items-center gap-2
              ${
                loadingButton
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
                >
                  {loadingButton ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : modalType === "add" ? (
                    "Add Product"
                  ) : (
                    "Update Product"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ================= CATALOG MODAL (APK) ==================== */}
      {/* ========================================================= */}
      {showModalCatalog && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                {modalTypeCatalog === "add"
                  ? "Add New Catalog"
                  : modalTypeCatalog === "edit"
                    ? "Edit Catalog"
                    : "Catalog Details"}
              </h3>

              <button
                onClick={() => setShowModalCatalog(false)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto flex-1 relative">
              {loadingCatalogModel && (
                <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl z-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="mt-3 text-gray-700 dark:text-gray-300 text-sm font-semibold">
                    Loading catalog details...
                  </p>
                </div>
              )}

              {modalTypeCatalog === "view" ? (
                <div className="space-y-4">
                  {[
                    { label: "Catalog Name", value: selectedCatalog?.name },
                    { label: "Catalog Code", value: selectedCatalog?.code },
                    {
                      label: "Description",
                      value: selectedCatalog?.description,
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800"
                    >
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {item.value || "—"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleSubmitCatalog} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Catalog Name
                    </label>
                    <input
                      type="text"
                      value={formDataCatalog.name || ""}
                      onChange={(e) =>
                        setFormDataCatalog({
                          ...formDataCatalog,
                          name: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl text-sm
                  border border-gray-300 dark:border-gray-700
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Catalog Code
                    </label>
                    <input
                      type="text"
                      value={formDataCatalog.code || ""}
                      onChange={(e) =>
                        setFormDataCatalog({
                          ...formDataCatalog,
                          code: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl text-sm
                  border border-gray-300 dark:border-gray-700
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={formDataCatalog.description || ""}
                      onChange={(e) =>
                        setFormDataCatalog({
                          ...formDataCatalog,
                          description: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2.5 rounded-xl text-sm
                  border border-gray-300 dark:border-gray-700
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            {modalTypeCatalog !== "view" && (
              <div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModalCatalog(false)}
                  disabled={loadingCatalogButton}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700
              text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  onClick={handleSubmitCatalog}
                  disabled={loadingCatalogButton}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition inline-flex items-center gap-2
              ${
                loadingCatalogButton
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
                >
                  {loadingCatalogButton ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : modalTypeCatalog === "add" ? (
                    "Add Catalog"
                  ) : (
                    "Update Catalog"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= DELETE MODALS (SAME LOGIC, APK UI) ================= */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                Confirm Delete
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Are you sure you want to delete this product?
              </p>
            </div>

            <div className="px-5 py-4 flex justify-end gap-3">
              <button
                className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700
            text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50"
                onClick={() => setShowDeleteModal(false)}
                disabled={loadingDelete}
              >
                Cancel
              </button>

              <button
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition inline-flex items-center gap-2 disabled:opacity-50"
                onClick={handleDeleteUser}
                disabled={loadingDelete}
              >
                {loadingDelete && (
                  <svg
                    className="animate-spin h-4 w-4 text-white"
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
                      d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z"
                    ></path>
                  </svg>
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteCatalogModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                Confirm Delete
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Are you sure you want to delete this catalog?
              </p>
            </div>

            <div className="px-5 py-4 flex justify-end gap-3">
              <button
                className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700
            text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition disabled:opacity-50"
                onClick={() => setShowDeleteCatalogModal(false)}
                disabled={loadingCatalogDelete}
              >
                Cancel
              </button>

              <button
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition inline-flex items-center gap-2 disabled:opacity-50"
                onClick={handleDeleteCatelog}
                disabled={loadingCatalogDelete}
              >
                {loadingCatalogDelete && (
                  <svg
                    className="animate-spin h-4 w-4 text-white"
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
                      d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8z"
                    ></path>
                  </svg>
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProducManagment;
