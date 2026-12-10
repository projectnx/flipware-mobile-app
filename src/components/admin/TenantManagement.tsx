import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Building2,
  Loader2,
  Mail,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { showError, showSuccess } from "../../services/toast";
import TableSkeleton from "../../services/TableSkeleton";
import TenantSettingsPanel from "./TenantSettingsPanel";
import {
  formatUtcTimestamp,
  getTenantTypeLabel,
  PILOT_TENANT_TYPE_OPTIONS,
  PilotTenantType,
  TenantListItem,
  TenantSettingRecord,
} from "../../types/tenantSettings";

function resolveTenantDisplayName(t: TenantListItem): string {
  return t.orgName || t.companyName || t.name || `Tenant #${t.id}`;
}

function resolveTenantContactName(t: TenantListItem): string {
  const full = `${t.firstName || ""} ${t.lastName || ""}`.trim();
  return full || "N/A";
}

function resolveTenantEmail(t: TenantListItem): string {
  return t.email || t.contactEmail || "N/A";
}

function resolveTenantPhone(t: TenantListItem): string {
  return t.phone || t.contactPhone || "N/A";
}

const INITIAL_CREATE_FORM = {
  orgName: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  tenantType: 1 as PilotTenantType,
  usageLimitDays: "365000",
};

const TenantManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { tenantId: routeTenantId } = useParams<{ tenantId?: string }>();
  const isSuperAdmin =
    user?.SuperAdminMode === true || user?.userRoleName === "SuperAdmin";

  const [tenants, setTenants] = useState<TenantListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [totalCount, setTotalCount] = useState(0);
  const [serverTotalPages, setServerTotalPages] = useState<number | null>(null);

  const [selectedTenant, setSelectedTenant] = useState<TenantListItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const activeDetailReqRef = React.useRef<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(INITIAL_CREATE_FORM);
  const [creatingTenant, setCreatingTenant] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPageNumber(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const fetchTenants = useCallback(async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    try {
      const filters: Record<string, any> = {
        PageNumber: pageNumber,
        PageSize: pageSize,
        SortColumn: sortColumn,
        SortOrder: sortOrder,
      };
      if (debouncedSearch.trim()) {
        filters.Search = debouncedSearch.trim();
      }

      const res = await apiService.getPaginatedTenants(filters);
      const rawData = res?.data;

      let list: TenantListItem[] = [];
      let count = 0;
      if (Array.isArray(rawData?.items)) {
        list = rawData.items;
        count = rawData.totalCount ?? rawData.TotalCount ?? rawData.items.length;
        setServerTotalPages(rawData.totalPages ?? null);
      } else if (Array.isArray(rawData?.data)) {
        list = rawData.data;
        count = rawData.totalCount ?? rawData.TotalCount ?? rawData.data.length;
        setServerTotalPages(rawData.totalPages ?? null);
      } else if (Array.isArray(rawData)) {
        list = rawData;
        count = res?.totalCount ?? res?.TotalCount ?? rawData.length;
        setServerTotalPages(null);
      }

      setTenants(list);
      setTotalCount(count);
    } catch {
      try {
        const res = await apiService.getTenants();
        const raw = Array.isArray(res?.data) ? res.data : [];
        const q = debouncedSearch.trim().toLowerCase();
        const filtered = q
          ? raw.filter((t: TenantListItem) =>
              `${resolveTenantDisplayName(t)} ${t.code || ""} ${resolveTenantEmail(t)} ${t.id}`
                .toLowerCase()
                .includes(q),
            )
          : raw;
        const start = (pageNumber - 1) * pageSize;
        setTenants(filtered.slice(start, start + pageSize));
        setTotalCount(filtered.length);
        setServerTotalPages(null);
      } catch {
        setTenants([]);
        setTotalCount(0);
      }
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, pageNumber, pageSize, debouncedSearch, sortColumn, sortOrder]);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
    setPageNumber(1);
  };

  const loadTenantDetailIfNeeded = useCallback(async (tenantId: number | string, hasSummaryData: boolean) => {
    const reqKey = String(tenantId);
    activeDetailReqRef.current = reqKey;
    if (!hasSummaryData) {
      setDetailLoading(true);
    }
    try {
      const res = await apiService.getTenantById(tenantId);
      if (activeDetailReqRef.current === reqKey && res?.data) {
        setSelectedTenant((prev) => ({ ...(prev || { id: tenantId }), ...res.data }));
      }
    } catch {
      // Keep summary row details if /tenants/{id} fails or omits fields
    } finally {
      if (activeDetailReqRef.current === reqKey) {
        setDetailLoading(false);
      }
    }
  }, []);

  const handleOpenTenantDetails = useCallback(
    (tenant: TenantListItem) => {
      setSelectedTenant(tenant);
      setDetailLoading(false);
      navigate(`/admin/tenants/${tenant.id}`);
      const hasSummary = Boolean(tenant.email || tenant.phone || tenant.firstName || tenant.orgName);
      loadTenantDetailIfNeeded(tenant.id, hasSummary);
    },
    [navigate, loadTenantDetailIfNeeded],
  );

  useEffect(() => {
    if (!routeTenantId) {
      activeDetailReqRef.current = null;
      setDetailLoading(false);
      setSelectedTenant(null);
      return;
    }
    if (!isSuperAdmin) return;
    if (selectedTenant && String(selectedTenant.id) === String(routeTenantId)) {
      return;
    }
    const existing = tenants.find((t) => String(t.id) === String(routeTenantId));
    if (existing) {
      setSelectedTenant(existing);
      loadTenantDetailIfNeeded(routeTenantId, Boolean(existing.email || existing.phone || existing.firstName));
    } else {
      setSelectedTenant({ id: routeTenantId });
      loadTenantDetailIfNeeded(routeTenantId, false);
    }
  }, [routeTenantId, isSuperAdmin, tenants, selectedTenant, loadTenantDetailIfNeeded]);

  const handleSettingUpdated = useCallback(
    (active: TenantSettingRecord | null) => {
      if (!selectedTenant) return;
      setTenants((prev) =>
        prev.map((row) =>
          String(row.id) === String(selectedTenant.id)
            ? {
                ...row,
                tenantType: active?.tenantType ?? null,
                usageLimitDays: active?.usageLimitDays ?? null,
                expiryDate: active?.expiryDate ?? null,
              }
            : row,
        ),
      );
    },
    [selectedTenant],
  );

  const closeDetailModal = useCallback(() => {
    setSelectedTenant(null);
    if (routeTenantId) {
      navigate("/admin/tenants");
    }
  }, [navigate, routeTenantId]);

  const handleOpenCreateModal = useCallback(() => {
    setCreateForm(INITIAL_CREATE_FORM);
    setCreateError(null);
    setShowCreateModal(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    if (creatingTenant) return;
    setShowCreateModal(false);
    setCreateError(null);
  }, [creatingTenant]);

  const handleCreateTenantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const orgName = createForm.orgName.trim();
    const firstName = createForm.firstName.trim();
    const lastName = createForm.lastName.trim();
    const email = createForm.email.trim();
    const phone = createForm.phone.trim();
    const tenantType = Number(createForm.tenantType) as PilotTenantType;
    const usageLimitDays = Number(createForm.usageLimitDays);

    if (!orgName || !firstName || !lastName || !email || !phone) {
      setCreateError("Please fill in all required tenant and contact fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCreateError("Please enter a valid email address.");
      return;
    }
    if (tenantType !== 1 && tenantType !== 3) {
      setCreateError("Tenant Type must be Owner (1) or Partner (3).");
      return;
    }
    if (!Number.isInteger(usageLimitDays) || usageLimitDays < 1) {
      setCreateError("Usage Limit Days must be a positive whole number.");
      return;
    }

    setCreatingTenant(true);
    try {
      const res = await apiService.createPilotTenant({
        orgName,
        firstName,
        lastName,
        email,
        phone,
        tenantType,
        usageLimitDays,
      });
      showSuccess(res?.message || "Tenant created successfully.");
      setShowCreateModal(false);
      setCreateForm(INITIAL_CREATE_FORM);
      if (pageNumber !== 1) {
        setPageNumber(1);
      } else {
        await fetchTenants();
      }
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || "Failed to create tenant.";
      setCreateError(msg);
      showError(msg);
    } finally {
      setCreatingTenant(false);
    }
  };

  useEffect(() => {
    if (!selectedTenant && !showCreateModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showCreateModal) closeCreateModal();
        else if (selectedTenant) closeDetailModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedTenant, showCreateModal, closeDetailModal, closeCreateModal]);

  if (!isSuperAdmin) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-800 p-6 sm:p-8 text-center max-w-lg mx-auto mt-6 sm:mt-10">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          403 — Super Admin Access Required
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
          Tenant governance and usage settings can only be viewed or modified by authenticated Super Admin users.
        </p>
      </div>
    );
  }

  const totalPages = Math.max(1, serverTotalPages ?? Math.ceil(totalCount / pageSize));

  const getStatusBadge = (isActive?: boolean | null) => {
    if (isActive === true) {
      return (
        <span className="px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
          Active
        </span>
      );
    }
    if (isActive === false) {
      return (
        <span className="px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
          Inactive
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300">
        Unset
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Tenant Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Manage tenants, access governance, and time-bound usage settings
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white px-4 py-2.5 sm:py-2 rounded-xl sm:rounded-lg inline-flex items-center justify-center self-stretch sm:self-auto text-sm font-medium shadow-sm transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Tenant
        </button>
      </div>

      {/* Filters & List */}
      {loading ? (
        <div className="mt-4">
          <TableSkeleton rows={7} columns={7} />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          {/* Search Bar */}
          <div className="p-3.5 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search tenant..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-2 dark:text-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl sm:rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {tenants.length > 0 ? (
            <>
              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-800">
                {tenants.map((tenant) => (
                  <div
                    key={tenant.id}
                    onClick={() => handleOpenTenantDetails(tenant)}
                    className="p-4 space-y-2.5 active:bg-gray-50 dark:active:bg-gray-800/70 transition cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                            {tenant.code || `#${tenant.id}`}
                          </span>
                          {getStatusBadge(tenant.isActive)}
                          {tenant.tenantType ? (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                              {getTenantTypeLabel(tenant.tenantType)}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mt-1 truncate">
                          {resolveTenantDisplayName(tenant)}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenTenantDetails(tenant);
                        }}
                        aria-label="Tenant Settings"
                        className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 shrink-0"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-1 text-xs text-gray-600 dark:text-gray-300">
                      <div className="truncate">
                        <span className="text-gray-400">Contact: </span>
                        {resolveTenantContactName(tenant)}
                      </div>
                      <div className="truncate">
                        <span className="text-gray-400">Email: </span>
                        {resolveTenantEmail(tenant)}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate">
                          <span className="text-gray-400">Phone: </span>
                          {resolveTenantPhone(tenant)}
                        </span>
                        <span className="text-[11px] text-gray-500 dark:text-gray-400 shrink-0">
                          {tenant.accountProviderName || "App"}
                        </span>
                      </div>
                      {tenant.expiryDate && (
                        <div className="text-[11px] text-blue-600 dark:text-blue-400">
                          Expires: {formatUtcTimestamp(tenant.expiryDate)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      {[
                        { key: "code", label: "Code" },
                        { key: "orgName", label: "Organization Name" },
                        { key: "firstName", label: "Contact Name" },
                        { key: "email", label: "Email" },
                        { key: "phone", label: "Phone" },
                        { key: "accountProviderName", label: "Provider" },
                        { key: "isActive", label: "Status" },
                      ].map((col) => (
                        <th
                          key={col.key}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer select-none"
                          onClick={() => handleSort(col.key)}
                        >
                          {col.label}
                          {sortColumn === col.key && (
                            <span className="ml-1">
                              {sortOrder === "asc" ? "▲" : "▼"}
                            </span>
                          )}
                        </th>
                      ))}
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {tenants.map((tenant) => (
                      <tr
                        key={tenant.id}
                        onClick={() => handleOpenTenantDetails(tenant)}
                        className="hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 font-mono">
                          {tenant.code || `#${tenant.id}`}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {resolveTenantDisplayName(tenant)}
                          </div>
                          {tenant.tenantType ? (
                            <div className="text-xs text-blue-600 dark:text-blue-400">
                              {getTenantTypeLabel(tenant.tenantType)}
                              {tenant.expiryDate
                                ? ` • ${formatUtcTimestamp(tenant.expiryDate)}`
                                : ""}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {resolveTenantContactName(tenant)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {resolveTenantEmail(tenant)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {resolveTenantPhone(tenant)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                          {tenant.accountProviderName || "App"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getStatusBadge(tenant.isActive)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenTenantDetails(tenant);
                            }}
                            title="Tenant Settings"
                            className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-gray-500 dark:text-gray-400">
              <Building2 className="w-6 h-6 mb-2" />
              <p className="text-sm">No Tenant found</p>
            </div>
          )}

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 sm:px-6">
            <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
              Showing{" "}
              <span className="font-medium">
                {totalCount === 0 ? 0 : (pageNumber - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium">
                {Math.min(pageNumber * pageSize, totalCount)}
              </span>{" "}
              of <span className="font-medium">{totalCount}</span> results
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={pageNumber === 1}
                className="inline-flex items-center px-3 py-1 rounded-md border text-xs sm:text-sm font-medium border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(Math.max(0, pageNumber - 2), pageNumber + 2)
                .map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPageNumber(num)}
                    className={`px-3 py-1 rounded-md text-xs sm:text-sm font-medium ${
                      pageNumber === num
                        ? "bg-blue-600 text-white"
                        : "bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                    }`}
                  >
                    {num}
                  </button>
                ))}

              <button
                type="button"
                onClick={() =>
                  setPageNumber((prev) => (prev < totalPages ? prev + 1 : prev))
                }
                disabled={pageNumber >= totalPages}
                className="inline-flex items-center px-3 py-1 rounded-md border text-xs sm:text-sm font-medium border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                Next
              </button>

              <select
                value={pageSize}
                onChange={(e) => {
                  setPageNumber(1);
                  setPageSize(Number(e.target.value));
                }}
                className="px-2.5 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md text-xs sm:text-sm dark:text-white dark:bg-gray-800"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Tenant Details & Settings Modal */}
      {selectedTenant && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
          onClick={closeDetailModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Tenant details for ${resolveTenantDisplayName(selectedTenant)}`}
            className="bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:w-11/12 md:w-4/5 lg:w-3/4 max-w-5xl max-h-[90dvh] flex flex-col relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
              <div className="min-w-0 pr-3">
                <h3 className="text-base sm:text-xl font-semibold text-gray-900 dark:text-white truncate">
                  Tenant Details — {resolveTenantDisplayName(selectedTenant)}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                  ID #{selectedTenant.id}
                  {selectedTenant.code ? ` • Code: ${selectedTenant.code}` : ""}
                  {selectedTenant.accountProviderName
                    ? ` • Provider: ${selectedTenant.accountProviderName}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                aria-label="Close modal"
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors text-2xl leading-none shrink-0"
              >
                ×
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
              {/* Tenant Info Card */}
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <h4 className="font-medium text-sm sm:text-base text-gray-900 dark:text-white mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">
                  Organization &amp; Contact Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-sm text-gray-700 dark:text-gray-300">
                  <div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 block">
                      Primary Contact
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {detailLoading && !selectedTenant.firstName && !selectedTenant.lastName
                        ? "Loading..."
                        : resolveTenantContactName(selectedTenant)}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Mail className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        Email
                      </span>
                      <span className="font-medium break-all">
                        {detailLoading && !selectedTenant.email && !selectedTenant.contactEmail
                          ? "Loading..."
                          : resolveTenantEmail(selectedTenant)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        Phone
                      </span>
                      <span className="font-medium">
                        {detailLoading && !selectedTenant.phone && !selectedTenant.contactPhone
                          ? "Loading..."
                          : resolveTenantPhone(selectedTenant)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        Account Status
                      </span>
                      <div className="mt-0.5">{getStatusBadge(selectedTenant.isActive)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tenant Settings & Usage Governance Section */}
              <TenantSettingsPanel
                tenantId={selectedTenant.id}
                tenantName={resolveTenantDisplayName(selectedTenant)}
                onUpdated={handleSettingUpdated}
              />
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-end">
              <button
                type="button"
                onClick={closeDetailModal}
                className="w-full sm:w-auto px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Pilot Tenant Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
          onClick={closeCreateModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create Tenant"
            className="bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] flex flex-col relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <div className="min-w-0 pr-3">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                  Create Tenant
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Onboard a pilot tenant with Owner or Partner classification and usage limit
                </p>
              </div>
              <button
                type="button"
                onClick={closeCreateModal}
                disabled={creatingTenant}
                aria-label="Close create tenant modal"
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors text-2xl leading-none disabled:opacity-50 shrink-0"
              >
                ×
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleCreateTenantSubmit} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {createError && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-start gap-2 text-sm text-red-700 dark:text-red-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{createError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.orgName}
                    onChange={(e) =>
                      setCreateForm((prev) => ({ ...prev, orgName: e.target.value }))
                    }
                    placeholder="e.g. Acme Operations Pvt. Ltd."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={createForm.firstName}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, firstName: e.target.value }))
                      }
                      placeholder="First name"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={createForm.lastName}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, lastName: e.target.value }))
                      }
                      placeholder="Last name"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={createForm.email}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="user@example.com"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={createForm.phone}
                      onChange={(e) =>
                        setCreateForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+27 11 555 0100"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pilot-tenant-type"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Tenant Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="pilot-tenant-type"
                      value={createForm.tenantType}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          tenantType: Number(e.target.value) as PilotTenantType,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      {PILOT_TENANT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {
                        PILOT_TENANT_TYPE_OPTIONS.find(
                          (o) => o.value === Number(createForm.tenantType),
                        )?.description
                      }
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="pilot-usage-limit-days"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Usage Limit (Days) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="pilot-usage-limit-days"
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={createForm.usageLimitDays}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          usageLimitDays: e.target.value,
                        }))
                      }
                      placeholder="365000"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Access window duration in days from creation (e.g. 30, 365, or 365000).
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 sm:px-6 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={creatingTenant}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingTenant}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50 shadow-sm"
                >
                  {creatingTenant && <Loader2 className="w-4 h-4 animate-spin" />}
                  {creatingTenant ? "Creating..." : "Create Tenant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantManagement;
