import React, { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  MapPin,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  LucideMapPinned,
  Building2,
  Briefcase,
  Users,
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import ViewLocationModal from "../Model/MapViewLocationModel";
import LocationPickerModal from "../Model/MaplocationModel";
import ModuleStatsTabs from "../../pages/ModulePage";
import { useAuth } from "../../contexts/AuthContext";
import TableSkeleton from "../../services/TableSkeleton";

const BranchManagement = () => {
  const [branches, setBranches] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit" | "view">("add");
  const [selectedBranch, setSelectedBranch] = useState<any>(null);
  const [loadingModal, setLoadingModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [branchAdmin, setBranchAdmin] = useState(null);
  const [branchManager, setBranchManager] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [branchToDelete, setBranchToDelete] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [operatingHoursFilter, setOperatingHoursFilter] = useState<number | "">("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [hours, setHoures] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const { user, isLoading } = useAuth();

  const [formData, setFormData] = useState({
    branchName: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "",
    email: "",
    phone: "",
    managerUserId: "",
    adminStaffUserId: "",
    latitude: "",
    longitude: "",
    operatingHours: 1,
    isActive: true,
  });

  /* ================= FETCH ================= */
  const getBranches = async () => {
    setLoading(true);
    try {
      const filters: any = {};
      if (searchTerm) filters.Search = searchTerm.trim();
      if (operatingHoursFilter) filters.OperatingHours = operatingHoursFilter;
      if (pageNumber) filters.PageNumber = pageNumber;
      if (pageSize) filters.PageSize = pageSize;
      if (sortColumn) filters.SortColumn = sortColumn;
      if (sortOrder) filters.SortOrder = sortOrder;

      const response = await apiService.getBranches(filters);
      setBranches(response?.data?.items || []);
      // optionally set total count for pagination
      setTotalCount(response?.data?.totalCount || 0);
      return response;
    } catch (err) {
      return null;
    } finally {
      setLoading(false);
    }
  };


  const confirmDeleteBranch = async () => {
    if (!branchToDelete) return;

    setDeleting(true);
    try {
      await apiService.deleteBranches(branchToDelete.id);
      showSuccess("Branch deleted successfully");
      getBranches(); // Refresh the list
      setDeleteModalOpen(false);
    } catch {
      showError("Failed to delete branch");
    } finally {
      setDeleting(false);
    }
  };

  const getBranchAdmin = async () => {
    try {
      const res = await apiService.getUserByRoles(16);
      setBranchAdmin(res || []);
    } catch {
      return null
    }
  };

  const getHour = async () => {
    try {
      const res = await apiService.getOperationHour();
      setHoures(res || []);
    } catch {
      return null

    }
  };

  const getBranchManager = async () => {
    try {
      const res = await apiService.getUserByRoles(17);
      setBranchManager(res || []);
    } catch {
      return null
    }
  };

  useEffect(() => {
    getBranches();
  }, [searchTerm, operatingHoursFilter, pageNumber, pageSize, sortColumn, sortOrder]);


  useEffect(() => {
    getBranchManager();
    getBranchAdmin();
    getHour()
  }, []);

  /* ================= HANDLERS ================= */
  const openAdd = () => {
    setModalType("add");
    setSelectedBranch(null);
    setFormData({
      branchName: "",
      address: "",
      city: "",
      state: "",
      country: "",
      pinCode: "",
      email: "",
      phone: "",
      managerUserId: "",
      adminStaffUserId: "",
      latitude: "",
      longitude: "",
      operatingHours: 1,
      isActive: true,
    });
    setShowModal(true);
  };

  const openEdit = async (branch: any) => {
    setModalType("edit");
    setShowModal(true);
    setLoadingModal(true);
    try {
      const res = await apiService.getBranchById(branch.id);
      setFormData(res.data);
      setSelectedBranch(res.data);
    } finally {
      setLoadingModal(false);
    }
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
    if (!formData.latitude || !formData.longitude) return;

    const controller = new AbortController();

    fetch(
      `https://photon.komoot.io/reverse?lat=${formData.latitude}&lon=${formData.longitude}`

    )
      .then((res) => res.json())
      .then((data) => {
        const address = data?.address || {};

        setFormData((prev) => ({
          ...prev,
          address: data.display_name || "",
          city: address.city || address.town || address.village || "",
          state: address.state || "",
          country: address.country || "",
          pinCode: address.postcode || "",
        }));
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.log("Unable to fetch address");
        }
      });

    return () => controller.abort();
  }, [formData.latitude, formData.longitude]);

  const openView = async (branch: any) => {
    setModalType("view");
    setShowModal(true);
    setLoadingModal(true);
    try {
      const res = await apiService.getBranchById(branch.id);
      setSelectedBranch(res.data);

    } finally {
      setLoadingModal(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingModal(true);
    try {
      let response;

      if (modalType === "add") {
        response = await apiService.CreateBranch(formData);
      } else {
        response = await apiService.updateBranch(selectedBranch.id, formData);
      }

      // Check backend response structure
      if (response?.isSuccess === false) {
        showError(response.message); // e.g., "Branch name already exists."
      } else {
        showSuccess(
          modalType === "add"
            ? "Branch created successfully"
            : "Branch updated successfully"
        );
        setShowModal(false);
        getBranches();
      }
    } catch (error: any) {
      // Fallback for network or unexpected errors
      showError(error.response?.data?.message || "Failed to save branch");
    } finally {
      setLoadingModal(false);
    }
  };

  const getStatusBadge = (active: boolean) =>
    active ? (
      <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs">
        <CheckCircle className="w-3 h-3 mr-1" /> Active
      </span>
    ) : (
      <span className="inline-flex items-center px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs">
        <XCircle className="w-3 h-3 mr-1" /> Inactive
      </span>
    );

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 sm:p-6">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40
          border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0"
          >
            <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Branch Management
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">
              Manage company branches
            </p>
          </div>
        </div>

        {user?.userRoleName !== "BranchAdmin" &&
          user?.userRoleName !== "BranchManager" && (
            <button
              onClick={openAdd}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl
            bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold
            shadow-sm transition active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              Add Branch
            </button>
          )}
      </div>

      {/* Stats */}
      <div className="mt-5">
        <ModuleStatsTabs moduleId={1} />
      </div>

      {/* ================= TABLE ================= */}
      <div className="mt-4">
        {loading ? (
          <TableSkeleton rows={6} columns={7} />
        ) : (
          <div
            className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60
          bg-white/80 dark:bg-gray-900/60 backdrop-blur-xl shadow-sm overflow-hidden"
          >
            {/* Filters */}
            <div className="p-4 border-b border-gray-200/70 dark:border-gray-800/60">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                {/* Search */}
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search branch name, city, email..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl
                    border border-gray-200 dark:border-gray-800
                    bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white
                    focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                {/* Hours Filter */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl
                  border border-gray-200 dark:border-gray-800
                  bg-gray-50 dark:bg-gray-900"
                  >
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Hours
                    </span>
                    <select
                      value={operatingHoursFilter}
                      onChange={(e) =>
                        setOperatingHoursFilter(Number(e.target.value) || "")
                      }
                      className="bg-transparent text-sm text-gray-800 dark:text-white outline-none"
                    >
                      <option value="">All</option>
                      {hours?.map((h) => (
                        <option key={h} value={h?.id}>
                          {h?.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            {/* ================= LIST ================= */}
            <div className="w-full">
              {/* ============ MOBILE CARDS ============ */}
              <div className="block lg:hidden">
                {branches?.length > 0 ? (
                  <div className="p-3 space-y-3">
                    {branches.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60
            bg-white dark:bg-gray-950 shadow-sm overflow-hidden"
                      >
                        {/* Top */}
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            {/* Left */}
                            <div className="flex items-start gap-3 min-w-0">
                              <div
                                className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40
                    border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0"
                              >
                                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                  {b.branchName}
                                </p>

                                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1 truncate">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">
                                    {b.city}, {b.state}
                                  </span>
                                </p>
                              </div>
                            </div>

                            {/* Status */}
                            <div className="shrink-0">{getStatusBadge(b.isActive)}</div>
                          </div>

                          {/* Contact */}
                          <div className="mt-4 grid grid-cols-1 gap-2">
                            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 truncate">
                              <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                              <span className="truncate">{b.email || "N/A"}</span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 truncate">
                              <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                              <span className="truncate">{b.phone || "N/A"}</span>
                            </div>
                          </div>

                          {/* Small chips */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            <span
                              className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold
                  bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-800"
                            >
                              ⏰ {b.operatingHours ? `${b.operatingHours} Hour` : "N/A"}
                            </span>

                            <span
                              className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold
                  bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900"
                            >
                              📍 Pin: {b.pinCode || "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* Bottom Action Bar */}
                        <div
                          className="px-4 py-3 border-t border-gray-100 dark:border-gray-800
              bg-white dark:bg-gray-950 flex items-center justify-between"
                        >
                          {/* Left small button */}
                          <button
                            onClick={() => setIsViewOpen(true)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl
                bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800
                text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                          >
                            <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                            
                          </button>

                          {/* Right actions */}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => openView(b)}
                              className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40
                  text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition"
                              title="View"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {user?.userRoleName !== "BranchManager" && (
                              <button
                                onClick={() => openEdit(b)}
                                className="p-2 rounded-xl bg-green-50 dark:bg-green-950/40
                    text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-950/60 transition"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}

                            <button
                              className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40
                  text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition"
                              title="Jobs"
                            >
                              <Briefcase className="w-4 h-4" />
                            </button>

                            <button
                              className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40
                  text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-950/60 transition"
                              title="Clients"
                            >
                              <Users className="w-4 h-4" />
                            </button>

                            <button
                              className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/40
                  text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-950/60 transition"
                              title="Vendors"
                            >
                              <Building2 className="w-4 h-4" />
                            </button>

                            {user?.userRoleName !== "BranchAdmin" &&
                              user?.userRoleName !== "BranchManager" && (
                                <button
                                  onClick={() => {
                                    setBranchToDelete(b);
                                    setDeleteModalOpen(true);
                                  }}
                                  className="p-2 rounded-xl bg-red-50 dark:bg-red-950/40
                      text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/60 transition"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-14 text-gray-500 dark:text-gray-400">
                    <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center mb-3">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium">No Branch found</p>
                    <p className="text-xs mt-1">Try changing filters or add a new branch.</p>
                  </div>
                )}
              </div>

              
            </div>


            {/* Pagination */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200/70 dark:border-gray-800/60 bg-white dark:bg-gray-950 px-4 py-3">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Showing{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {(pageNumber - 1) * pageSize + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {Math.min(pageNumber * pageSize, totalCount)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {totalCount}
                </span>{" "}
                results
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                  disabled={pageNumber === 1}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900
                text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800
                disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Prev
                </button>

                {Array.from(
                  { length: Math.ceil(totalCount / pageSize) },
                  (_, i) => i + 1
                )
                  .slice(Math.max(0, pageNumber - 3), pageNumber + 2)
                  .map((num) => (
                    <button
                      key={num}
                      onClick={() => setPageNumber(num)}
                      className={`px-3 py-2 rounded-xl text-sm font-semibold transition ${pageNumber === num
                          ? "bg-blue-600 text-white"
                          : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                    >
                      {num}
                    </button>
                  ))}

                <button
                  onClick={() =>
                    setPageNumber((prev) =>
                      prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev
                    )
                  }
                  disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900
                text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800
                disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageNumber(1);
                    setPageSize(Number(e.target.value));
                  }}
                  className="sm:ml-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900
                text-sm text-gray-700 dark:text-gray-200 outline-none"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-3">
          <div className="bg-white dark:bg-gray-950 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden relative">
            {loadingModal && (
              <div className="absolute inset-0 bg-white/70 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                  <p className="text-gray-700 dark:text-gray-200 text-sm font-medium">
                    Loading branch details...
                  </p>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                    {modalType === "add"
                      ? "Add Branch"
                      : modalType === "edit"
                        ? "Edit Branch"
                        : "Branch Details"}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Fill details carefully for accurate mapping & operations.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="w-10 h-10 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950
                flex items-center justify-center text-gray-500 hover:text-gray-900 dark:hover:text-white transition"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* VIEW */}
              {modalType === "view" && selectedBranch ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                        Branch Information
                      </h4>
                      <div className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Branch Code:
                          </span>{" "}
                          <span className="font-semibold">
                            {selectedBranch?.branchCode}
                          </span>
                        </p>
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Branch Name:
                          </span>{" "}
                          <span className="font-semibold">
                            {selectedBranch?.branchName}
                          </span>
                        </p>
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Email:
                          </span>{" "}
                          {selectedBranch?.email}
                        </p>
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Phone:
                          </span>{" "}
                          {selectedBranch?.phone}
                        </p>
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Pin Code:
                          </span>{" "}
                          {selectedBranch?.pinCode}
                        </p>

                        <div className="pt-2">
                          <span className="text-gray-500 dark:text-gray-400">
                            Status:
                          </span>{" "}
                          <span
                            className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${selectedBranch?.isActive
                                ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                                : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                              }`}
                          >
                            {selectedBranch?.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                        Management
                      </h4>
                      <div className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Manager:
                          </span>{" "}
                          {selectedBranch?.managerName || "N/A"}
                        </p>
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Admin Staff:
                          </span>{" "}
                          {selectedBranch?.adminStaffName || "N/A"}
                        </p>
                        <p>
                          <span className="text-gray-500 dark:text-gray-400">
                            Operating Hours:
                          </span>{" "}
                          {selectedBranch?.operatingHours
                            ? `${selectedBranch?.operatingHours} Hour`
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                      Address
                    </h4>

                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => setIsViewOpen(true)}
                        className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0"
                        title="View on map"
                      >
                        <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                      </button>

                      <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                        {selectedBranch?.address || "—"}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                /* ADD / EDIT FORM */
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Branch Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Branch Name
                      </label>
                      <input
                        type="text"
                        value={formData.branchName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            branchName: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Operating Hours */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Operating Hours
                      </label>
                      <select
                        value={formData.operatingHours}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            operatingHours: Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Hours</option>
                        {hours?.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Latitude */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={formData.latitude}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            latitude: Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Longitude */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Longitude
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          step="0.000001"
                          disabled
                          value={formData.longitude}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                        bg-gray-100 dark:bg-gray-900 text-gray-500 dark:text-gray-400 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setModalOpen(true)}
                          className="w-12 h-12 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950
                        flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                          title="Pick location"
                        >
                          <LucideMapPinned className="h-5 w-5 text-blue-600 dark:text-blue-300" />
                        </button>
                      </div>
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        State
                      </label>
                      <input
                        type="text"
                        value={formData.state}
                        onChange={(e) =>
                          setFormData({ ...formData, state: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Country */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        value={formData.country}
                        onChange={(e) =>
                          setFormData({ ...formData, country: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Pin Code */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Pin Code
                      </label>
                      <input
                        type="text"
                        value={formData.pinCode}
                        onChange={(e) =>
                          setFormData({ ...formData, pinCode: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Address */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Address
                      </label>
                      <textarea
                        rows={2}
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Manager */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Manager User
                      </label>
                      <select
                        value={formData.managerUserId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            managerUserId: Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Manager</option>
                        {branchManager?.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Admin */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                        Admin Staff
                      </label>
                      <select
                        value={formData.adminStaffUserId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            adminStaffUserId: Number(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none
                      focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Admin</option>
                        {branchAdmin?.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Active */}
                    <div className="md:col-span-2 flex items-center gap-3 pt-2">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            isActive: e.target.checked,
                          })
                        }
                        className="w-4 h-4"
                      />
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                        Active Branch
                      </span>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 sticky bottom-0 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-800
              bg-white dark:bg-gray-900 text-sm font-semibold text-gray-700 dark:text-gray-200
              hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                Close
              </button>

              {modalType !== "view" && (
                <button
                  type="submit"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white
                text-sm font-semibold shadow-sm transition active:scale-[0.98]"
                >
                  {modalType === "add" ? "Save" : "Update"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= DELETE MODAL ================= */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm p-3 sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-950 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-md max-h-[90dvh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Delete Branch
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                This action cannot be undone.
              </p>
            </div>

            <div className="px-6 py-5">
              <p className="text-sm text-gray-700 dark:text-gray-200">
                Are you sure you want to delete{" "}
                <span className="font-semibold">{branchToDelete?.branchName}</span>?
              </p>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-5 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-800
              bg-white dark:bg-gray-900 text-sm font-semibold text-gray-700 dark:text-gray-200
              hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteBranch}
                disabled={deleting}
                className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white
              text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Existing Modals */}
      <LocationPickerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelect={(pos) => {
          setSelectedLocation(pos);
          setModalOpen(false);
        }}
        serviceRadius={20000}
      />

      <ViewLocationModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        latitude={Number(selectedBranch?.latitude)}
        longitude={Number(selectedBranch?.longitude)}
        serviceRadius={Number(selectedBranch?.serviceRange * 1000) || 20000}
      />
    </div>
  );

};

export default BranchManagement;
