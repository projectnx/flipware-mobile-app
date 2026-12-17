import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import {
  Calendar,
  CalendarDays,
  Clock,
  Filter,
  MapPin,
  RefreshCw,
  AlertTriangle,
  User,
  Building2,
  ChevronDown,
  ChevronUp,
  XCircle,
  Eye,
  CheckCircle,
  Layers,
} from "lucide-react";
import { apiService } from "../../services/api";
import {
  DayPlannerPeriod,
  DayPlannerJobItem,
  DayPlannerResponseData,
} from "../../types/dayPlanner";
import SearchControl from "../Model/SearchControl";

// Leaflet priority marker icons
const criticalIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28],
});

const highIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/orange-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28],
});

const mediumIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28],
});

const lowIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28],
});

const defaultIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28],
});

const getIconByPriority = (priority?: string) => {
  switch (priority) {
    case "Critical":
      return criticalIcon;
    case "High":
      return highIcon;
    case "Medium":
      return mediumIcon;
    case "Low":
      return lowIcon;
    default:
      return defaultIcon;
  }
};

const FixMapResize = ({ loading }: { loading: boolean }) => {
  const map = useMap();
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        map.invalidateSize();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [loading, map]);
  return null;
};

// Helper component to center map on markers
const MapBoundsFitter = ({
  markers,
  shouldFit,
  onFitted,
}: {
  markers: Array<{ lat: number; lng: number }>;
  shouldFit: boolean;
  onFitted: () => void;
}) => {
  const map = useMap();

  useEffect(() => {
    if (shouldFit && markers.length > 0) {
      try {
        const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
        }
      } catch (err) {
        console.error("Error fitting bounds:", err);
      } finally {
        onFitted();
      }
    }
  }, [shouldFit, markers, map, onFitted]);

  return null;
};

// Format local date to yyyy-MM-dd
const getTodayStr = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

interface DayPlannerMapProps {
  userRole?: string;
  initialVendorId?: number | string;
  hideVendorFilter?: boolean;
  className?: string;
}

export const DayPlannerMap: React.FC<DayPlannerMapProps> = ({
  userRole = "SuperAdmin",
  initialVendorId,
  hideVendorFilter = false,
  className = "",
}) => {
  // Filters
  const [period, setPeriod] = useState<number>(DayPlannerPeriod.Today);
  const [date, setDate] = useState<string>(getTodayStr());
  const [startDate, setStartDate] = useState<string>(getTodayStr());
  const [endDate, setEndDate] = useState<string>(getTodayStr());
  const [vendorId, setVendorId] = useState<string>(
    initialVendorId ? String(initialVendorId) : ""
  );
  const [fieldAgentId, setFieldAgentId] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");

  // Data & State
  const [jobs, setJobs] = useState<DayPlannerJobItem[]>([]);
  const [meta, setMeta] = useState<DayPlannerResponseData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Dropdown options
  const [vendors, setVendors] = useState<any[]>([]);
  const [fieldAgents, setFieldAgents] = useState<any[]>([]);
  const [priorities, setPriorities] = useState<any[]>([]);

  // UI state
  const [showUnmappedDrawer, setShowUnmappedDrawer] = useState<boolean>(false);
  const [shouldAutoFit, setShouldAutoFit] = useState<boolean>(false);

  // Role detection
  const isSuperOrTenant =
    userRole === "SuperAdmin" ||
    userRole === "TenantAdmin" ||
    (!hideVendorFilter && !initialVendorId);

  // 1. Fetch initial Vendors list (for SuperAdmin/TenantAdmin)
  useEffect(() => {
    if (isSuperOrTenant) {
      const fetchVendors = async () => {
        try {
          const res = await apiService.getVendors();
          const list = res?.data?.items || res?.data || [];
          setVendors(Array.isArray(list) ? list : []);
        } catch (err) {
          console.error("Failed to load vendors:", err);
        }
      };
      fetchVendors();
    }
  }, [isSuperOrTenant]);

  // 2. Fetch Priorities list
  useEffect(() => {
    const fetchPriorities = async () => {
      try {
        const res = await apiService.getJobpriorities();
        const list = Array.isArray(res) ? res : res?.data || [];
        setPriorities(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Failed to load priorities:", err);
      }
    };
    fetchPriorities();
  }, []);

  // 3. Fetch Field Agents when VendorId changes or initially
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const targetVendor = vendorId || initialVendorId;
        if (targetVendor) {
          const res = await apiService.getUserByVendorId(targetVendor);
          const list = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];
          setFieldAgents(list);
        } else {
          // All vendors or no specific vendor selected
          const res = await apiService.getUsers({ pageSize: 100 });
          const list =
            res?.data?.items ||
            res?.data ||
            (Array.isArray(res) ? res : []);
          setFieldAgents(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error("Failed to load field agents:", err);
        setFieldAgents([]);
      }
    };
    fetchAgents();
  }, [vendorId, initialVendorId]);

  // 4. Fetch Day Planner Jobs
  const fetchDayPlanner = async () => {
    setLoading(true);
    setError(null);

    try {
      const filterParams: any = {
        Period: Number(period),
      };

      if (Number(period) === DayPlannerPeriod.Date) {
        if (!date) {
          setError("Please select a date for the specific date filter.");
          setLoading(false);
          return;
        }
        filterParams.Date = date;
      } else if (Number(period) === DayPlannerPeriod.DateRange) {
        if (!startDate || !endDate) {
          setError("Please select both start and end dates.");
          setLoading(false);
          return;
        }
        filterParams.StartDate = startDate;
        filterParams.EndDate = endDate;
      }

      if (vendorId) {
        filterParams.VendorId = vendorId;
      }

      if (fieldAgentId) {
        filterParams.FieldAgentId = fieldAgentId;
      }

      const res = await apiService.getDayPlannerJobs(filterParams);

      if (res && res.isSuccess === false) {
        setError(res.message || "Failed to load Day Planner jobs.");
        setJobs([]);
        setMeta(null);
      } else if (res && res.data) {
        setJobs(Array.isArray(res.data.items) ? res.data.items : []);
        setMeta(res.data);
        setShouldAutoFit(true);
      } else if (Array.isArray(res)) {
        setJobs(res);
        setMeta(null);
        setShouldAutoFit(true);
      } else {
        setJobs([]);
        setMeta(null);
      }
    } catch (err: any) {
      console.error("Error fetching Day Planner:", err);
      setError(err?.message || "Failed to load Day Planner jobs from server.");
      setJobs([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch when period, dates, vendor, or agent changes
  useEffect(() => {
    fetchDayPlanner();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, date, startDate, endDate, vendorId, fieldAgentId]);

  // Helper for coordinate parsing & validation
  const parseCoord = (val: any): number | null => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "number" ? val : parseFloat(String(val).trim());
    return isNaN(num) ? null : num;
  };

  const isValidCoord = (lat: number | null, lng: number | null): boolean => {
    if (lat === null || lng === null) return false;
    // Skip 0,0 (empty / null-island coordinates)
    if (lat === 0 && lng === 0) return false;
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  };

  // Filter jobs by priority and separate valid mapped vs unmapped jobs
  const { validMapJobs, unmappedJobs, priorityFilteredCount } = useMemo(() => {
    let filtered = jobs || [];

    if (priorityFilter) {
      const selectedPriority = priorities.find(
        (p: any) => String(p.id) === String(priorityFilter)
      );
      const priName = selectedPriority?.name?.toLowerCase();
      filtered = filtered.filter(
        (job: any) =>
          String(job.priorityId) === String(priorityFilter) ||
          (priName && job.priorityName?.toLowerCase() === priName)
      );
    }

    const valid: any[] = [];
    const unmapped: any[] = [];

    for (const job of filtered) {
      const latNum = parseCoord(job.latitude);
      const lngNum = parseCoord(job.longitude);

      if (isValidCoord(latNum, lngNum)) {
        valid.push({
          ...job,
          latNum: latNum!,
          lngNum: lngNum!,
        });
      } else {
        unmapped.push(job);
      }
    }

    return {
      validMapJobs: valid,
      unmappedJobs: unmapped,
      priorityFilteredCount: filtered.length,
    };
  }, [jobs, priorityFilter, priorities]);

  const mapMarkerCoords = useMemo(
    () => validMapJobs.map((j) => ({ lat: j.latNum, lng: j.lngNum })),
    [validMapJobs]
  );

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 mt-6 overflow-hidden transition-colors ${className}`}
    >
      {/* 1. MAP HEADER */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Title & Metadata Badges */}
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              Day Planner - Scheduled Jobs Map
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
            {meta?.startDate && meta?.endDate ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-medium border border-blue-200 dark:border-blue-800">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {meta.startDate} to {meta.endDate}
                </span>
                {meta.timeZone && (
                  <span className="text-blue-500 dark:text-blue-400 font-normal ml-1">
                    ({meta.timeZone})
                  </span>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>Business Date Period</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-medium border border-emerald-200 dark:border-emerald-800">
              <Layers className="w-3.5 h-3.5" />
              <span>{validMapJobs.length} Mapped</span>
            </span>

            {unmappedJobs.length > 0 && (
              <button
                type="button"
                onClick={() => setShowUnmappedDrawer((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-medium border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                title="Click to view jobs without valid coordinates"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>{unmappedJobs.length} Unmapped</span>
                {showUnmappedDrawer ? (
                  <ChevronUp className="w-3 h-3 ml-0.5" />
                ) : (
                  <ChevronDown className="w-3 h-3 ml-0.5" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start lg:self-center">
          {validMapJobs.length > 0 && (
            <button
              type="button"
              onClick={() => setShouldAutoFit(true)}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm flex items-center gap-1"
              title="Fit map view to all job pins"
            >
              <Eye className="w-3.5 h-3.5 text-gray-500" />
              <span>Center Pins</span>
            </button>
          )}

          <button
            type="button"
            onClick={fetchDayPlanner}
            disabled={loading}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. FILTER CONTROLS TOOLBAR */}
      <div className="p-3 bg-gray-50/30 dark:bg-gray-800/40 border-b border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Period Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Period
            </label>
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value={DayPlannerPeriod.Today}>Today</option>
              <option value={DayPlannerPeriod.LastWeek}>Last Week</option>
              <option value={DayPlannerPeriod.ThisWeek}>This Week</option>
              <option value={DayPlannerPeriod.ThisMonth}>This Month</option>
              <option value={DayPlannerPeriod.Date}>Specific Date</option>
              <option value={DayPlannerPeriod.DateRange}>Date Range</option>
            </select>
          </div>

          {/* Conditional Date Pickers */}
          {Number(period) === DayPlannerPeriod.Date && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Date (yyyy-MM-dd)
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
          )}

          {Number(period) === DayPlannerPeriod.DateRange && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </>
          )}

          {/* Vendor Dropdown (For SuperAdmin / TenantAdmin) */}
          {isSuperOrTenant && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Vendor
              </label>
              <select
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 bg-white truncate"
              >
                <option value="">All Vendors</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name || v.vendorName || `Vendor #${v.id}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Field Agent Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Field Agent
            </label>
            <select
              value={fieldAgentId}
              onChange={(e) => setFieldAgentId(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 bg-white truncate"
            >
              <option value="">All Field Agents</option>
              {fieldAgents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name ||
                    `${agent.firstName || ""} ${agent.lastName || ""}`.trim() ||
                    agent.email ||
                    `Agent #${agent.id}`}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Priorities</option>
              {priorities.map((pri) => (
                <option key={pri.id} value={pri.id}>
                  {pri.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. ERROR BANNER */}
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/60 border-b border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDayPlanner}
            className="underline font-semibold text-red-800 dark:text-red-200 ml-3 hover:text-red-950"
          >
            Try Again
          </button>
        </div>
      )}

      {/* 4. UNMAPPED JOBS DRAWER */}
      {showUnmappedDrawer && unmappedJobs.length > 0 && (
        <div className="p-4 bg-amber-50/50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              {unmappedJobs.length} Jobs Without Valid Coordinates (Skipped on
              Map)
            </span>
            <button
              type="button"
              onClick={() => setShowUnmappedDrawer(false)}
              className="text-amber-700 hover:text-amber-900 dark:text-amber-300"
            >
              Close
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto divide-y divide-amber-200 dark:divide-amber-800/50 border border-amber-200 dark:border-amber-800 rounded-lg bg-white dark:bg-gray-800">
            {unmappedJobs.map((job) => (
              <div
                key={job.id}
                className="p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 hover:bg-amber-50/50 dark:hover:bg-gray-700/50"
              >
                <div>
                  <div className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <span>{job.title}</span>
                    <span className="text-[10px] text-gray-400 font-normal">
                      #{job.jobNumber || job.id}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 dark:text-gray-400 flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                    <span>📍 {job.location || "No address provided"}</span>
                    {job.assignedUserName && (
                      <span>👤 {job.assignedUserName}</span>
                    )}
                    {job.vendorName && <span>🏢 {job.vendorName}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-start sm:self-center">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-medium">
                    {job.statusName || "Assigned"}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 font-medium">
                    Missing Lat/Lng
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. MAP CONTAINER */}
      <div className="relative z-0 isolate h-[360px] sm:h-[520px] w-full overflow-hidden">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={2}
          className="h-full w-full dark:bg-slate-900"
        >
          <FixMapResize loading={loading} />
          <MapBoundsFitter
            markers={mapMarkerCoords}
            shouldFit={shouldAutoFit}
            onFitted={() => setShouldAutoFit(false)}
          />

          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          <TileLayer url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />

          <SearchControl />

          {/* Markers with stable id key */}
          {validMapJobs.map((job) => (
            <Marker
              key={job.id}
              position={[job.latNum, job.lngNum]}
              icon={getIconByPriority(job.priorityName)}
            >
              <Popup>
                <div className="w-[240px] sm:w-[290px] max-w-[calc(100vw-4rem)] text-xs font-normal text-gray-800 leading-normal">
                  {/* Header */}
                  <div className="pb-2 border-b border-gray-100">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                        #{job.jobNumber || job.id}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${job.priorityName === "Critical"
                          ? "bg-red-100 text-red-700"
                          : job.priorityName === "High"
                            ? "bg-orange-100 text-orange-700"
                            : job.priorityName === "Medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-700"
                          }`}
                      >
                        {job.priorityName || "Normal"}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-gray-900 mt-1 line-clamp-2">
                      {job.title}
                    </h4>

                    <p className="text-gray-500 text-[11px] mt-1 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span className="truncate">{job.location || "N/A"}</span>
                    </p>
                  </div>

                  {/* Description */}
                  {job.description && (
                    <p className="text-gray-600 text-[11px] line-clamp-2 my-2 bg-gray-50 p-1.5 rounded">
                      {job.description}
                    </p>
                  )}

                  {/* Details Grid */}
                  <div className="space-y-1.5 py-2 text-[11px]">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-blue-500" /> Status
                      </span>
                      <span className="font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                        {job.statusName || "Assigned"}
                      </span>
                    </div>

                    {job.startedAt && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" /> Scheduled
                        </span>
                        <span className="font-medium text-gray-800 truncate max-w-[150px]">
                          {new Date(job.startedAt).toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    )}

                    {job.assignedUserName && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 flex items-center gap-1">
                          <User className="w-3 h-3 text-gray-400" /> Assigned
                        </span>
                        <span className="font-medium text-gray-800 truncate max-w-[150px]">
                          {job.assignedUserName}
                        </span>
                      </div>
                    )}

                    {job.vendorName && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-gray-400" /> Vendor
                        </span>
                        <span className="font-medium text-gray-800 truncate max-w-[150px]">
                          {job.vendorName}
                        </span>
                      </div>
                    )}

                    {(job.clientName || job.customerName) && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">Client</span>
                        <span className="font-medium text-gray-800 truncate max-w-[150px]">
                          {job.clientName || job.customerName}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white/75 dark:bg-black/60 flex flex-col items-center justify-center z-[1000] backdrop-blur-[1px]">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-2.5 text-xs font-semibold text-gray-700 dark:text-gray-200">
              Loading Day Planner jobs...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && validMapJobs.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-[500]">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm px-6 py-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 text-center max-w-sm pointer-events-auto">
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-500 flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-5 h-5" />
              </div>
              <p className="font-bold text-sm text-gray-800 dark:text-gray-200">
                No Mapped Jobs Found
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {jobs.length > 0 && unmappedJobs.length > 0
                  ? `All ${jobs.length} matching jobs lack valid GPS coordinates.`
                  : "No scheduled jobs match the selected period and filters."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 6. MAP FOOTER LEGEND */}
      <div className="p-2.5 bg-gray-50 dark:bg-gray-900/60 border-t border-gray-200 dark:border-gray-700 text-xs flex flex-wrap items-center justify-between gap-3 text-gray-600 dark:text-gray-400">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-gray-700 dark:text-gray-300">
            Priority:
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
            Critical
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
            High
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
            Medium
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
            Low
          </span>
        </div>

        <div className="text-[11px] text-gray-500">
          Showing {validMapJobs.length} pin{validMapJobs.length === 1 ? "" : "s"}
          {meta?.dateField && ` (filtered by ${meta.dateField})`}
        </div>
      </div>
    </div>
  );
};

export default DayPlannerMap;

