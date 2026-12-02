import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import {
  Calendar,
  Clock,
  MapPin,
  RefreshCw,
  AlertTriangle,
  User,
  Building2,
  ChevronDown,
  XCircle,
  CheckCircle,
  FileText,
  FileSpreadsheet,
  Table as TableIcon,
  Map as MapIcon,
  Download,
  ChevronRight,
  Filter,
  Printer,
  Navigation,
  Route as RouteIcon,
  Locate,
  Car,
  ExternalLink,
  Crosshair,
  ChevronUp,
  Layers,
  ListOrdered,
  Sparkles,
  Compass,
  Search,
  X,
  Star,
  Radio,
  Wifi,
  Activity,
} from "lucide-react";
import { toast } from "react-toastify";
import { apiService } from "../services/api";
import {
  DayPlannerPeriod,
  DayPlannerJobItem,
  DayPlannerResponseData,
} from "../types/dayPlanner";
import {
  exportToExcel,
  exportToPdf,
  triggerDownload,
} from "../services/exportUtils";
import { useAuth } from "../contexts/AuthContext";
import {
  onJobProgressChanged,
  onAgentLocationChanged,
  onSignalRReconnected,
  onSignalRStatusChanged,
  getSignalRStatus,
  startSignalRConnection,
  SignalRStatus,
} from "../services/signalRService";

// ── Previous Original Map Marker Icons ───────────────────────────────────────
const criticalIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
});

const highIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/orange-dot.png",
  iconSize: [32, 32],
});

const mediumIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  iconSize: [32, 32],
});

const lowIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
});

// Gray pin with checkmark for completed jobs (ignores priority color)
const completedJobIcon = L.divIcon({
  className: "custom-completed-job-marker",
  html: `
    <div style="position: relative; width: 34px; height: 44px; transform: translate(-50%, -100%); cursor: pointer; filter: drop-shadow(0 3px 5px rgba(0,0,0,0.35)); opacity: 0.85;">
      <svg viewBox="0 0 32 42" width="34" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 0C7.163 0 0 7.163 0 16C0 26.5 16 42 16 42C16 42 32 26.5 32 16C32 7.163 24.837 0 16 0Z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="16" cy="15" r="10" fill="#f1f5f9"/>
      </svg>
     
    </div>
  `,
  iconSize: [0, 0],
  popupAnchor: [0, -40],
});

const getIconByPriority = (priority?: string, isCompleted: boolean = false) => {
  if (isCompleted) {
    return completedJobIcon;
  }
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
      return lowIcon;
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

const MapLoading = () => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-gray-50/80 dark:bg-gray-900/80">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-3 text-sm text-gray-500 dark:text-gray-300">
        Loading map data...
      </p>
    </div>
  );
};

const getTodayStr = (days: number = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};


const DEFAULT_DAY_PLANNER_PERIODS = [
  { id: 1, name: "Today" },
  { id: 2, name: "Last Week" },
  { id: 3, name: "This Week" },
  { id: 4, name: "This Month" },
  { id: 5, name: "Specific Date" },
  { id: 6, name: "Date Range" },
];

export interface RouteLeg {
  fromName: string;
  toName: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  targetJob?: any;
  distanceKm: number;
  durationMin: number;
  distanceText: string;
  durationText: string;
  polyline: [number, number][];
  midpoint: [number, number];
}

const haversineDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const formatDuration = (minutes: number): string => {
  if (minutes < 1) return "< 1 min";
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
};

// ── TSP NEAREST NEIGHBOR ROUTE ORDERING ───────────────────────────────────
// Sequences jobs from starting position into an optimal driving order
export const orderJobsByNearestNeighbor = (
  startCoords: [number, number],
  jobsList: any[]
): any[] => {
  if (!jobsList || jobsList.length <= 1) return [...(jobsList || [])];

  const unvisited = [...jobsList];
  const ordered: any[] = [];
  let currentPos = startCoords;

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let shortestDist = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const job = unvisited[i];
      const dist = haversineDistanceKm(
        currentPos[0],
        currentPos[1],
        job.latNum,
        job.lngNum
      );
      if (dist < shortestDist) {
        shortestDist = dist;
        nearestIdx = i;
      }
    }

    const [nextJob] = unvisited.splice(nearestIdx, 1);
    ordered.push(nextJob);
    currentPos = [nextJob.latNum, nextJob.lngNum];
  }

  return ordered;
};

// Route cache to avoid redundant OSRM requests
const routeCache = new Map<string, RouteLeg>();

export const calculateDrivingRoute = async (
  from: [number, number],
  to: [number, number],
  fromName = "Technician Base",
  toName = "Job Location"
): Promise<RouteLeg> => {
  const [lat1, lng1] = from;
  const [lat2, lng2] = to;

  const cacheKey = `${lat1.toFixed(4)},${lng1.toFixed(4)}->${lat2.toFixed(4)},${lng2.toFixed(4)}`;
  if (routeCache.has(cacheKey)) {
    return routeCache.get(cacheKey)!;
  }

  // 1. Try OSRM Real Road Driving API
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data.code === "Ok" && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
        const durationMin = Math.max(1, Math.round(route.duration / 60));

        const polyline: [number, number][] = route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng]
        );

        const midIndex = Math.floor(polyline.length / 2);
        const midpoint =
          polyline[midIndex] || [(lat1 + lat2) / 2, (lng1 + lng2) / 2];

        const leg: RouteLeg = {
          fromName,
          toName,
          fromCoords: from,
          toCoords: to,
          distanceKm,
          durationMin,
          distanceText: `${distanceKm} km`,
          durationText: formatDuration(durationMin),
          polyline,
          midpoint,
        };

        routeCache.set(cacheKey, leg);
        return leg;
      }
    }
  } catch (err) {
    console.warn("OSRM routing service unavailable, using geodesic fallback:", err);
  }

  // 2. Geodesic Fallback with 1.3x road winding factor
  const dKm = haversineDistanceKm(lat1, lng1, lat2, lng2) * 1.3;
  const roundedKm = Math.max(0.1, Math.round(dKm * 10) / 10);
  const durMin = Math.max(1, Math.round((roundedKm / 42) * 60));

  const fallbackLeg: RouteLeg = {
    fromName,
    toName,
    fromCoords: from,
    toCoords: to,
    distanceKm: roundedKm,
    durationMin: durMin,
    distanceText: `${roundedKm} km`,
    durationText: formatDuration(durMin),
    polyline: [from, to],
    midpoint: [(lat1 + lat2) / 2, (lng1 + lng2) / 2],
  };

  routeCache.set(cacheKey, fallbackLeg);
  return fallbackLeg;
};

// ── FAST MULTI-STOP DRIVING ROUTE (Single OSRM Request for all legs) ─────────
export const calculateMultiStopDrivingRoute = async (
  points: { coords: [number, number]; label: string; job?: any; stopNum?: number }[]
): Promise<{ legs: RouteLeg[]; totalDistKm: number; totalDurMin: number }> => {
  if (points.length < 2) {
    return { legs: [], totalDistKm: 0, totalDurMin: 0 };
  }

  // Single OSRM URL format: lng,lat;lng,lat;...
  const coordsStr = points
    .map((p) => `${p.coords[1]},${p.coords[0]}`)
    .join(";");

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const data = await res.json();
      if (data.code === "Ok" && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const legsData = route.legs || [];
        const legs: RouteLeg[] = [];
        let totalDist = 0;
        let totalDur = 0;

        for (let i = 0; i < points.length - 1; i++) {
          const fromPt = points[i];
          const toPt = points[i + 1];
          const legData = legsData[i];

          let distanceKm = 0;
          let durationMin = 0;
          let polyline: [number, number][] = [];

          if (legData) {
            distanceKm = Math.round((legData.distance / 1000) * 10) / 10;
            durationMin = Math.max(1, Math.round(legData.duration / 60));

            // Extract curved road coordinates from leg steps
            if (legData.steps && legData.steps.length > 0) {
              for (const step of legData.steps) {
                if (step.geometry && step.geometry.coordinates) {
                  for (const [lng, lat] of step.geometry.coordinates) {
                    polyline.push([lat, lng]);
                  }
                }
              }
            }
          }

          if (polyline.length === 0) {
            const rawKm =
              haversineDistanceKm(
                fromPt.coords[0],
                fromPt.coords[1],
                toPt.coords[0],
                toPt.coords[1]
              ) * 1.3;
            distanceKm = Math.max(0.1, Math.round(rawKm * 10) / 10);
            durationMin = Math.max(1, Math.round((distanceKm / 42) * 60));
            polyline = [fromPt.coords, toPt.coords];
          }

          const midIndex = Math.floor(polyline.length / 2);
          const midpoint = polyline[midIndex] || [
            (fromPt.coords[0] + toPt.coords[0]) / 2,
            (fromPt.coords[1] + toPt.coords[1]) / 2,
          ];

          legs.push({
            fromName: fromPt.label,
            toName: toPt.label,
            fromCoords: fromPt.coords,
            toCoords: toPt.coords,
            targetJob: toPt.job,
            distanceKm,
            durationMin,
            distanceText: `${distanceKm} km`,
            durationText: formatDuration(durationMin),
            polyline,
            midpoint,
          });

          totalDist += distanceKm;
          totalDur += durationMin;
        }

        return {
          legs,
          totalDistKm: Math.round(totalDist * 10) / 10,
          totalDurMin: totalDur,
        };
      }
    }
  } catch (err) {
    console.warn("OSRM multi-stop routing service failed, falling back to geodesic segments:", err);
  }

  // Geodesic Fallback if OSRM is unreachable
  const legs: RouteLeg[] = [];
  let totalDist = 0;
  let totalDur = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const fromPt = points[i];
    const toPt = points[i + 1];
    const rawKm =
      haversineDistanceKm(
        fromPt.coords[0],
        fromPt.coords[1],
        toPt.coords[0],
        toPt.coords[1]
      ) * 1.3;
    const distanceKm = Math.max(0.1, Math.round(rawKm * 10) / 10);
    const durationMin = Math.max(1, Math.round((distanceKm / 42) * 60));
    const polyline: [number, number][] = [fromPt.coords, toPt.coords];
    const midpoint: [number, number] = [
      (fromPt.coords[0] + toPt.coords[0]) / 2,
      (fromPt.coords[1] + toPt.coords[1]) / 2,
    ];

    legs.push({
      fromName: fromPt.label,
      toName: toPt.label,
      fromCoords: fromPt.coords,
      toCoords: toPt.coords,
      targetJob: toPt.job,
      distanceKm,
      durationMin,
      distanceText: `${distanceKm} km`,
      durationText: formatDuration(durationMin),
      polyline,
      midpoint,
    });

    totalDist += distanceKm;
    totalDur += durationMin;
  }

  return {
    legs,
    totalDistKm: Math.round(totalDist * 10) / 10,
    totalDurMin: totalDur,
  };
};

// ── CUSTOM ICONS ───────────────────────────────────────────────────────────
// Field Technician Origin Marker (Start)
const technicianIcon = new L.DivIcon({
  className: "custom-technician-marker",
  html: `
    <div style="position: relative; width: 44px; height: 50px; transform: translate(-50%, -100%); cursor: grab; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.45));">
      <div style="position: absolute; top: 2px; left: 2px; width: 40px; height: 40px; background: rgba(37, 99, 235, 0.35); border-radius: 9999px; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <svg viewBox="0 0 36 46" width="44" height="50" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 0C8.06 0 0 8.06 0 18C0 29.8 18 46 18 46C18 46 36 29.8 36 18C36 8.06 27.94 0 18 0Z" fill="#1e40af" stroke="#ffffff" stroke-width="2"/>
        <circle cx="18" cy="17" r="12" fill="#2563eb"/>
      </svg>
      <div style="position: absolute; top: 6px; left: 0; right: 0; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 15px;">
        👷‍♂️
      </div>
      <div style="position: absolute; bottom: -12px; left: 50%; transform: translateX(-50%); background: #1e3a8a; color: #ffffff; padding: 1px 6px; border-radius: 6px; font-size: 9px; font-weight: 800; white-space: nowrap; border: 1px solid #60a5fa; letter-spacing: 0.5px;">
        START
      </div>
    </div>
  `,
  iconSize: [0, 0],
  popupAnchor: [0, -46],
});

// Numbered Stop Marker with Priority Border Color (Stop #1, #2, #3...)
const createNumberedStopIcon = (
  stopNumber: number,
  priority?: string,
  isCompleted: boolean = false
) => {
  if (isCompleted) {
    // Grayed out pin for completed jobs (ignore priority color)
    return L.divIcon({
      className: "custom-stop-marker custom-stop-completed",
      html: `
        <div style="position: relative; width: 34px; height: 44px; transform: translate(-50%, -100%); cursor: pointer; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); opacity: 0.85;">
          <svg viewBox="0 0 32 42" width="34" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 0C7.163 0 0 7.163 0 16C0 26.5 16 42 16 42C16 42 32 26.5 32 16C32 7.163 24.837 0 16 0Z" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/>
            <circle cx="16" cy="15" r="10" fill="#f1f5f9"/>
          </svg>
          <div style="position: absolute; top: 4px; left: 0; right: 0; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; color: #475569; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            ${stopNumber}
          </div>
          <!-- Completed Checkmark Badge at top-right -->
          
        </div>
      `,
      iconSize: [0, 0],
      popupAnchor: [0, -40],
    });
  }

  let pinColor = "#2563eb"; // default blue
  const p = (priority || "").toLowerCase();
  if (p === "critical") {
    pinColor = "#dc2626"; // red
  } else if (p === "high") {
    pinColor = "#ea580c"; // orange
  } else if (p === "medium") {
    pinColor = "#ca8a04"; // yellow/amber
  } else if (p === "low") {
    pinColor = "#16a34a"; // green
  }

  return L.divIcon({
    className: "custom-stop-marker",
    html: `
      <div style="position: relative; width: 34px; height: 44px; transform: translate(-50%, -100%); cursor: pointer; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.38));">
        <svg viewBox="0 0 32 42" width="34" height="44" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 0C7.163 0 0 7.163 0 16C0 26.5 16 42 16 42C16 42 32 26.5 32 16C32 7.163 24.837 0 16 0Z" fill="${pinColor}" stroke="#ffffff" stroke-width="1.5"/>
          <circle cx="16" cy="15" r="10" fill="#ffffff"/>
        </svg>
        <div style="position: absolute; top: 4px; left: 0; right: 0; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          ${stopNumber}
        </div>
      </div>
    `,
    iconSize: [0, 0],
    popupAnchor: [0, -40],
  });
};

// Route Midpoint Badge Icon (Matches uploaded image: "24 min - 16 km", optionally showing rating)
const createRouteBadgeIcon = (text: string, rating?: number | null) => {
  const hasRating =
    rating !== null &&
    rating !== undefined &&
    !isNaN(Number(rating)) &&
    Number(rating) >= 0;
  const ratingNum = hasRating ? Number(rating).toFixed(1) : "";

  return L.divIcon({
    className: "custom-route-badge",
    html: `
      <div class="route-badge-pill" style="
        background: #ffffff;
        border: 2px solid #2563eb;
        color: #1e3a8a;
        padding: 3px 10px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 800;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35), 0 2px 5px rgba(0,0,0,0.2);
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transform: translate(-50%, -50%);
        cursor: pointer;
        pointer-events: auto;
        user-select: none;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      " title="Click to view destination job on map">
        <span style="font-size: 12px;">🚗</span>
        <span style="display: inline-block; width: 5px; height: 5px; border-radius: 9999px; background: #2563eb;"></span>
        <span>${text}</span>
        ${hasRating
        ? `
          <span style="display: inline-block; width: 4px; height: 4px; border-radius: 9999px; background: #cbd5e1;"></span>
          <span class="route-badge-rating" style="
            display: inline-flex;
            align-items: center;
            gap: 2px;
            color: #b45309;
            background: #fef3c7;
            padding: 1px 6px;
            border-radius: 9999px;
            font-weight: 800;
            font-size: 10px;
            border: 1px solid #fde68a;
          ">
            ⭐ ${ratingNum}
          </span>
        `
        : ""
      }
      </div>
    `,
    iconSize: [0, 0],
  });
};

const MapEventsHandler = ({
  isSettingLocation,
  onLocationSelected,
}: {
  isSettingLocation: boolean;
  onLocationSelected: (lat: number, lng: number) => void;
}) => {
  const map = useMap();

  useEffect(() => {
    if (isSettingLocation) {
      map.getContainer().style.cursor = "crosshair";
    } else {
      map.getContainer().style.cursor = "";
    }
  }, [isSettingLocation, map]);

  useMapEvents({
    click(e) {
      if (isSettingLocation) {
        onLocationSelected(e.latlng.lat, e.latlng.lng);
      }
    },
  });

  return null;
};

const FitRouteBounds = ({ bounds }: { bounds: L.LatLngBounds | null }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
    }
  }, [bounds, map]);
  return null;
};

const MapController = ({
  focusCoords,
  onFlyComplete,
}: {
  focusCoords: [number, number] | null;
  onFlyComplete?: () => void;
}) => {
  const map = useMap();
  const onFlyCompleteRef = useRef(onFlyComplete);
  onFlyCompleteRef.current = onFlyComplete;

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 15, { duration: 0.8 });
      const timer = setTimeout(() => {
        onFlyCompleteRef.current?.();
      }, 850);
      return () => clearTimeout(timer);
    }
  }, [focusCoords, map]);
  return null;
};

// Map Print Controller: captures the map instance and handles print completion
const MapPrintController = ({
  onMapReady,
  onAfterPrint,
}: {
  onMapReady: (map: L.Map) => void;
  onAfterPrint?: () => void;
}) => {
  const map = useMap();

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  // Hook into browser native print completion
  useEffect(() => {
    const handleAfterPrint = () => {
      if (onAfterPrint) onAfterPrint();
      map.invalidateSize({ animate: false });
    };

    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [map, onAfterPrint]);

  return null;
};

interface DayPlannerPageProps {
  userRole?: string;
  initialVendorId?: number | string;
  hideVendorFilter?: boolean;
}

export const DayPlannerPage: React.FC<DayPlannerPageProps> = ({
  userRole,
  initialVendorId,
  hideVendorFilter = false,
}) => {
  const { user } = useAuth();

  const storedUser = useMemo(() => {
    try {
      const raw = localStorage.getItem("userData");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  // Determine current active user role
  const effectiveRole =
    userRole ||
    user?.userRoleName ||
    storedUser?.userRoleName ||
    "";

  // Determine effective vendor id (for vendor admins / vendor users)
  const effectiveVendorId = useMemo(() => {
    const v = initialVendorId ?? user?.vendorId ?? storedUser?.vendorId;
    return v ? String(v) : "";
  }, [initialVendorId, user?.vendorId, storedUser?.vendorId]);

  const isFieldTech =
    effectiveRole === "FieldTechnician" || userRole === "FieldTechnician";

  const isVendorRole =
    hideVendorFilter ||
    effectiveRole === "VendorAdmin" ||
    effectiveRole === "ThirdPartyVendorAdmin" ||
    userRole === "VendorAdmin" ||
    Boolean(effectiveVendorId);

  // Vendor dropdown is strictly for SuperAdmin or TenantAdmin.
  // It MUST NOT show for VendorAdmin, FieldTechnician, or whenever hideVendorFilter is true!
  const showVendorDropdown =
    !hideVendorFilter &&
    !isVendorRole &&
    !isFieldTech &&
    (effectiveRole === "SuperAdmin" ||
      effectiveRole === "TenantAdmin" ||
      effectiveRole === "");

  // Filters
  const [period, setPeriod] = useState<number>(DayPlannerPeriod.Today);
  const [periodOptions, setPeriodOptions] = useState<{ id: number; name: string }[]>([]);
  const [date, setDate] = useState<string>(getTodayStr());
  const [startDate, setStartDate] = useState<string>(getTodayStr());
  const [endDate, setEndDate] = useState<string>(getTodayStr(30));
  const [vendorId, setVendorId] = useState<string>(effectiveVendorId);
  const [fieldAgentId, setFieldAgentId] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");

  // Sync vendorId if effectiveVendorId arrives or changes
  useEffect(() => {
    if (effectiveVendorId && vendorId !== effectiveVendorId) {
      setVendorId(effectiveVendorId);
    }
  }, [effectiveVendorId]);

  // Active vendor ID for queries
  const activeVendorId = vendorId || effectiveVendorId;

  // View mode
  const [viewMode, setViewMode] = useState<"MAP" | "TABLE">("MAP");

  // Data & State
  const [jobs, setJobs] = useState<DayPlannerJobItem[]>([]);
  const [meta, setMeta] = useState<DayPlannerResponseData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [exportLoading, setExportLoading] = useState<"xlsx" | "pdf" | "excel" | null>(null);

  // Dropdown options
  const [vendors, setVendors] = useState<any[]>([]);
  const [fieldAgents, setFieldAgents] = useState<any[]>([]);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [agentsLoading, setAgentsLoading] = useState<boolean>(false);

  // Synchronized refs to avoid re-triggering callbacks on state changes
  const jobsRef = useRef<DayPlannerJobItem[]>([]);
  jobsRef.current = jobs;
  const fieldAgentsRef = useRef<any[]>([]);
  fieldAgentsRef.current = fieldAgents;

  // Available field agents: combine vendor-loaded agents with assigned agents present in jobs
  const availableAgents = useMemo(() => {
    const map = new Map<string, { id: string | number; name: string }>();
    if (Array.isArray(fieldAgents)) {
      fieldAgents.forEach((a) => {
        if (a && a.id) {
          map.set(String(a.id), {
            id: a.id,
            name: a.name || `${a.firstName || ""} ${a.lastName || ""}`.trim() || a.email || `Agent #${a.id}`,
          });
        }
      });
    }
    jobs.forEach((j: any) => {
      if (j.assignedUserId) {
        const id = String(j.assignedUserId);
        if (!map.has(id)) {
          map.set(id, {
            id: j.assignedUserId,
            name: j.assignedUserName || `Agent #${j.assignedUserId}`,
          });
        }
      }
    });
    return Array.from(map.values());
  }, [fieldAgents, jobs]);

  // ── Technician Location & Routing State ─────────────────────────────────
  // Default to Cape Town coordinates: [-33.9249, 18.4241] as requested
  const [technicianCoords, setTechnicianCoords] = useState<[number, number]>(
    [-33.9249, 18.4241]
  );
  const [technicianAddress, setTechnicianAddress] = useState<string>(
    "Cape Town (Technician Base)"
  );
  const [isSettingLocation, setIsSettingLocation] = useState<boolean>(false);

  // ── 📡 SignalR Live State & Agent Live Snapshot ───────────────────────────
  const [signalRStatus, setSignalRStatus] = useState<SignalRStatus>(getSignalRStatus());
  const [agentLiveState, setAgentLiveState] = useState<{
    agentId?: number | string;
    agentName?: string;
    latitude?: number;
    longitude?: number;
    accuracyMeters?: number;
    locationAtUtc?: string;
    locationIsStale?: boolean;
    nextStop?: any;
    nextStopJobId?: number;
    straightLineDistanceKm?: number;
    estimatedArrivalUtc?: string;
    etaMethod?: string;
  } | null>(null);
  const [agentLiveLoading, setAgentLiveLoading] = useState<boolean>(false);
  const [isLiveGpsBroadcasting, setIsLiveGpsBroadcasting] = useState<boolean>(false);
  const gpsWatchIdRef = useRef<number | null>(null);

  // ── 👥 Multi-Agent Live Status Map (for Admin & Vendor Table View) ───────
  const [agentStatusMap, setAgentStatusMap] = useState<
    Record<
      string,
      {
        isLive?: boolean;
        locationIsStale?: boolean;
        locationAtUtc?: string;
        latitude?: number;
        longitude?: number;
        straightLineDistanceKm?: number;
        nextStopTitle?: string;
        loading?: boolean;
      }
    >
  >({});

  // 🔍 Location Search State for Field Technician Origin
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const searchTimeoutRef = useRef<any>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);

  // Active Routing State: Default to "DAY_ROUTE" so routes are immediately navigated!
  const [activeRouteMode, setActiveRouteMode] = useState<"NONE" | "SINGLE" | "DAY_ROUTE" | "RADIAL">("DAY_ROUTE");
  const [activeRouteJobId, setActiveRouteJobId] = useState<number | null>(null);
  const [orderedJobs, setOrderedJobs] = useState<any[]>([]);
  // Checkboxes for individual routes in Route & Directions panel: by default ALL job IDs are selected!
  const [checkedJobIds, setCheckedJobIds] = useState<number[]>([]);
  const [routeLegs, setRouteLegs] = useState<RouteLeg[]>([]);
  const [routeSummary, setRouteSummary] = useState<{
    totalDistanceKm: number;
    totalDurationMin: number;
    totalStops: number;
  } | null>(null);
  const [routeBounds, setRouteBounds] = useState<L.LatLngBounds | null>(null);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);
  const [isItineraryOpen, setIsItineraryOpen] = useState<boolean>(true);
  const [isDirectionsOpen, setIsDirectionsOpen] = useState<boolean>(true);
  const [isDirectionsMinimized, setIsDirectionsMinimized] = useState<boolean>(false);
  const lastRouteKeyRef = useRef<string>("");
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [isPreparingPrint, setIsPreparingPrint] = useState<boolean>(false);

  // Active Route Jobs: the subset of orderedJobs that are currently checked
  const activeRouteJobs = useMemo(() => {
    const checkedSet = new Set(checkedJobIds);
    return (orderedJobs || []).filter((j) => checkedSet.has(j.id));
  }, [orderedJobs, checkedJobIds]);

  // Checkbox toggle handler for an individual job in Route & Directions
  const handleToggleJobRoute = useCallback((jobId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCheckedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  }, []);

  // Solo route handler: shows ONLY this job's route (checks only this job)
  const handleSoloJobRoute = useCallback((jobId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCheckedJobIds([jobId]);
  }, []);

  // Select all routes
  const handleSelectAllRoutes = useCallback(() => {
    setCheckedJobIds((orderedJobs || []).map((j) => j.id));
  }, [orderedJobs]);

  // Deselect all routes
  const handleDeselectAllRoutes = useCallback(() => {
    setCheckedJobIds([]);
  }, []);

  // Refs to all job Leaflet Markers on the map to trigger openPopup() programmatically
  const markerRefs = useRef<Record<number, L.Marker>>({});
  const [focusJobId, setFocusJobId] = useState<number | null>(null);
  const [selectedDetailJob, setSelectedDetailJob] = useState<any | null>(null);

  // Opens a job's popup / model on the map and smoothly pans/zooms to it
  const handleOpenJobOnMap = useCallback((job: any) => {
    if (!job) return;
    const lat = Number(job.latNum || job.latitude);
    const lng = Number(job.lngNum || job.longitude);
    if (isNaN(lat) || isNaN(lng)) return;

    // Ensure the job's marker and route are active if it was unchecked
    setCheckedJobIds((prev) => (prev.includes(job.id) ? prev : [...prev, job.id]));

    setFocusJobId(job.id);
    setFocusCoords([lat, lng]);

    // Open popup immediately
    const marker = markerRefs.current[job.id];
    if (marker) {
      marker.openPopup();
    }

    // Also retry after flyTo starts/finishes so popup stays open cleanly
    setTimeout(() => {
      markerRefs.current[job.id]?.openPopup();
    }, 350);
    setTimeout(() => {
      markerRefs.current[job.id]?.openPopup();
    }, 850);
  }, []);

  // Check if a job is completed or rated
  const isCompletedJob = useCallback((job: any): boolean => {
    if (!job) return false;
    const status = String(job.statusName || job.status || job.jobStatus || "").toLowerCase();
    return (
      status.includes("complete") ||
      status.includes("done") ||
      status.includes("finish") ||
      status.includes("closed") ||
      job.isRated === true ||
      (job.averageRating !== null && job.averageRating !== undefined)
    );
  }, []);

  // Render star rating badge
  const renderStarRating = useCallback((job: any, size: "sm" | "md" = "sm") => {
    if (!isCompletedJob(job)) {
      return <span className="text-gray-400 font-medium">—</span>;
    }

    const hasRating =
      job.averageRating !== null &&
      job.averageRating !== undefined &&
      !isNaN(Number(job.averageRating));
    const ratingVal = hasRating ? Number(job.averageRating) : 0;
    const starIconSize = size === "md" ? "w-4 h-4" : "w-3 h-3";

    if (!hasRating) {
      return (
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 whitespace-nowrap"
          title="Completed - Not rated yet"
        >
          <Star className={`${starIconSize} text-gray-400`} />
        </span>
      );
    }

    return (
      <div
        className="inline-flex items-center gap-1.5 whitespace-nowrap"
        title={`Customer Rating: ${ratingVal.toFixed(1)} / 10.0`}
      >
        <div className="flex items-center text-amber-500">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`${starIconSize} ${ratingVal >= star
                ? "fill-amber-400 text-amber-500"
                : ratingVal >= star - 0.5
                  ? "fill-amber-300 text-amber-500"
                  : "text-gray-300 dark:text-gray-600"
                }`}
            />
          ))}
        </div>
        <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
          {ratingVal.toFixed(1)}
        </span>
      </div>
    );
  }, [isCompletedJob]);

  const dashboardLink = isFieldTech
    ? "/technician"
    : isVendorRole
      ? "/vendor"
      : "/admin";

  // 0. Fetch Day Planner Periods (/api/settingdata/day-planner-periods)
  useEffect(() => {
    const fetchPeriodOptions = async () => {
      try {
        const res = await apiService.getDayPlannerPeriods();
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];
        if (list.length > 0) {
          setPeriodOptions(list);
        }
      } catch (err) {
        console.error("Failed to load day planner periods from server:", err);
      }
    };
    fetchPeriodOptions();
  }, []);

  // 1. Fetch Vendors - ONLY if showVendorDropdown is true (SuperAdmin / TenantAdmin)
  useEffect(() => {
    if (showVendorDropdown) {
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
  }, [showVendorDropdown]);

  // 2. Fetch Priorities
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

  // 3. Fetch Field Agents - ONLY when a vendor is selected or available
  useEffect(() => {
    if (isFieldTech) return;

    const targetVendor = activeVendorId;
    if (!targetVendor) {
      setFieldAgents([]);
      setFieldAgentId("");
      return;
    }

    const fetchAgents = async () => {
      setAgentsLoading(true);
      try {
        const res = await apiService.getUserByVendorId(targetVendor);
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];
        setFieldAgents(list);
      } catch (err) {
        console.error("Failed to load field agents:", err);
        setFieldAgents([]);
      } finally {
        setAgentsLoading(false);
      }
    };
    fetchAgents();
  }, [activeVendorId, isFieldTech]);

  // 📡 Day Planner Live Map: Fetch live snapshot for an agent (GET /api/Jobs/day-planner/agents/{agentId}/live)
  const fetchAgentLiveState = useCallback(
    async (agentId: string | number) => {
      if (!agentId || agentId === "0" || agentId === 0) {
        setAgentLiveState(null);
        return;
      }
      setAgentLiveLoading(true);
      try {
        const res = await apiService.getAgentLiveState(agentId);
        if (res && res.isSuccess !== false) {
          const data = res?.data ?? res;
          const lat = Number(data?.latitude ?? data?.Latitude);
          const lng = Number(data?.longitude ?? data?.Longitude);
          const locationIsStale = Boolean(data?.locationIsStale ?? data?.LocationIsStale);
          const locationAtUtc = data?.locationAtUtc ?? data?.LocationAtUtc;
          const straightLineDistanceKm = data?.straightLineDistanceKm ?? data?.StraightLineDistanceKm;
          const nextStop = data?.nextStop ?? data?.NextStop;
          const agentObj = fieldAgentsRef.current.find((a) => String(a.id) === String(agentId));
          const agentFromJobs = jobsRef.current.find((j: any) => String(j.assignedUserId) === String(agentId));
          const agentName =
            agentObj?.name ||
            (agentObj?.firstName
              ? `${agentObj.firstName} ${agentObj.lastName || ""}`.trim()
              : (data?.agentName || data?.AgentName || agentFromJobs?.assignedUserName || `Agent #${agentId}`));

          setAgentLiveState({
            ...data,
            latitude: lat,
            longitude: lng,
            locationIsStale,
            locationAtUtc,
            straightLineDistanceKm,
            nextStop,
            agentName,
          });

          const hasValidGps = !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0 && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
          setAgentStatusMap((prev) => ({
            ...prev,
            [String(agentId)]: {
              isLive: hasValidGps,
              locationIsStale,
              locationAtUtc,
              latitude: lat,
              longitude: lng,
              straightLineDistanceKm,
              nextStopTitle: nextStop?.title || nextStop?.jobNumber,
              loading: false,
            },
          }));

          if (hasValidGps) {
            setTechnicianCoords([lat, lng]);
            setTechnicianAddress(`${agentName} (Live GPS)`);
          }
        }
      } catch (err) {
        console.error("Error fetching agent live state:", err);
      } finally {
        setAgentLiveLoading(false);
      }
    },
    []
  );

  // 4. Fetch Day Planner Jobs
  const fetchDayPlanner = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const filterParams: any = {
        Period: Number(period),
      };

      if (Number(period) === DayPlannerPeriod.Date) {
        if (!date) {
          setError("Please select a date.");
          setLoading(false);
          return;
        }
        filterParams.Date = date;
      } else if (Number(period) === DayPlannerPeriod.DateRange) {
        if (!startDate || !endDate) {
          setError("Please select start and end dates.");
          setLoading(false);
          return;
        }
        filterParams.StartDate = startDate;
        filterParams.EndDate = endDate;
      }

      if (activeVendorId) {
        filterParams.VendorId = activeVendorId;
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
        const items = Array.isArray(res.data.items) ? res.data.items : [];
        setJobs(items);
        setMeta(res.data);
        // 📡 Automatically fetch live state for first assigned technician if not filtered
        if (!fieldAgentId) {
          const firstAssigned = items.find((j: any) => j.assignedUserId)?.assignedUserId;
          if (firstAssigned) {
            fetchAgentLiveState(firstAssigned);
          }
        }
      } else if (Array.isArray(res)) {
        setJobs(res);
        setMeta(null);
        if (!fieldAgentId) {
          const firstAssigned = res.find((j: any) => j.assignedUserId)?.assignedUserId;
          if (firstAssigned) {
            fetchAgentLiveState(firstAssigned);
          }
        }
      } else {
        setJobs([]);
        setMeta(null);
      }
    } catch (err: any) {
      console.error("Error fetching Day Planner:", err);
      setError(err?.message || "Failed to load Day Planner jobs.");
      setJobs([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, [period, date, startDate, endDate, activeVendorId, fieldAgentId, fetchAgentLiveState]);

  useEffect(() => {
    fetchDayPlanner();
  }, [fetchDayPlanner]);

  // 📍 Day Planner Live Map: Post field technician location (POST /api/Jobs/day-planner/location)
  // Strictly for Field Technician role. Backend returns 403 Forbidden for Admin/Vendor tokens.
  const reportTechnicianLocation = useCallback(
    async (coords: [number, number], accuracyMeters: number = 15) => {
      if (!isFieldTech) {
        console.log("ℹ️ Location reporting skipped: current user is not a Field Technician (403 Forbidden prevention)");
        return;
      }
      try {
        await apiService.postTechnicianLocation({
          latitude: coords[0],
          longitude: coords[1],
          accuracyMeters,
        });
        console.log("📍 Location reported to /api/Jobs/day-planner/location:", coords);
        toast.success(`📍 GPS location broadcast: ${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}`);

        // 🚀 Immediate Optimistic UI Update: Guarantees map & status update in ALL browsers (Edge, Chrome, Firefox)
        setTechnicianCoords([coords[0], coords[1]]);
        const myAgentId =
          fieldAgentId ||
          user?.id ||
          user?.userId ||
          storedUser?.id ||
          storedUser?.userId;

        if (myAgentId) {
          setAgentStatusMap((prev) => ({
            ...prev,
            [String(myAgentId)]: {
              isLive: true,
              locationIsStale: false,
              locationAtUtc: new Date().toISOString(),
              latitude: coords[0],
              longitude: coords[1],
              loading: false,
            },
          }));
          // 📡 Re-fetch backend live state to update nextStop, distance and backend calculations
          await fetchAgentLiveState(myAgentId);
        }

        // 🔄 Re-fetch Day Planner jobs & routes from the new position
        await fetchDayPlanner();
      } catch (err: any) {
        console.error("Failed to post technician location:", err);
        toast.error(err?.message || "Failed to post technician location.");
      }
    },
    [isFieldTech, fieldAgentId, user, storedUser, fetchAgentLiveState, fetchDayPlanner]
  );

  // 📡 Live GPS Broadcast toggle for Field Technician (POST /api/Jobs/day-planner/location)
  const handleToggleLiveGps = useCallback(() => {
    if (isLiveGpsBroadcasting) {
      if (gpsWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
        gpsWatchIdRef.current = null;
      }
      setIsLiveGpsBroadcasting(false);
      toast.info("Live GPS broadcast stopped");
      return;
    }

    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsLiveGpsBroadcasting(true);
    toast.success("Live GPS broadcast started (sharing with dispatch)");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setTechnicianCoords(coords);
        setTechnicianAddress("My Location (Live GPS)");
        reportTechnicianLocation(coords, pos.coords.accuracy || 15);
      },
      (err) => console.warn("GPS initial error:", err),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setTechnicianCoords(coords);
        reportTechnicianLocation(coords, pos.coords.accuracy || 15);
      },
      (err) => console.warn("GPS watch error:", err),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
    gpsWatchIdRef.current = watchId;
  }, [isLiveGpsBroadcasting, reportTechnicianLocation]);

  // Clean up GPS watch on unmount
  useEffect(() => {
    return () => {
      if (gpsWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      }
    };
  }, []);

  // ⚡ Ensure SignalR is connected with auth token
  useEffect(() => {
    const token = user?.token || localStorage.getItem("authToken") || localStorage.getItem("token") || "";
    if (token) {
      startSignalRConnection(token);
    }
  }, [user]);

  // ⚡ Wire SignalR Event Listeners: JobProgressChanged, AgentLocationChanged, Reconnect
  useEffect(() => {
    // 1. Connection status
    const unsubStatus = onSignalRStatusChanged((status) => {
      setSignalRStatus(status);
    });

    // 2. Reconnection lifecycle: refresh REST planner & agent snapshot (Doc Page 2 & 3)
    const unsubReconnect = onSignalRReconnected(() => {
      toast.info("SignalR reconnected: refreshed live planner snapshot");
      fetchDayPlanner();
      const targetAgent =
        fieldAgentId ||
        agentLiveState?.agentId ||
        (isFieldTech ? (user?.id || user?.userId || storedUser?.id) : "");
      if (targetAgent) {
        fetchAgentLiveState(targetAgent);
      }
    });

    // 3. JobProgressChanged
    const unsubJob = onJobProgressChanged((event) => {
      const jobId = event?.jobId ?? event?.JobId;
      const status = event?.statusName ?? event?.StatusName ?? event?.status ?? event?.Status;
      console.log("⚡ SignalR JobProgressChanged:", event);
      if (jobId) {
        toast.info(`⚡ Job #${jobId} status updated${status ? `: ${status}` : ""}!`);
      }
      fetchDayPlanner();
    });

    // 4. AgentLocationChanged
    const unsubAgent = onAgentLocationChanged((event) => {
      console.log("📍 SignalR AgentLocationChanged:", event);
      const incomingAgentId =
        event?.assignedUserId || event?.AssignedUserId || event?.agentId || event?.AgentId;
      const lat = Number(event?.latitude ?? event?.Latitude);
      const lng = Number(event?.longitude ?? event?.Longitude);

      if (incomingAgentId && !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
        setAgentStatusMap((prev) => ({
          ...prev,
          [String(incomingAgentId)]: {
            isLive: true,
            locationIsStale: false,
            locationAtUtc:
              event?.recordedAtUtc ||
              event?.RecordedAtUtc ||
              new Date().toISOString(),
            latitude: lat,
            longitude: lng,
            straightLineDistanceKm: event?.straightLineDistanceKm,
            loading: false,
          },
        }));
      }

      const matchesCurrentAgent =
        (fieldAgentId && String(fieldAgentId) === String(incomingAgentId)) ||
        (isFieldTech &&
          (String(user?.id) === String(incomingAgentId) ||
            String(user?.userId) === String(incomingAgentId))) ||
        !fieldAgentId;

      if (matchesCurrentAgent && !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
        setTechnicianCoords([lat, lng]);
        setAgentLiveState((prev) => ({
          ...prev,
          agentId: incomingAgentId,
          latitude: lat,
          longitude: lng,
          locationAtUtc:
            event?.recordedAtUtc ||
            event?.RecordedAtUtc ||
            new Date().toISOString(),
          locationIsStale: false,
          nextStopJobId: event?.nextStopJobId ?? event?.NextStopJobId,
          estimatedArrivalUtc:
            event?.estimatedArrivalUtc ?? event?.EstimatedArrivalUtc,
          etaMethod:
            event?.etaMethod ?? event?.EtaMethod ?? "StraightLineEstimate",
        }));
        setTechnicianAddress(`Live GPS Agent #${incomingAgentId}`);
      }
    });

    return () => {
      unsubStatus();
      unsubReconnect();
      unsubJob();
      unsubAgent();
    };
  }, [fetchDayPlanner, fetchAgentLiveState, fieldAgentId, isFieldTech, user, storedUser]);

  // 📡 Automatically load agent live state when fieldAgentId or technician identity changes
  useEffect(() => {
    if (fieldAgentId) {
      fetchAgentLiveState(fieldAgentId);
    } else if (isFieldTech) {
      const myId = user?.id || user?.userId || storedUser?.id;
      if (myId) fetchAgentLiveState(myId);
    } else {
      setAgentLiveState(null);
    }
  }, [fieldAgentId, isFieldTech, user, storedUser, fetchAgentLiveState]);

  // 📡 Periodic live state heartbeat (Every 15s)
  // Ensures real-time coordinates update smoothly in Microsoft Edge & all environments even when WebSockets are delayed or blocked
  useEffect(() => {
    const targetAgentId =
      fieldAgentId ||
      (isFieldTech ? (user?.id || user?.userId || storedUser?.id) : null);

    if (!targetAgentId) return;

    const intervalId = setInterval(() => {
      fetchAgentLiveState(targetAgentId);
    }, 15000);

    return () => clearInterval(intervalId);
  }, [fieldAgentId, isFieldTech, user, storedUser, fetchAgentLiveState]);

  // Coordinate parsing helper
  const parseCoord = (val: any): number | null => {
    if (val === null || val === undefined || val === "") return null;
    const num = typeof val === "number" ? val : parseFloat(String(val).trim());
    return isNaN(num) ? null : num;
  };

  const isValidCoord = (lat: number | null, lng: number | null): boolean => {
    if (lat === null || lng === null) return false;
    if (lat === 0 && lng === 0) return false;
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  };

  // Filter jobs by priority and separate valid vs unmapped
  const { validMapJobs, unmappedJobs, filteredJobs } = useMemo(() => {
    let list = jobs || [];

    if (priorityFilter) {
      const selectedPriority = priorities.find(
        (p: any) => String(p.id) === String(priorityFilter)
      );
      const priName = selectedPriority?.name?.toLowerCase();
      list = list.filter(
        (job: any) =>
          String(job.priorityId) === String(priorityFilter) ||
          (priName && job.priorityName?.toLowerCase() === priName)
      );
    }

    const valid: any[] = [];
    const unmapped: any[] = [];

    for (const job of list) {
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
      filteredJobs: list,
    };
  }, [jobs, priorityFilter, priorities]);

  // Current active data on map available for export & table
  const currentMapData = useMemo(() => {
    return filteredJobs.length > 0 ? filteredJobs : validMapJobs;
  }, [filteredJobs, validMapJobs]);

  // Unique agents with assigned jobs in the current list (for Admin & Vendor Multi-Agent tracking)
  const uniqueAgents = useMemo(() => {
    const map = new Map<string, { id: string | number; name: string; jobsCount: number; vendorName?: string }>();
    filteredJobs.forEach((j: any) => {
      if (j.assignedUserId) {
        const id = String(j.assignedUserId);
        if (!map.has(id)) {
          map.set(id, {
            id: j.assignedUserId,
            name: j.assignedUserName || `Agent #${j.assignedUserId}`,
            jobsCount: 1,
            vendorName: j.vendorName,
          });
        } else {
          map.get(id)!.jobsCount += 1;
        }
      }
    });
    return Array.from(map.values());
  }, [filteredJobs]);

  const fetchAllAgentsLiveStatus = useCallback(async (agentsList: { id: string | number }[]) => {
    if (!agentsList || agentsList.length === 0) return;
    for (const a of agentsList) {
      if (!a.id) continue;
      try {
        const res = await apiService.getAgentLiveState(a.id);
        if (res && res.isSuccess !== false) {
          const data = res.data || res;
          const lat = Number(data?.latitude ?? data?.Latitude);
          const lng = Number(data?.longitude ?? data?.Longitude);
          const hasGps = !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;
          const locationIsStale = Boolean(data?.locationIsStale ?? data?.LocationIsStale);
          const locationAtUtc = data?.locationAtUtc ?? data?.LocationAtUtc;
          const straightLineDistanceKm = data?.straightLineDistanceKm ?? data?.StraightLineDistanceKm;
          const nextStop = data?.nextStop ?? data?.NextStop;
          setAgentStatusMap((prev) => ({
            ...prev,
            [String(a.id)]: {
              isLive: hasGps,
              locationIsStale,
              locationAtUtc,
              latitude: lat,
              longitude: lng,
              straightLineDistanceKm,
              nextStopTitle: nextStop?.title || nextStop?.jobNumber,
              loading: false,
            },
          }));
        }
      } catch {
        setAgentStatusMap((prev) => ({
          ...prev,
          [String(a.id)]: {
            isLive: false,
            loading: false,
          },
        }));
      }
    }
  }, []);

  // Auto-load live status for all assigned agents (runs on load and every 20s across both MAP and TABLE)
  useEffect(() => {
    if (uniqueAgents.length > 0) {
      fetchAllAgentsLiveStatus(uniqueAgents);
      const interval = setInterval(() => {
        fetchAllAgentsLiveStatus(uniqueAgents);
      }, 20000);
      return () => clearInterval(interval);
    }
  }, [uniqueAgents, fetchAllAgentsLiveStatus]);

  // Auto-adjust technician origin to first job if jobs exist and technician is at default
  useEffect(() => {
    if (
      validMapJobs &&
      validMapJobs.length > 0 &&
      technicianAddress === "Cape Town (Technician Base)"
    ) {
      const first = validMapJobs[0];
      // Check if jobs are in South Africa (lat between -36 and -20, lng between 15 and 34)
      const isNearSA = validMapJobs.some(
        (j) => j.latNum < -20 && j.latNum > -36 && j.lngNum > 15 && j.lngNum < 34
      );
      if (!isNearSA && first) {
        setTechnicianCoords([first.latNum + 0.015, first.lngNum + 0.015]);
        setTechnicianAddress(`Technician Base (${first.location || "Local Hub"})`);
      }
    }
  }, [validMapJobs, technicianAddress]);

  // Pre-calculated driving distance & duration estimates from technician to each job
  const jobDistances = useMemo(() => {
    if (!technicianCoords) return {};
    const map: Record<
      number,
      {
        distanceKm: number;
        durationMin: number;
        distanceText: string;
        durationText: string;
      }
    > = {};

    for (const job of validMapJobs) {
      const rawKm =
        haversineDistanceKm(
          technicianCoords[0],
          technicianCoords[1],
          job.latNum,
          job.lngNum
        ) * 1.3;
      const km = Math.max(0.1, Math.round(rawKm * 10) / 10);
      const dur = Math.max(1, Math.round((km / 42) * 60));
      map[job.id] = {
        distanceKm: km,
        durationMin: dur,
        distanceText: `${km} km`,
        durationText: formatDuration(dur),
      };
    }
    return map;
  }, [technicianCoords, validMapJobs]);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchDropdownRef.current &&
        !searchDropdownRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle location search input with debounce & Nominatim API
  const handleSearchInputChange = (value: string) => {
    setSearchQuery(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!value || value.trim().length < 2) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }

    setSearchLoading(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const query = encodeURIComponent(value.trim());
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=6&addressdetails=1`
        );
        if (res.ok) {
          const list = await res.json();
          setSearchResults(Array.isArray(list) ? list : []);
          setIsSearchOpen(true);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.warn("Location search error:", err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 350);
  };

  // Select location from search results
  const handleSelectSearchResult = (item: any) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    if (!isNaN(lat) && !isNaN(lng)) {
      setTechnicianCoords([lat, lng]);
      const cleanAddress =
        item.name ||
        item.display_name?.split(",").slice(0, 3).join(", ") ||
        item.display_name ||
        `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      setTechnicianAddress(cleanAddress);
      setSearchQuery("");
      setSearchResults([]);
      setIsSearchOpen(false);
      setFocusCoords([lat, lng]);
      // toast.success(`Technician location set to: ${cleanAddress}`);
    }
  };

  // Set GPS
  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    toast.info("Detecting your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const coords: [number, number] = [lat, lng];
        setTechnicianCoords(coords);
        setTechnicianAddress(`My GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        setIsSettingLocation(false);
        if (isFieldTech) {
          reportTechnicianLocation(coords, pos.coords.accuracy || 15);
        }
      },
      (err) => {
        console.warn("GPS error:", err);
        toast.warn("Could not access GPS. You can click on the map to set location.");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Preset Cape Town
  const handleSetCapeTownPreset = () => {
    setTechnicianCoords([-33.9249, 18.4241]);
    setTechnicianAddress("Cape Town (Technician Base)");
    setIsSettingLocation(false);
    // toast.success("Technician location set to Cape Town, South Africa!");
  };

  // Map job ID to sequential stop index (Stop #1, Stop #2, ...) for active checked jobs
  const stopIndexByJobId = useMemo(() => {
    const map: Record<number, number> = {};
    activeRouteJobs.forEach((job, idx) => {
      map[job.id] = idx + 1;
    });
    return map;
  }, [activeRouteJobs]);

  // Google Maps Multi-Stop Driving Navigation URL for active checked routes
  const googleMapsMultiStopUrl = useMemo(() => {
    if (!technicianCoords || activeRouteJobs.length === 0) return null;
    const origin = `${technicianCoords[0]},${technicianCoords[1]}`;
    if (activeRouteJobs.length === 1) {
      const dest = `${activeRouteJobs[0].latNum},${activeRouteJobs[0].lngNum}`;
      return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`;
    }
    const lastJob = activeRouteJobs[activeRouteJobs.length - 1];
    const destination = `${lastJob.latNum},${lastJob.lngNum}`;
    const waypoints = activeRouteJobs
      .slice(0, activeRouteJobs.length - 1)
      .map((j) => `${j.latNum},${j.lngNum}`)
      .join("|");

    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
  }, [technicianCoords, activeRouteJobs]);

  // Calculate & Apply Multi-Stop Day Route (Sequential Tour: Tech ➔ Stop 1 ➔ Stop 2 ...)
  const runMultiStopRoute = useCallback(
    async (coords: [number, number], jobsToRoute: any[], notify = false) => {
      if (!jobsToRoute || jobsToRoute.length === 0) {
        setRouteLegs([]);
        setRouteSummary(null);
        return;
      }

      setRouteLoading(true);
      try {
        // Prepare waypoints sequence: Start from coords (tech base), then each active job
        const points = [
          {
            coords,
            label: technicianAddress || "Field Technician Base",
            isTech: true,
          },
          ...jobsToRoute.map((j, idx) => ({
            coords: [j.latNum, j.lngNum] as [number, number],
            label: j.title || `Job #${j.jobNumber || j.id}`,
            job: j,
            stopNum: idx + 1,
          })),
        ];

        // Fast single-request OSRM multi-stop route resolution
        const result = await calculateMultiStopDrivingRoute(points);

        setRouteLegs(result.legs);
        setRouteSummary({
          totalDistanceKm: result.totalDistKm,
          totalDurationMin: result.totalDurMin,
          totalStops: jobsToRoute.length,
        });

        // 4. Auto-fit bounds so user immediately sees all jobs and route lines
        const allPoints = points.map((p) => p.coords);
        setRouteBounds(L.latLngBounds(allPoints));

        if (notify) {
          toast.success(
            `Day Route: ${result.totalDistKm} km • ~${formatDuration(
              result.totalDurMin
            )} across ${ordered.length} stops!`
          );
        }
      } catch (err) {
        console.error("Error calculating multi-stop day route:", err);
        if (notify) toast.error("Failed to calculate day route.");
      } finally {
        setRouteLoading(false);
      }
    },
    [technicianAddress]
  );

  // Calculate & Apply Radial Route (Direct from Tech to Each Job)
  const runRadialRoute = useCallback(
    async (coords: [number, number], jobsToRoute: any[], notify = false) => {
      if (!jobsToRoute || jobsToRoute.length === 0) {
        setRouteLegs([]);
        setRouteSummary(null);
        setOrderedJobs([]);
        return;
      }

      setRouteLoading(true);
      try {
        setOrderedJobs(jobsToRoute);
        const legs: RouteLeg[] = [];
        let totalDist = 0;
        let totalDur = 0;

        for (const job of jobsToRoute) {
          const leg = await calculateDrivingRoute(
            coords,
            [job.latNum, job.lngNum],
            technicianAddress || "Field Technician Base",
            job.title || `Job #${job.jobNumber || job.id}`
          );
          legs.push(leg);
          totalDist += leg.distanceKm;
          totalDur += leg.durationMin;
        }

        setRouteLegs(legs);
        setRouteSummary({
          totalDistanceKm: Math.round(totalDist * 10) / 10,
          totalDurationMin: totalDur,
          totalStops: jobsToRoute.length,
        });

        const allPoints: [number, number][] = [
          coords,
          ...jobsToRoute.map((j) => [j.latNum, j.lngNum] as [number, number]),
        ];
        setRouteBounds(L.latLngBounds(allPoints));

        if (notify) {
          // toast.success(`Direct routes to ${jobsToRoute.length} jobs created!`);
        }
      } catch (err) {
        console.error("Error calculating direct radial routes:", err);
        if (notify) toast.error("Failed to calculate direct routes.");
      } finally {
        setRouteLoading(false);
      }
    },
    [technicianAddress]
  );

  // Show Route to Single Job
  const handleShowSingleRoute = async (job: any) => {
    if (!technicianCoords) {
      toast.info("Please set technician location first.");
      return;
    }
    setRouteLoading(true);
    setActiveRouteJobId(job.id);
    setActiveRouteMode("SINGLE");
    setOrderedJobs([job]);

    try {
      const leg = await calculateDrivingRoute(
        technicianCoords,
        [job.latNum, job.lngNum],
        technicianAddress || "Technician Location",
        job.title || `Job #${job.jobNumber || job.id}`
      );
      setRouteLegs([leg]);
      setRouteSummary({
        totalDistanceKm: leg.distanceKm,
        totalDurationMin: leg.durationMin,
        totalStops: 1,
      });
      setRouteBounds(
        L.latLngBounds([technicianCoords, [job.latNum, job.lngNum]])
      );
      // toast.success(
      //   `Route to ${job.title || "Job"}: ${leg.distanceText} (${leg.durationText})`
      // );
    } catch (err) {
      console.error("Error calculating route:", err);
      toast.error("Failed to calculate route.");
    } finally {
      setRouteLoading(false);
    }
  };

  // Toggle Day Multi-Stop Tour Route Mode (Image 3)
  const handleToggleDayRoutes = () => {
    if (activeRouteMode === "DAY_ROUTE") {
      handleClearRoutes();
      return;
    }
    setActiveRouteMode("DAY_ROUTE");
    setActiveRouteJobId(null);
    lastRouteKeyRef.current = "";
    if (technicianCoords && validMapJobs.length > 0) {
      runMultiStopRoute(technicianCoords, validMapJobs, true);
    }
  };

  // Toggle Radial / Direct from Base Mode
  const handleToggleRadialRoutes = () => {
    if (activeRouteMode === "RADIAL") {
      handleClearRoutes();
      return;
    }
    setActiveRouteMode("RADIAL");
    setActiveRouteJobId(null);
    lastRouteKeyRef.current = "";
    if (technicianCoords && validMapJobs.length > 0) {
      runRadialRoute(technicianCoords, validMapJobs, true);
    }
  };

  // Clear routes from map
  const handleClearRoutes = () => {
    setActiveRouteMode("NONE");
    setRouteLegs([]);
    setRouteSummary(null);
    setRouteBounds(null);
    setActiveRouteJobId(null);
    setOrderedJobs([]);
    setCheckedJobIds([]);
    setIsSettingLocation(false);
    toast.info("Routes cleared from map.");
  };

  // 🛣️ 1. AUTOMATIC ORDERING & DEFAULT SELECT-ALL
  // Whenever validMapJobs loads or technician position moves, sync orderedJobs and default select all!
  useEffect(() => {
    if (!validMapJobs || validMapJobs.length === 0 || !technicianCoords) {
      setOrderedJobs([]);
      setCheckedJobIds([]);
      setRouteLegs([]);
      setRouteSummary(null);
      lastRouteKeyRef.current = "";
      return;
    }

    const ordered = orderJobsByNearestNeighbor(technicianCoords, validMapJobs);
    setOrderedJobs(ordered);
    // By default, select all routes
    setCheckedJobIds(ordered.map((j) => j.id));
  }, [validMapJobs, technicianCoords]);

  // 🛣️ 2. AUTOMATIC ROUTE CALCULATION ACROSS CHECKED JOBS
  // Whenever activeRouteJobs or technicianCoords changes, automatically recalculate and render the route!
  useEffect(() => {
    if (!technicianCoords || activeRouteJobs.length === 0) {
      setRouteLegs([]);
      setRouteSummary(null);
      lastRouteKeyRef.current = "";
      return;
    }

    const currentKey = `${technicianCoords[0].toFixed(4)},${technicianCoords[1].toFixed(4)}_${activeRouteJobs
      .map((j) => j.id)
      .join(",")}`;

    if (lastRouteKeyRef.current === currentKey) {
      return;
    }
    lastRouteKeyRef.current = currentKey;

    // Fast preliminary distance calculation so UI reflects immediately with 0 latency
    let prelimDist = 0;
    let prelimDur = 0;
    for (let i = 0; i < activeRouteJobs.length; i++) {
      const from =
        i === 0
          ? technicianCoords
          : ([activeRouteJobs[i - 1].latNum, activeRouteJobs[i - 1].lngNum] as [number, number]);
      const to = [activeRouteJobs[i].latNum, activeRouteJobs[i].lngNum] as [number, number];
      const rawKm = haversineDistanceKm(from[0], from[1], to[0], to[1]) * 1.3;
      const km = Math.max(0.1, Math.round(rawKm * 10) / 10);
      prelimDist += km;
      prelimDur += Math.max(1, Math.round((km / 42) * 60));
    }
    setRouteSummary({
      totalDistanceKm: Math.max(0.1, Math.round(prelimDist * 10) / 10),
      totalDurationMin: prelimDur,
      totalStops: activeRouteJobs.length,
    });

    // Auto fit bounds for active route
    const allPoints: [number, number][] = [
      technicianCoords,
      ...activeRouteJobs.map((j) => [j.latNum, j.lngNum] as [number, number]),
    ];
    setRouteBounds(L.latLngBounds(allPoints));

    // Calculate full curved road driving route via OSRM for activeRouteJobs
    setActiveRouteMode("DAY_ROUTE");
    runMultiStopRoute(technicianCoords, activeRouteJobs, false);
  }, [activeRouteJobs, technicianCoords, runMultiStopRoute]);

  // ── Client-Side Export Handlers (NO API Call - Exports Current Map Data) ──
  const exportMapDataToExcel = (data: DayPlannerJobItem[], fileName: string) => {
    const exportRows = data.map((j) => ({
      "Job #": j.jobNumber || j.id,
      "Title": j.title || "—",
      "Status": j.statusName || "Assigned",
      "Priority": j.priorityName || "Normal",
      "Rating":
        j.averageRating != null
          ? `${Number(j.averageRating).toFixed(1)} / 5`
          : (j.statusName || "").toLowerCase().includes("complete")
            ? ""
            : "—",
      "Category": j.categoryName || "—",
      "Field Technician": j.assignedUserName || "Unassigned",
      "Vendor": j.vendorName || "—",
      "Requester / Client": j.clientName || j.customerName || "—",
      "Scheduled Date": j.startedAt
        ? new Date(j.startedAt).toLocaleString()
        : "—",
      "Location": j.location || "—",
      "Latitude": j.latitude || "—",
      "Longitude": j.longitude || "—",
      "Branch": j.branchName || "—",
      "Team": j.teamName || "—",
      "Description": j.description || "—",
    }));

    exportToExcel(exportRows, fileName);
    toast.success(`Exported ${data.length} map jobs to Excel successfully.`);
  };

  const exportMapDataToPdf = (
    data: DayPlannerJobItem[],
    metaInfo: DayPlannerResponseData | null,
    fileName: string
  ) => {
    const printWindow = window.open("", "_blank", "width=1200,height=800");
    if (!printWindow) {
      toast.error("Please allow popups to open the PDF report.");
      return;
    }

    const datePeriodStr =
      metaInfo?.startDate && metaInfo?.endDate
        ? `${metaInfo.startDate} to ${metaInfo.endDate}`
        : new Date().toLocaleDateString();

    const timeZone = metaInfo?.timeZone || "UTC";

    const rowsHtml = data
      .map(
        (job, idx) => `
        <tr style="background-color: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          <td style="padding: 6px 8px; font-weight: 700; font-family: monospace; color: #1e40af; border: 1px solid #e2e8f0;">#${job.jobNumber || job.id
          }</td>
          <td style="padding: 6px 8px; font-weight: 600; color: #0f172a; border: 1px solid #e2e8f0;">${job.title || "—"
          }</td>
          <td style="padding: 6px 8px; border: 1px solid #e2e8f0;">
            <span style="display: inline-block; padding: 2px 6px; border-radius: 9999px; font-size: 9px; font-weight: 700; background: #dbeafe; color: #1e40af;">
              ${job.statusName || "Assigned"}
            </span>
          </td>
          <td style="padding: 6px 8px; border: 1px solid #e2e8f0;">
            <span style="display: inline-block; padding: 2px 6px; border-radius: 9999px; font-size: 9px; font-weight: 700; ${job.priorityName === "Critical"
            ? "background: #fee2e2; color: #991b1b;"
            : job.priorityName === "High"
              ? "background: #ffedd5; color: #9a3412;"
              : job.priorityName === "Medium"
                ? "background: #fef3c7; color: #92400e;"
                : "background: #d1fae5; color: #065f46;"
          }">
              ${job.priorityName || "Normal"}
            </span>
          </td>
          <td style="padding: 6px 8px; border: 1px solid #e2e8f0; font-weight: 700; white-space: nowrap;">
            ${job.averageRating != null
            ? `<span style="color: #b45309;">★ ${Number(job.averageRating).toFixed(1)} / 10.0</span>`
            : (job.statusName || "").toLowerCase().includes("complete")
              ? `<span style="color: #94a3b8; font-size: 9px; font-weight: normal;"></span>`
              : `<span style="color: #cbd5e1;">—</span>`
          }
          </td>
          <td style="padding: 6px 8px; color: #334155; border: 1px solid #e2e8f0;">${job.assignedUserName || "Unassigned"
          }</td>
          <td style="padding: 6px 8px; color: #475569; border: 1px solid #e2e8f0;">${job.vendorName || "—"
          }</td>
          <td style="padding: 6px 8px; color: #475569; border: 1px solid #e2e8f0;">
            ${job.startedAt
            ? new Date(job.startedAt).toLocaleString([], {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
            : "—"
          }
          </td>
          <td style="padding: 6px 8px; color: #475569; border: 1px solid #e2e8f0; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${job.location || "N/A"}
          </td>
          <td style="padding: 6px 8px; font-family: monospace; font-size: 9px; color: #64748b; border: 1px solid #e2e8f0;">
            ${job.latitude && job.longitude
            ? `${job.latitude}, ${job.longitude}`
            : "Missing"
          }
          </td>
        </tr>
      `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${fileName}</title>
          <style>
            @page {
              size: A4 landscape;
              margin: 10mm;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #0f172a;
              margin: 0;
              padding: 16px;
              font-size: 10px;
              line-height: 1.35;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #2563eb;
              padding-bottom: 10px;
              margin-bottom: 12px;
            }
            .title {
              font-size: 18px;
              font-weight: 800;
              color: #0f172a;
              margin: 0;
            }
            .sub {
              font-size: 11px;
              color: #64748b;
              margin-top: 2px;
            }
            .summary-bar {
              display: flex;
              gap: 16px;
              margin-bottom: 12px;
              background: #f1f5f9;
              padding: 6px 10px;
              border-radius: 6px;
              font-size: 10px;
              font-weight: 600;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 10px;
            }
            th {
              background-color: #1e3a8a;
              color: #ffffff;
              text-align: left;
              padding: 6px 8px;
              font-size: 9px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              border: 1px solid #1e3a8a;
            }
            .footer {
              margin-top: 12px;
              text-align: right;
              font-size: 9px;
              color: #94a3b8;
              border-top: 1px solid #e2e8f0;
              padding-top: 6px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">Day Planner - Scheduled Jobs Map Report</h1>
              <div class="sub">Ops Management System • Current Map Data Export</div>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: bold; font-size: 11px; color: #1e40af;">Period: ${datePeriodStr}</div>
              <div style="font-size: 9px; color: #64748b;">Timezone: ${timeZone} • Generated: ${new Date().toLocaleString()}</div>
            </div>
          </div>

          <div class="summary-bar">
            <div>Total Jobs on Map: <span style="color: #2563eb;">${data.length
      }</span></div>
            <div>Critical/High: <span style="color: #dc2626;">${data.filter(
        (j) =>
          (j.priorityName || "").toLowerCase() === "critical" ||
          (j.priorityName || "").toLowerCase() === "high"
      ).length
      }</span></div>
            <div>In Progress: <span style="color: #2563eb;">${data.filter((j) =>
        (j.statusName || "").toLowerCase().includes("progress")
      ).length
      }</span></div>
            <div>Assigned: <span style="color: #059669;">${data.filter((j) =>
        (j.statusName || "").toLowerCase().includes("assign")
      ).length
      }</span></div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Job #</th>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Rating</th>
                <th>Technician</th>
                <th>Vendor</th>
                <th>Scheduled</th>
                <th>Location</th>
                <th>Coordinates</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            Exported ${data.length} active map records • Day Planner
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 300);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    toast.success("PDF report generated successfully.");
  };

  const handleExport = async (format: "xlsx" | "pdf" | "excel") => {
    if (!currentMapData || currentMapData.length === 0) {
      toast.info("Map me koi data nahi he export karne ke liye.");
      return;
    }

    setExportLoading(format);
    const dateStamp = getTodayStr();
    const fileName = `DayPlanner_Jobs_${dateStamp}`;

    const isExcel = format === "xlsx" || format === "excel";
    const apiFormat = isExcel ? "xlsx" : "pdf";
    const fileExt = isExcel ? "xlsx" : "pdf";

    // Filter query parameters for GET /api/jobs/day-planner/export/{format}
    const filterParams: Record<string, any> = {
      Period: Number(period),
    };

    if (Number(period) === DayPlannerPeriod.Date) {
      if (date) filterParams.Date = date;
    } else if (Number(period) === DayPlannerPeriod.DateRange) {
      if (startDate) filterParams.StartDate = startDate;
      if (endDate) filterParams.EndDate = endDate;
    }

    if (activeVendorId) {
      filterParams.VendorId = Number(activeVendorId);
    }

    if (fieldAgentId) {
      filterParams.FieldAgentId = Number(fieldAgentId);
    }

    try {
      // Call GET /api/jobs/day-planner/export/{apiFormat}
      const rawBlob = await apiService.exportDayPlannerJobs(apiFormat, filterParams);
      if (rawBlob && rawBlob.size > 0) {
        // Enforce proper MIME type on downloaded Blob
        const mimeType = isExcel
          ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          : "application/pdf";
        const finalBlob = new Blob([rawBlob], { type: mimeType });

        triggerDownload(finalBlob, `${fileName}.${fileExt}`);
        toast.success(`Day Planner ${fileExt.toUpperCase()} downloaded successfully!`);
        return;
      }
      throw new Error("Received empty file from server.");
    } catch (apiErr: any) {
      console.warn("API export failed, falling back to client-side export:", apiErr);
      try {
        if (isExcel) {
          exportMapDataToExcel(currentMapData, fileName);
        } else {
          exportMapDataToPdf(currentMapData, meta, fileName);
        }
      } catch (fallbackErr: any) {
        toast.error(apiErr?.message || `Failed to export ${fileExt.toUpperCase()}.`);
      }
    } finally {
      setExportLoading(null);
    }
  };

  // Active/Visible jobs displayed on the map (honoring checkbox selection)
  const visibleJobsOnMap = useMemo(() => {
    if (activeRouteMode === "DAY_ROUTE" && checkedJobIds.length > 0) {
      const checkedSet = new Set(checkedJobIds);
      return (validMapJobs || []).filter((j) => checkedSet.has(j.id));
    }
    return validMapJobs || [];
  }, [validMapJobs, activeRouteMode, checkedJobIds]);

  // Visual coordinates: slightly offset co-located jobs so every single job has its own visible pin!
  const displayJobs = useMemo(() => {
    const list = visibleJobsOnMap;
    const coordCountMap: Record<string, number> = {};
    for (const job of list) {
      const key = `${job.latNum.toFixed(4)},${job.lngNum.toFixed(4)}`;
      coordCountMap[key] = (coordCountMap[key] || 0) + 1;
    }

    const coordSeenMap: Record<string, number> = {};
    return list.map((job) => {
      const key = `${job.latNum.toFixed(4)},${job.lngNum.toFixed(4)}`;
      const total = coordCountMap[key] || 1;
      const seen = coordSeenMap[key] || 0;
      coordSeenMap[key] = seen + 1;

      if (total <= 1) {
        return {
          ...job,
          displayLat: job.latNum,
          displayLng: job.lngNum,
        };
      }

      // Spread overlapping pins in a small circle around the center (~45 meters)
      const angle = (2 * Math.PI * seen) / total;
      const radius = 0.00045; // ~50 meters in lat/lng
      return {
        ...job,
        displayLat: job.latNum + radius * Math.sin(angle),
        displayLng: job.lngNum + radius * Math.cos(angle),
      };
    });
  }, [visibleJobsOnMap]);

  // Counts for Print Header & Map Summary (reflecting jobs currently shown on map)
  const priorityCounts = useMemo(() => {
    let critical = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let completed = 0;
    for (const j of visibleJobsOnMap) {
      if (isCompletedJob(j)) {
        completed++;
        continue;
      }
      const p = (j.priorityName || "").toLowerCase();
      if (p === "critical") critical++;
      else if (p === "high") high++;
      else if (p === "medium") medium++;
      else low++;
    }
    return { critical, high, medium, low, completed };
  }, [visibleJobsOnMap, isCompletedJob]);

  // Sorted list for print table so rows strictly follow Stop #1, Stop #2, Stop #3...
  const sortedPrintJobs = useMemo(() => {
    return [...visibleJobsOnMap].sort((a, b) => {
      const stopA = stopIndexByJobId[a.id] ?? 999;
      const stopB = stopIndexByJobId[b.id] ?? 999;
      return stopA - stopB;
    });
  }, [visibleJobsOnMap, stopIndexByJobId]);

  const resolvedPeriodLabel = useMemo(() => {
    if (meta?.startDate && meta?.endDate) {
      return `${meta.startDate} to ${meta.endDate}`;
    }
    const activeOptions = periodOptions.length > 0 ? periodOptions : DEFAULT_DAY_PLANNER_PERIODS;
    const currentOpt = activeOptions.find((o) => Number(o.id) === Number(period));

    if (Number(period) === DayPlannerPeriod.Date) {
      return `${currentOpt?.name || "Specific Date"}: ${date}`;
    }
    if (Number(period) === DayPlannerPeriod.DateRange) {
      return `${startDate} to ${endDate}`;
    }
    return currentOpt?.name || "Today";
  }, [meta, period, date, startDate, endDate, periodOptions]);

  const handlePrintMap = () => {
    if (!visibleJobsOnMap || visibleJobsOnMap.length === 0) {
      toast.info("No mapped jobs to print.");
      return;
    }

    if (viewMode !== "MAP") {
      setViewMode("MAP");
    }

    setIsPreparingPrint(true);

    const map = mapInstanceRef.current;
    if (map) {
      // 1. Gather all points (all visible jobs with spiderfy offset + technician)
      const points: [number, number][] = [];
      displayJobs.forEach((j) => {
        points.push([j.displayLat, j.displayLng]);
      });
      if (technicianCoords) {
        points.push(technicianCoords);
      }

      // 2. React state update immediately snaps container to print landscape dimensions (1020px x 480px).
      // Give React 60ms to commit the DOM resize, then fit map to all points.
      setTimeout(() => {
        map.invalidateSize({ animate: false });

        if (points.length > 0) {
          const b = L.latLngBounds(points);
          if (b.isValid()) {
            // [verticalPadding, horizontalPadding]: 160px horizontal padding ensures all jobs
            // fit inside the central 700px, so they remain fully visible & centered in BOTH Landscape and Portrait!
            map.fitBounds(b, { padding: [40, 160], maxZoom: 15, animate: false });
          }
        }

        // 3. Wait for tile layers to finish downloading their satellite tiles before opening print dialog
        let printed = false;
        const triggerPrint = () => {
          if (printed) return;
          printed = true;
          window.print();
        };

        // Check if any tile layer is still loading
        let hasLoadingLayer = false;
        map.eachLayer((layer: any) => {
          if (layer._tiles && typeof layer.isLoading === "function" && layer.isLoading()) {
            hasLoadingLayer = true;
            layer.once("load", () => {
              setTimeout(triggerPrint, 150);
            });
          }
        });

        // Safety fallback: trigger print after 700ms (or 950ms if waiting for tile load)
        setTimeout(triggerPrint, hasLoadingLayer ? 950 : 700);
      }, 60);
    } else {
      setTimeout(() => {
        window.print();
        setIsPreparingPrint(false);
      }, 300);
    }
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-8">

      {/* ── 1. HEADER WITH BREADCRUMB & EXPORT BUTTONS ────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Day Planner
          </h1>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Plan, manage and track your daily jobs and schedules.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* View Mode Toggle */}
          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center bg-gray-100 dark:bg-gray-700 p-1 rounded-xl border border-gray-200 dark:border-gray-600 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("MAP")}
              className={`px-3 py-2 sm:py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${viewMode === "MAP"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900"
                }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map View</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("TABLE")}
              className={`px-3 py-2 sm:py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all ${viewMode === "TABLE"
                ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900"
                }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>List / Table ({filteredJobs.length})</span>
            </button>
          </div>

          {/* Export Excel */}
          <button
            type="button"
            onClick={() => handleExport("xlsx")}
            disabled={
              loading ||
              exportLoading !== null ||
              !currentMapData ||
              currentMapData.length === 0
            }
            className="px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 rounded-xl transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            title="Export day planner jobs to Excel"
          >
            <FileSpreadsheet
              className={`w-4 h-4 text-emerald-600 ${exportLoading === "xlsx" || exportLoading === "excel" ? "animate-spin" : ""
                }`}
            />
            <span>
              {exportLoading === "xlsx" || exportLoading === "excel" ? "Exporting..." : "Excel"}
            </span>
          </button>

          {/* Export PDF */}
          <button
            type="button"
            onClick={() => handleExport("pdf")}
            disabled={
              loading ||
              exportLoading !== null ||
              !currentMapData ||
              currentMapData.length === 0
            }
            className="px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 rounded-xl transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer no-print"
            title="Export day planner jobs to PDF"
          >
            <FileText
              className={`w-4 h-4 text-rose-600 ${exportLoading === "pdf" ? "animate-spin" : ""
                }`}
            />
            <span>{exportLoading === "pdf" ? "Exporting..." : "PDF"}</span>
          </button>

          {/* Print Map */}
          <button
            type="button"
            onClick={handlePrintMap}
            disabled={loading || !validMapJobs || validMapJobs.length === 0 || isPreparingPrint}
            className="px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 rounded-xl transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer no-print"
            title="Print map with satellite tiles and job markers"
          >
            <Printer className={`w-4 h-4 text-blue-600 ${isPreparingPrint ? "animate-pulse" : ""}`} />
            <span>{isPreparingPrint ? "Preparing Map..." : "Print Map"}</span>
          </button>

          {/* 📡 SignalR Live Status Indicator */}


          {/* 📍 Field Tech Live GPS Broadcast Toggle (POST /api/Jobs/day-planner/location) - strictly for FieldTechnician */}
          {isFieldTech && (
            <button
              type="button"
              onClick={handleToggleLiveGps}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all shadow-sm flex items-center gap-1.5 cursor-pointer no-print ${isLiveGpsBroadcasting
                ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-emerald-200 animate-pulse"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-50"
                }`}
              title="Broadcast GPS coordinates to dispatch in real-time (Field Technician)"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isLiveGpsBroadcasting ? "Broadcasting GPS" : "Share Live GPS"}</span>
            </button>
          )}

          {/* Refresh */}
          <button
            type="button"
            onClick={fetchDayPlanner}
            disabled={loading}
            className="p-2 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            title="Refresh jobs"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin text-blue-600" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* ── 2. ERROR BANNER ─────────────────────────────────────────────── */}
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDayPlanner}
            className="font-bold underline text-red-800 dark:text-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── 3. MAP VIEW (ORIGINAL MAP DESIGN + FILTERS) ───────────────────── */}
      {viewMode === "MAP" ? (
        <div className="day-planner-printable-area">
          {/* 🖨️ PRINT-ONLY EXECUTIVE HEADER */}
          <div className="hidden print:block mb-3 pb-2 border-b-2 border-blue-600">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-xl font-black text-gray-900 tracking-tight">
                  Day Planner • Operations Map
                </h1>
                <p className="text-xs text-gray-600 mt-0.5">
                  Field Operations & Scheduled Jobs Distribution
                </p>
              </div>
              <div className="text-right text-xs">
                <div className="font-bold text-blue-700">
                  Period: {resolvedPeriodLabel}
                </div>
                <div className="text-gray-500 text-[10px] mt-0.5">
                  Timezone: {meta?.timeZone || "UTC"} • Printed: {new Date().toLocaleString()}
                </div>
              </div>
            </div>

            {/* Summary Pill Bar */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2 bg-slate-100 dark:bg-slate-800 p-2 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300">
              <span>Total Mapped Jobs: <strong className="text-blue-700 dark:text-blue-400">{visibleJobsOnMap.length}</strong></span>
              <span>Critical: <strong className="text-red-700 dark:text-red-400">{priorityCounts.critical}</strong></span>
              <span>High: <strong className="text-orange-700 dark:text-orange-400">{priorityCounts.high}</strong></span>
              <span>Medium: <strong className="text-yellow-700 dark:text-amber-400">{priorityCounts.medium}</strong></span>
              <span>Low: <strong className="text-green-700 dark:text-emerald-400">{priorityCounts.low}</strong></span>
              <span className="flex items-center gap-1.5 pl-2 border-l border-gray-300 dark:border-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block"></span>
                Completed: <strong className="text-slate-700 dark:text-slate-300">{priorityCounts.completed}</strong>
              </span>
            </div>
          </div>

          <div className="day-planner-map-card bg-white dark:bg-slate-800 rounded-2xl shadow-md border border-gray-200 dark:border-slate-700 overflow-hidden">
            {/* HEADER & FILTERS */}
            <div className="p-3.5 border-b border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/90 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Location wise Jobs
                </h3>


              </div>

              {/* Filter Controls Row: Responsive on Mobile & Compact on Desktop */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-end gap-2.5 pt-1 no-print">
                {/* Period Dropdown */}
                <div className="w-full sm:w-auto sm:min-w-[130px] sm:max-w-[160px] flex-shrink-0">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                    Period
                  </label>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(Number(e.target.value))}
                    className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 font-medium cursor-pointer"
                  >
                    {(periodOptions.length > 0
                      ? periodOptions
                      : DEFAULT_DAY_PLANNER_PERIODS
                    ).map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Single Date */}
                {Number(period) === DayPlannerPeriod.Date && (
                  <div className="w-full sm:w-auto sm:min-w-[130px] sm:max-w-[150px] flex-shrink-0">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                  </div>
                )}

                {/* Date Range Start & End */}
                {Number(period) === DayPlannerPeriod.DateRange && (
                  <>
                    <div className="w-full sm:w-auto min-w-[130px] max-w-[150px] flex-shrink-0">
                      <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>

                    <div className="w-full sm:w-auto min-w-[130px] max-w-[150px] flex-shrink-0">
                      <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  </>
                )}

                {/* Vendor Dropdown */}
                {showVendorDropdown && (
                  <div className="w-full sm:w-auto min-w-[150px] max-w-[210px] flex-1 sm:flex-initial">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                      Vendor
                    </label>
                    <select
                      value={vendorId}
                      onChange={(e) => {
                        setVendorId(e.target.value);
                        setFieldAgentId(""); // Reset selected agent when vendor changes
                      }}
                      className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 truncate font-medium cursor-pointer"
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

                {/* Field Agent Dropdown - Only filled when vendor is selected */}
                {!isFieldTech && (
                  <div className="w-full sm:w-auto min-w-[150px] max-w-[210px] flex-1 sm:flex-initial">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center justify-between mb-1">
                      <span>Field Agent</span>
                      {agentsLoading && (
                        <span className="text-[10px] text-blue-500 animate-pulse font-normal">
                          Loading...
                        </span>
                      )}
                    </label>
                    <select
                      value={fieldAgentId}
                      onChange={(e) => setFieldAgentId(e.target.value)}
                      disabled={agentsLoading || availableAgents.length === 0}
                      className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 truncate font-medium disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-900 disabled:cursor-not-allowed cursor-pointer"
                      title="Select field agent"
                    >
                      <option value="">All Field Agents {availableAgents.length > 0 ? `(${availableAgents.length})` : ""}</option>
                      {availableAgents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Priority Dropdown */}
                <div className="w-full sm:w-auto min-w-[110px] max-w-[140px] flex-shrink-0">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                    Priority
                  </label>
                  <select
                    value={priorityFilter || ""}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="w-full border bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg px-2.5 py-2 text-xs focus:ring-2 focus:ring-blue-500 font-medium cursor-pointer"
                  >
                    <option value="">All Priorities</option>
                    {priorities?.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 📍 MAP PIN LEGEND BAR */}
            <div className="flex flex-wrap items-center justify-between px-3.5 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-gray-200 dark:border-slate-800 text-[11px] font-medium text-gray-600 dark:text-gray-300 gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-gray-800 dark:text-gray-200 text-xs flex items-center gap-1">
                  📍 Pin Legend:
                </span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block shadow-xs"></span> Critical</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block shadow-xs"></span> High</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block shadow-xs"></span> Medium</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block shadow-xs"></span> Low</span>
                <span className="flex items-center gap-1.5 pl-2.5 border-l border-gray-300 dark:border-slate-700">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-500 text-white flex items-center justify-center text-[9px] font-black leading-none shadow-xs">✓</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">Completed </span>
                </span>
              </div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400 hidden md:block">
                💡 Completed jobs appear grayed-out with a checkmark badge
              </div>
            </div>

            {/* BODY: EXPANDED MAP CONTAINER FOR CLEAR JOB & ROUTE VISIBILITY */}
            <div
              className={`day-planner-map-container relative w-full ${isPreparingPrint
                ? "max-w-[1020px] mx-auto h-[480px]"
                : "h-[720px] md:h-[800px] lg:h-[850px]"
                }`}
            >
              <MapContainer
                center={[20, 0]} // 🌍 center of world
                zoom={2} // 🌍 full world view
                minZoom={2}
                className="h-full w-full dark:bg-slate-900"
              >
                <FixMapResize loading={loading} />
                <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />

                {/* 🏷️ Labels */}
                <TileLayer url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />

                <FitRouteBounds bounds={routeBounds} />
                <MapPrintController
                  onMapReady={(map) => {
                    mapInstanceRef.current = map;
                  }}
                  onAfterPrint={() => {
                    setIsPreparingPrint(false);
                    if (mapInstanceRef.current) {
                      mapInstanceRef.current.invalidateSize({ animate: false });
                      if (routeBounds && routeBounds.isValid()) {
                        mapInstanceRef.current.fitBounds(routeBounds, { padding: [60, 60], maxZoom: 15, animate: false });
                      }
                    }
                  }}
                />
                <MapController
                  focusCoords={focusCoords}
                  onFlyComplete={() => {
                    if (focusJobId && markerRefs.current[focusJobId]) {
                      markerRefs.current[focusJobId].openPopup();
                    }
                  }}
                />

                {/* 👷‍♂️ TECHNICIAN BASE / ORIGIN MARKER */}
                {technicianCoords && (
                  <Marker
                    position={technicianCoords}
                    icon={technicianIcon}
                    draggable={true}
                    eventHandlers={{
                      dragend: (e) => {
                        const marker = e.target;
                        const pos = marker.getLatLng();
                        const coords: [number, number] = [pos.lat, pos.lng];
                        setTechnicianCoords(coords);
                        setTechnicianAddress(`Custom Point (${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)})`);
                        toast.info("Technician position updated!");
                        if (isFieldTech) {
                          reportTechnicianLocation(coords, 10);
                        }
                      },
                    }}
                  >
                    <Popup className="custom-technician-popup">
                      <div className="w-[260px] p-1.5 text-xs">
                        {/* Header: Name & Live GPS status */}
                        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-gray-200 dark:border-gray-700">
                          <div className="font-bold text-sm text-blue-700 dark:text-blue-400 flex items-center gap-1.5 truncate">
                            <span>👷‍♂️</span>
                            <span className="truncate">
                              {agentLiveState?.agentName || (fieldAgentId ? `Agent #${fieldAgentId}` : "Field Technician Base")}
                            </span>
                          </div>
                          {agentLiveState?.locationIsStale !== undefined ? (
                            agentLiveState.locationIsStale ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex-shrink-0">
                                ⚠️ Stale (&gt;10m)
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 flex-shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Live GPS
                              </span>
                            )
                          ) : (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-blue-50 text-blue-700 border border-blue-200 flex-shrink-0">
                              Base Origin
                            </span>
                          )}
                        </div>

                        {/* Coordinates & Location Address */}
                        <p className="text-gray-700 dark:text-gray-200 text-xs font-semibold mb-0.5">
                          📍 {technicianAddress}
                        </p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-2 font-mono">
                          {technicianCoords[0].toFixed(5)}, {technicianCoords[1].toFixed(5)}
                          {agentLiveState?.locationAtUtc && (
                            <span className="ml-1 text-[10px] font-sans text-gray-400">
                              • Recorded: {new Date(agentLiveState.locationAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          )}
                        </p>

                        {/* Live ETA & Progress Details */}
                        <div className="space-y-1 bg-slate-50 dark:bg-slate-900/80 p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] mb-2">
                          {/* Next Stop */}
                          <div className="flex justify-between items-center">
                            <span className="text-gray-500 dark:text-gray-400">Next Stop:</span>
                            <span className="font-bold text-gray-800 dark:text-gray-200 truncate max-w-[135px] text-right">
                              {agentLiveState?.nextStop?.title ||
                                agentLiveState?.nextStop?.jobNumber ||
                                (orderedJobs[0] ? `#${orderedJobs[0].jobNumber || orderedJobs[0].id} ${orderedJobs[0].title || ""}` : "None scheduled")}
                            </span>
                          </div>

                          {/* Straight-Line Distance & ETA (from API DayPlanner) */}
                          {agentLiveState?.straightLineDistanceKm != null && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500 dark:text-gray-400" title="Straight-line distance and ETA estimated by Day Planner API">
                                Straight-Line ({agentLiveState?.etaMethod || "Estimate"}):
                              </span>
                              <span className="font-semibold text-blue-700 dark:text-blue-300">
                                {Number(agentLiveState.straightLineDistanceKm).toFixed(1)} km
                                {agentLiveState.estimatedArrivalUtc && (
                                  <span className="text-[10px] text-gray-400 ml-1">
                                    (ETA {new Date(agentLiveState.estimatedArrivalUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
                                  </span>
                                )}
                              </span>
                            </div>
                          )}

                          {/* Road Driving Route (OSRM actual roads) */}
                          {routeSummary && (
                            <div className="flex justify-between items-center pt-1 border-t border-slate-200 dark:border-slate-700/60">
                              <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                🚗 Road Route:
                              </span>
                              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                {routeSummary.totalDistanceKm} km (~{formatDuration(routeSummary.totalDurationMin)})
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Manual location broadcast (POST /api/Jobs/day-planner/location) - strictly for FieldTechnician */}
                        {isFieldTech && (
                          <button
                            type="button"
                            onClick={() => reportTechnicianLocation(technicianCoords)}
                            className="w-full py-1 px-2 mb-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-xs"
                            title="Report current coordinates to /api/Jobs/day-planner/location"
                          >
                            <Radio className="w-3 h-3" />
                            <span>Broadcast Current Location</span>
                          </button>
                        )}

                        <p className="text-[10px] text-gray-400 leading-tight">
                          💡 Drag pin to simulate new technician position or re-route.
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* 🛣️ ROUTE POLYLINES & DISTANCE/TIME BADGES (Image 3) */}
                {routeLegs.map((leg, idx) => {
                  const destJob = leg.targetJob || (activeRouteJobs && activeRouteJobs[idx]);
                  const rawRating = destJob?.averageRating ?? destJob?.onTimeRate;
                  const hasRating =
                    rawRating !== null &&
                    rawRating !== undefined &&
                    !isNaN(Number(rawRating));
                  const ratingVal = hasRating ? Number(rawRating) : null;
                  const durationDistText = `${leg.durationText} - ${leg.distanceText}`;

                  return (
                    <React.Fragment key={`leg-${idx}`}>
                      {/* Outer soft glow line */}
                      <Polyline
                        positions={leg.polyline}
                        pathOptions={{
                          color: "#60a5fa",
                          weight: 9,
                          opacity: 0.45,
                          lineCap: "round",
                          lineJoin: "round",
                        }}
                      />
                      {/* Core road line */}
                      <Polyline
                        positions={leg.polyline}
                        pathOptions={{
                          color: "#1d4ed8",
                          weight: 5,
                          opacity: 0.9,
                          lineCap: "round",
                          lineJoin: "round",
                        }}
                      />
                      {/* Midpoint Distance & Time Pill Badge (Clickable -> Opens Destination Job Model on Map) */}
                      <Marker
                        position={leg.midpoint}
                        icon={createRouteBadgeIcon(durationDistText, ratingVal)}
                        interactive={true}
                        eventHandlers={{
                          click: (e) => {
                            L.DomEvent.stopPropagation(e as any);
                            if (destJob) {
                              handleOpenJobOnMap(destJob);
                            }
                          },
                        }}
                      />
                    </React.Fragment>
                  );
                })}

                {displayJobs?.map((job) => {
                  const isCompleted = isCompletedJob(job);
                  return (
                    <Marker
                      key={job.id || job.jobNumber}
                      ref={(ref) => {
                        if (ref) {
                          markerRefs.current[job.id] = ref;
                        }
                      }}
                      position={[job.displayLat, job.displayLng]}
                      icon={
                        activeRouteMode === "DAY_ROUTE" && stopIndexByJobId[job.id]
                          ? createNumberedStopIcon(stopIndexByJobId[job.id], job.priorityName, isCompleted)
                          : getIconByPriority(job.priorityName, isCompleted)
                      }
                    >
                      <Popup className="custom-day-planner-popup">
                        <div className="w-[280px] text-sm font-medium text-gray-800 dark:text-gray-100">
                          {/* HEADER */}
                          <div className="mb-2">
                            <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">
                              <span className="text-blue-600 dark:text-blue-400 font-mono text-xs mr-1">
                                #{job.jobNumber || job.id}
                              </span>
                              {job.title}
                            </h3>

                            <p className="text-gray-500 dark:text-gray-400 text-xs mt-1 flex items-center gap-1">
                              📍 {job.location || "N/A"}
                            </p>
                          </div>

                          {/* DESCRIPTION */}
                          <p className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed line-clamp-3 mb-3">
                            {job?.description || "No description available"}
                          </p>

                          {/* TAGS */}
                          <div className="flex flex-wrap gap-1.5 mb-2.5">
                            {isCompleted ? (
                              <span className="text-[11px] px-2 py-[2.5px] rounded-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 font-bold flex items-center gap-1 shadow-2xs">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                                ✓ Completed ({job.priorityName || "Normal"} Priority)
                              </span>
                            ) : (
                              <span
                                className={`text-[11px] px-2 py-[2.5px] rounded-full font-semibold tracking-wide
                                  ${job.priorityName === "Critical"
                                    ? "bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
                                    : job.priorityName === "High"
                                      ? "bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800"
                                      : job.priorityName === "Medium"
                                        ? "bg-yellow-100 dark:bg-yellow-950/70 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800"
                                        : "bg-green-100 dark:bg-green-950/70 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
                                  }`}
                              >
                                {job.priorityName || "N/A"}
                              </span>
                            )}

                            <span className="text-[11px] px-2 py-[2.5px] rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-semibold">
                              {job.statusName || "N/A"}
                            </span>

                            <span className="text-[11px] px-2 py-[2.5px] rounded-full bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-semibold">
                              {job.categoryName || "Uncategorized"}
                            </span>
                          </div>

                          {/* ⭐ RATING FOR COMPLETED / RATED JOBS */}
                          {isCompletedJob(job) && job.averageRating != null && (
                            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 mb-2.5 shadow-2xs">
                              <div className="flex items-center gap-1.5">
                                <div className="flex items-center text-amber-500">
                                  {[1, 2, 3, 4, 5].map((star) => {
                                    const r = Number(job.averageRating);

                                    return (
                                      <Star
                                        key={star}
                                        className={`w-3.5 h-3.5 ${r >= star
                                          ? "fill-amber-400 text-amber-500"
                                          : r >= star - 0.5
                                            ? "fill-amber-300 text-amber-500"
                                            : "text-gray-300"
                                          }`}
                                      />
                                    );
                                  })}
                                </div>

                                <span className="text-xs font-black text-amber-800 dark:text-amber-300">
                                  {Number(job.averageRating).toFixed(1)} / 10.0
                                </span>
                              </div>

                              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100/80 dark:bg-amber-900/40 px-1.5 py-0.5 rounded">
                                Rating
                              </span>
                            </div>
                          )}

                          {/* 🚗 DISTANCE & TRAVEL TIME FROM TECHNICIAN */}
                          {
                            technicianCoords ? (
                              <div className="my-2.5 p-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-900/90 dark:to-blue-950/90 border border-blue-200 dark:border-blue-700/60 rounded-xl shadow-xs" >
                                <div className="flex items-center justify-between text-xs font-bold text-blue-900 dark:text-blue-200 mb-1">
                                  <span className="flex items-center gap-1">
                                    <span>🚗</span>
                                    <span>Distance & ETA:</span>
                                  </span>
                                  {routeLoading && activeRouteJobId === job.id ? (
                                    <span className="text-[10px] text-blue-600 dark:text-blue-400 animate-pulse font-normal">
                                      Calculating...
                                    </span>
                                  ) : (
                                    <span className="text-[11px] font-black text-blue-700 dark:text-blue-300">
                                      {jobDistances[job.id]?.durationText || "~"} • {jobDistances[job.id]?.distanceText || "~"}
                                    </span>
                                  )}
                                </div>

                                <div className="text-[10px] text-gray-500 dark:text-gray-400 mb-2 truncate">
                                  From: <span className="font-semibold text-gray-700 dark:text-gray-200">{technicianAddress}</span>
                                </div>

                                <div className="flex items-center gap-1.5 pt-2 border-t border-blue-200/70 dark:border-blue-800/60">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedDetailJob(job);
                                      if (job?.assignedUserId) {
                                        fetchAgentLiveState(job.assignedUserId);
                                      }
                                    }}
                                    className="flex-1 py-1.5 px-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                    title="Open Job Details Modal"
                                  >
                                    <FileText className="w-3 h-3 text-white" />
                                    <span>Details Modal</span>
                                  </button>

                                  <a
                                    href={`https://www.google.com/maps/dir/?api=1&origin=${technicianCoords[0]},${technicianCoords[1]}&destination=${job.latNum},${job.lngNum}&travelmode=driving`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="py-1.5 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                    title="Open Live Navigation in Google Maps"
                                  >
                                    <Navigation className="w-3 h-3 text-white" />
                                    <span className="text-white">Navigate</span>
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <div className="my-2.5 pt-2 border-t border-gray-200 dark:border-gray-700/80">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedDetailJob(job);
                                    if (job?.assignedUserId) {
                                      fetchAgentLiveState(job.assignedUserId);
                                    }
                                  }}
                                  className="w-full py-1.5 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                  title="Open Job Details Modal"
                                >
                                  <FileText className="w-3 h-3 text-white" />
                                  <span>Job Details Modal</span>
                                </button>
                              </div>
                            )}

                          {/* DIVIDER */}
                          <div className="border-t border-gray-200 dark:border-gray-700/80 my-2"></div>

                          {/* DETAILS */}
                          <div className="text-xs text-gray-700 dark:text-gray-300 space-y-1">
                            {(job.clientName || job.customerName) && (
                              <p className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Requester</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px] text-right">
                                  {job.clientName || job.customerName}
                                </span>
                              </p>
                            )}

                            {job.vendorName && (
                              <p className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Vendor</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px] text-right">
                                  {job.vendorName}
                                </span>
                              </p>
                            )}

                            {job.assignedUserName && (
                              <p className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Assigned</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px] text-right">
                                  {job.assignedUserName}
                                </span>
                              </p>
                            )}

                            {(job.scheduledDate || job.startedAt || job.estimatedTime) && (
                              <p className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Scheduled</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[140px] text-right">
                                  {new Date(job.scheduledDate || job.startedAt || job.estimatedTime).toLocaleString([], {
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </p>
                            )}

                            {job.branchName && (
                              <p className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Branch</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px] text-right">
                                  {job.branchName}
                                </span>
                              </p>
                            )}

                            {job.teamName && (
                              <p className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Team</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px] text-right">
                                  {job.teamName}
                                </span>
                              </p>
                            )}
                          </div>

                          {/* FOOTER */}
                          <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-700/80 text-[11px] text-gray-400 dark:text-gray-400 flex justify-between items-center">
                            <span>#{job.jobNumber || job.id}</span>
                            {job.startedAt && (
                              <span>
                                {new Date(job.startedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>

              {/* ✅ LOADER OVERLAY */}
              {loading && (
                <div className="absolute inset-0 bg-white/70 dark:bg-black/60 flex items-center justify-center z-[1000]">
                  <MapLoading />
                </div>
              )}

              {/* ✅ EMPTY STATE */}
              {!loading && validMapJobs?.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 dark:text-gray-200 z-[500] p-4 text-center">
                  <p className="font-semibold text-sm">No mapped jobs with valid coordinates</p>
                  {unmappedJobs.length > 0 && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1.5 flex items-center gap-1 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{unmappedJobs.length} unmapped job{unmappedJobs.length > 1 ? "s" : ""} without GPS coordinates. Open Directions panel to view them.</span>
                    </p>
                  )}
                </div>
              )}

              {/* 🗺️ GOOGLE MAPS STYLE DIRECTIONS PANEL (Top-Right Floating - Images 1 & 2) */}
              {(validMapJobs.length > 0 || unmappedJobs.length > 0) && (
                <div className="absolute top-3 right-3 z-[999] no-print">
                  {!isDirectionsOpen ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsDirectionsOpen(true);
                        setIsDirectionsMinimized(false);
                      }}
                      className="px-3 py-2 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-bold text-xs rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex items-center gap-1.5 hover:bg-gray-50 transition-all cursor-pointer"
                      title="Open Route & Directions Panel"
                    >
                      <Car className="w-4 h-4" />
                      <span>
                        Directions ({validMapJobs.length} Stops
                        {unmappedJobs.length > 0 ? ` • ${unmappedJobs.length} Unmapped` : ""})
                      </span>
                    </button>
                  ) : isDirectionsMinimized ? (
                    <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200 dark:border-gray-700 shadow-xl rounded-xl px-3 py-2 flex items-center gap-2 text-xs">
                      <Car className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="font-bold text-gray-800 dark:text-gray-100">
                        {routeSummary ? `${routeSummary.totalDistanceKm} km • ~${formatDuration(routeSummary.totalDurationMin)}` : "Route"}
                      </span>
                      <span className="text-[10px] text-gray-500">({validMapJobs.length} stops)</span>
                      <button
                        type="button"
                        onClick={() => setIsDirectionsMinimized(false)}
                        className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 font-semibold text-xs cursor-pointer"
                        title="Expand Directions"
                      >
                        Expand
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsDirectionsOpen(false)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-0.5 cursor-pointer ml-0.5"
                        title="Close"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-80 sm:w-88 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-150">
                      {/* Panel Header */}
                      <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-sm">
                          <Car className="w-4 h-4" />
                          <span>Route & Directions</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setIsDirectionsMinimized(true)}
                            className="p-1 text-white/80 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                            title="Minimize panel"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsDirectionsOpen(false)}
                            className="p-1 text-white/80 hover:text-white rounded hover:bg-white/10 transition-colors cursor-pointer"
                            title="Close panel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Inputs Section (Google Maps style From / To) */}
                      <div className="p-3 space-y-2 border-b border-gray-100 dark:border-gray-700">
                        {/* Origin (A) */}
                        <div className="relative" ref={searchDropdownRef}>
                          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => handleSearchInputChange(e.target.value)}
                              onFocus={() => {
                                if (searchQuery.trim().length >= 2) setIsSearchOpen(true);
                              }}
                              placeholder={technicianAddress || "Enter starting location..."}
                              className="text-xs bg-transparent text-gray-800 dark:text-gray-100 placeholder-gray-500 flex-1 min-w-0 focus:outline-none font-medium truncate"
                            />
                            {searchLoading && (
                              <RefreshCw className="w-3 h-3 text-blue-600 animate-spin flex-shrink-0" />
                            )}
                            {searchQuery && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchQuery("");
                                  setSearchResults([]);
                                  setIsSearchOpen(false);
                                }}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-0.5 cursor-pointer"
                                title="Clear"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                            {/* GPS Locate Button inside input */}
                            <button
                              type="button"
                              onClick={handleUseCurrentGPS}
                              className="p-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition-colors cursor-pointer flex-shrink-0"
                              title="Use current GPS location"
                            >
                              <Locate className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Search Dropdown */}
                          {isSearchOpen && searchResults.length > 0 && (
                            <div className="absolute left-0 top-full mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-[1500] max-h-48 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/80 animate-in fade-in zoom-in-95 duration-150">
                              {searchResults.map((item, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleSelectSearchResult(item)}
                                  className="w-full text-left p-2 hover:bg-blue-50 dark:hover:bg-blue-950/60 flex items-start gap-2 transition-colors cursor-pointer group"
                                >
                                  <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                                  <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-xs text-gray-800 dark:text-gray-100 truncate group-hover:text-blue-600">
                                      {item.name || item.display_name.split(",")[0]}
                                    </div>
                                    <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                      {item.display_name}
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Destination (B) */}
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0" />
                          <span className="truncate font-medium flex-1">
                            {activeRouteJobs.length} of {orderedJobs.length} Stops Routed
                          </span>
                          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-200/80 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                            {checkedJobIds.length}/{orderedJobs.length} Active
                          </span>
                        </div>
                      </div>

                      {/* 📡 FIELD AGENT LIVE STATUS & REAL-TIME SNAPSHOT */}
                      {(fieldAgentId || agentLiveState) && (
                        <div className="mx-3 mt-2 mb-1 p-2.5 bg-gradient-to-r from-blue-50/90 to-indigo-50/90 dark:from-slate-900/90 dark:to-blue-950/70 border border-blue-200 dark:border-blue-800/60 rounded-xl shadow-2xs text-xs space-y-1.5">
                          {/* Live Status Header */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-200 truncate">
                              <User className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                              <span className="truncate">
                                {agentLiveState?.agentName || (fieldAgentId ? `Agent #${fieldAgentId}` : "Technician Base")}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {agentLiveState?.locationIsStale !== undefined ? (
                                agentLiveState.locationIsStale ? (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                    ⚠️ Stale (&gt;10m)
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Live GPS
                                  </span>
                                )
                              ) : null}
                              <button
                                type="button"
                                onClick={() => fieldAgentId && fetchAgentLiveState(fieldAgentId)}
                                disabled={agentLiveLoading}
                                className="p-0.5 text-blue-600 hover:text-blue-800 dark:text-blue-400 hover:bg-blue-100/50 rounded transition-colors cursor-pointer"
                                title="Refresh Agent Live State"
                              >
                                <RefreshCw className={`w-3 h-3 ${agentLiveLoading ? "animate-spin" : ""}`} />
                              </button>
                            </div>
                          </div>

                          {/* Next Stop & ETA Breakdown */}
                          <div className="text-[11px] space-y-0.5 text-gray-700 dark:text-gray-300">
                            {agentLiveState?.locationAtUtc && (
                              <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400">
                                <span>Last GPS:</span>
                                <span>{new Date(agentLiveState.locationAtUtc).toLocaleTimeString()}</span>
                              </div>
                            )}

                            {agentLiveState?.straightLineDistanceKm != null && (
                              <div className="flex items-center justify-between">
                                <span className="text-gray-500 dark:text-gray-400" title="Straight-line distance and ETA estimated by Day Planner API">
                                  Straight-Line ({agentLiveState?.etaMethod || "Estimate"}):
                                </span>
                                <span className="font-semibold text-blue-700 dark:text-blue-300">
                                  {Number(agentLiveState.straightLineDistanceKm).toFixed(1)} km
                                  {agentLiveState.estimatedArrivalUtc && (
                                    <span className="ml-1 text-[10px] text-gray-500">
                                      (~{new Date(agentLiveState.estimatedArrivalUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
                                    </span>
                                  )}
                                </span>
                              </div>
                            )}

                            {agentLiveState?.nextStop && (
                              <div className="flex items-center justify-between pt-0.5 border-t border-blue-100 dark:border-blue-900/40">
                                <span className="text-gray-500 dark:text-gray-400">Next Destination:</span>
                                <span className="font-bold text-gray-800 dark:text-gray-200 truncate max-w-[150px]">
                                  {agentLiveState.nextStop.title || `#${agentLiveState.nextStop.jobNumber || agentLiveState.nextStop.id}`}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Route Stats (Distance & Duration) */}
                      {routeSummary && (
                        <div className="px-3 py-2 bg-blue-50/60 dark:bg-blue-950/40 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black text-blue-700 dark:text-blue-300">
                              {routeSummary.totalDistanceKm} km
                            </span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              ~{formatDuration(routeSummary.totalDurationMin)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsItineraryOpen(!isItineraryOpen)}
                            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <span>{isItineraryOpen ? "Hide Stops" : "Show Stops"}</span>
                            {isItineraryOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </div>
                      )}

                      {/* Stops List (Leaflet Routing Machine style) */}
                      {isItineraryOpen && orderedJobs.length > 0 && (
                        <div className="flex flex-col">
                          {/* Master Select All / Deselect All Bar */}
                          <div className="px-3 py-1.5 bg-gray-50/90 dark:bg-gray-800/90 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between text-xs">
                            <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700 dark:text-gray-300 select-none">
                              <input
                                type="checkbox"
                                checked={orderedJobs.length > 0 && checkedJobIds.length === orderedJobs.length}
                                ref={(input) => {
                                  if (input) {
                                    input.indeterminate =
                                      checkedJobIds.length > 0 && checkedJobIds.length < orderedJobs.length;
                                  }
                                }}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    handleSelectAllRoutes();
                                  } else {
                                    handleDeselectAllRoutes();
                                  }
                                }}
                                className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 cursor-pointer accent-blue-600"
                              />
                              <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300">
                                {checkedJobIds.length === orderedJobs.length
                                  ? "All Routes Selected"
                                  : checkedJobIds.length === 0
                                    ? "No Routes Selected"
                                    : `${checkedJobIds.length} of ${orderedJobs.length} Selected`}
                              </span>
                            </label>

                            <div className="flex items-center gap-1.5 text-[10px]">
                              <button
                                type="button"
                                onClick={handleSelectAllRoutes}
                                className="font-bold text-blue-600 dark:text-blue-400 hover:underline px-1.5 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
                              >
                                Select All
                              </button>
                              <span className="text-gray-300 dark:text-gray-600">|</span>
                              <button
                                type="button"
                                onClick={handleDeselectAllRoutes}
                                className="font-semibold text-gray-500 dark:text-gray-400 hover:underline px-1.5 py-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                              >
                                Clear
                              </button>
                            </div>
                          </div>

                          {/* Stops Scroll List */}
                          <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700/60 custom-scrollbar">
                            {orderedJobs.map((j) => {
                              const isChecked = checkedJobIds.includes(j.id);
                              const stopNum = stopIndexByJobId[j.id];
                              const leg = routeLegs.find((l) => l.targetJob?.id === j.id);
                              const distInfo = leg
                                ? { dist: leg.distanceText, dur: leg.durationText }
                                : jobDistances[j.id]
                                  ? { dist: jobDistances[j.id].distanceText, dur: jobDistances[j.id].durationText }
                                  : null;

                              return (
                                <div
                                  key={j.id}
                                  onClick={() => handleOpenJobOnMap(j)}
                                  className={`w-full text-left p-2.5 hover:bg-blue-50/80 dark:hover:bg-gray-700/70 flex items-center justify-between gap-2 transition-colors cursor-pointer group ${!isChecked ? "opacity-60 bg-gray-50/50 dark:bg-gray-900/30" : ""
                                    }`}
                                  title="Click to view this job's model & details on the map"
                                >
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {/* Individual Stop Checkbox */}
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => handleToggleJobRoute(j.id)}
                                      onClick={(e) => e.stopPropagation()}
                                      title={isChecked ? "Uncheck to hide this route & marker" : "Check to include in route"}
                                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 cursor-pointer accent-blue-600 flex-shrink-0"
                                    />

                                    {/* Stop Number Badge */}
                                    {isChecked && stopNum ? (
                                      isCompletedJob(j) ? (
                                        <span className="w-5 h-5 rounded-full bg-slate-500 text-white flex items-center justify-center font-black text-[9px] flex-shrink-0 shadow-xs" title="Completed Stop (Gray Pin on Map)">
                                          {stopNum}✓
                                        </span>
                                      ) : (
                                        <span className="w-5 h-5 rounded-full bg-blue-600 group-hover:bg-blue-700 text-white flex items-center justify-center font-black text-[10px] flex-shrink-0 shadow-xs transition-colors">
                                          {stopNum}
                                        </span>
                                      )
                                    ) : (
                                      <span className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                                        —
                                      </span>
                                    )}

                                    {/* Job Title & Details */}
                                    <div className="flex-1 min-w-0">
                                      <div className="font-bold text-xs text-gray-800 dark:text-gray-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center gap-1.5">
                                        <span className={`truncate ${!isChecked ? "line-through text-gray-400 dark:text-gray-500" : ""}`}>
                                          {j.title || `Job #${j.jobNumber || j.id}`}
                                        </span>
                                        {isCompletedJob(j) && j.averageRating != null && (
                                          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-200 dark:border-amber-800 flex-shrink-0">
                                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                                            <span>{Number(j.averageRating).toFixed(1)}</span>
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-1.5 truncate mt-0.5">
                                        {distInfo && (
                                          <span className={`font-bold flex-shrink-0 ${isChecked ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-500"}`}>
                                            {distInfo.dist} • {distInfo.dur}
                                          </span>
                                        )}
                                        {j.location && (
                                          <>
                                            <span className="text-gray-300 dark:text-gray-600 flex-shrink-0">•</span>
                                            <span className="truncate text-gray-500 dark:text-gray-400">
                                              {j.location}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Right Actions: "Only" solo route button & "View ➔" */}
                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => handleSoloJobRoute(j.id, e)}
                                      title="Show ONLY this job's route (isolate single route)"
                                      className="text-[9px] font-bold text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 transition-colors cursor-pointer"
                                    >
                                      Only
                                    </button>
                                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-300 group-hover:text-white group-hover:bg-blue-600 bg-blue-50 dark:bg-blue-900/40 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-700/70 transition-colors">
                                      View ➔
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 📍 UNMAPPED JOBS (Doc Page 3: "Maintain a separate list so jobs without coordinates remain accessible") */}
                      {unmappedJobs.length > 0 && (
                        <div className="border-t border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-2.5">
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                              <span>Unmapped Jobs ({unmappedJobs.length})</span>
                            </div>
                            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">No GPS coordinates</span>
                          </div>
                          <div className="space-y-1 max-h-36 overflow-y-auto custom-scrollbar">
                            {unmappedJobs.map((j) => (
                              <div
                                key={j.id}
                                onClick={() => setSelectedDetailJob(j)}
                                className="p-1.5 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-800/60 rounded-lg text-xs cursor-pointer hover:border-amber-400 hover:bg-amber-50/40 dark:hover:bg-amber-950/40 transition-all flex items-center justify-between shadow-2xs"
                                title="Click to view details of unmapped job"
                              >
                                <div className="truncate pr-2">
                                  <span className="font-bold text-gray-800 dark:text-gray-200">#{j.jobNumber || j.id}</span>{" "}
                                  <span className="text-gray-600 dark:text-gray-400 truncate">{j.title || j.workOrderTitle || "No Title"}</span>
                                </div>
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex-shrink-0">
                                  {j.statusName || "Pending"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Button: Google Maps Navigation */}
                      {googleMapsMultiStopUrl && (
                        <div className="p-2.5 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700">
                          <a
                            href={googleMapsMultiStopUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md text-xs cursor-pointer"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>Navigate in Google Maps</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 🖨️ PRINT-ONLY JOBS REFERENCE SHEET */}
          {visibleJobsOnMap.length > 0 && (
            <div className="hidden print:block mt-4 print-table">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                  Mapped Jobs Reference Sheet ({visibleJobsOnMap.length} Jobs)
                </h4>
                <div className="flex items-center gap-3 text-[10px] text-gray-600">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> Critical ({priorityCounts.critical})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span> High ({priorityCounts.high})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block"></span> Medium ({priorityCounts.medium})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block"></span> Low ({priorityCounts.low})</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block"></span> Completed ({priorityCounts.completed})</span>
                </div>
              </div>

              <table className="w-full text-[10px] border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="p-1.5 border border-gray-400 text-center w-12">Stop #</th>
                    <th className="p-1.5 border border-gray-400 text-left">Job #</th>
                    <th className="p-1.5 border border-gray-400 text-left">Title</th>
                    <th className="p-1.5 border border-gray-400 text-left">Priority</th>
                    <th className="p-1.5 border border-gray-400 text-left">Status</th>
                    <th className="p-1.5 border border-gray-400 text-left">Rating</th>
                    <th className="p-1.5 border border-gray-400 text-left">Technician</th>
                    <th className="p-1.5 border border-gray-400 text-left">Vendor</th>
                    <th className="p-1.5 border border-gray-400 text-left">Scheduled</th>
                    <th className="p-1.5 border border-gray-400 text-left">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPrintJobs.map((j, idx) => {
                    const stopNum = stopIndexByJobId[j.id];
                    return (
                      <tr key={j.id || idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                        <td className="p-1.5 border border-gray-300 text-center font-bold text-blue-700">
                          {stopNum ? (
                            <span className="inline-block w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] leading-4 text-center font-black">
                              {stopNum}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="p-1.5 border border-gray-300 font-mono font-bold text-blue-700">#{j.jobNumber || j.id}</td>
                        <td className="p-1.5 border border-gray-300 font-medium">{j.title || "—"}</td>
                        <td className="p-1.5 border border-gray-300">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${j.priorityName === "Critical" ? "bg-red-100 text-red-800" :
                            j.priorityName === "High" ? "bg-orange-100 text-orange-800" :
                              j.priorityName === "Medium" ? "bg-yellow-100 text-yellow-800" :
                                "bg-green-100 text-green-800"
                            }`}>
                            {j.priorityName || "Normal"}
                          </span>
                        </td>
                        <td className="p-1.5 border border-gray-300">{j.statusName || "Assigned"}</td>
                        <td className="p-1.5 border border-gray-300 font-semibold text-amber-700">
                          {isCompletedJob(j)
                            ? j.averageRating != null
                              ? `★ ${Number(j.averageRating).toFixed(1)} / 10.0`
                              : ""
                            : "—"}
                        </td>
                        <td className="p-1.5 border border-gray-300">{j.assignedUserName || "Unassigned"}</td>
                        <td className="p-1.5 border border-gray-300">{j.vendorName || "—"}</td>
                        <td className="p-1.5 border border-gray-300">
                          {j.startedAt
                            ? new Date(j.startedAt).toLocaleString([], {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                            : "—"}
                        </td>
                        <td className="p-1.5 border border-gray-300 truncate max-w-[180px]">{j.location || "N/A"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* ── 4. TABLE VIEW ───────────────────────────────────────────────── */
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <span>Scheduled Jobs List ({filteredJobs.length})</span>
                {fieldAgentId && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                    Filtered by Agent #{fieldAgentId}
                  </span>
                )}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {meta?.startDate || startDate} to {meta?.endDate || endDate} • {meta?.totalJobs || filteredJobs.length} Total Jobs
              </p>
            </div>
            {fieldAgentId && (
              <button
                type="button"
                onClick={() => setFieldAgentId("")}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Clear Agent Filter
              </button>
            )}
          </div>

          {/* ── 👥 Active Field Agents Status Bar (for Admin & Vendor with Multiple Agents) ── */}
          {uniqueAgents.length > 0 && (
            <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/60 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-bold text-[11px] text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Assigned Field Agents ({uniqueAgents.length}) • Live GPS Tracking
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => fetchAllAgentsLiveStatus(uniqueAgents)}
                  className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                  title="Refresh live status for all assigned agents"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh All Agents</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {uniqueAgents.map((agent) => {
                  const status = agentStatusMap[String(agent.id)];
                  const isSelected = String(fieldAgentId) === String(agent.id);
                  return (
                    <div
                      key={agent.id}
                      onClick={() => {
                        setFieldAgentId(isSelected ? "" : String(agent.id));
                      }}
                      className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between shadow-2xs group ${isSelected
                        ? "bg-blue-50/80 dark:bg-blue-950/60 border-blue-400 shadow-blue-100"
                        : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300"
                        }`}
                      title={isSelected ? "Click to clear filter" : "Click to filter table by this agent"}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-xs text-gray-900 dark:text-gray-100 truncate group-hover:text-blue-600">
                          {agent.name}
                        </div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                          {agent.jobsCount} job{agent.jobsCount > 1 ? "s" : ""}
                          {agent.vendorName ? ` • ${agent.vendorName}` : ""}
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        {status?.isLive ? (
                          status.locationIsStale ? (
                            <span
                              className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
                              title={`Last GPS: ${status.locationAtUtc ? new Date(status.locationAtUtc).toLocaleTimeString() : "N/A"}`}
                            >
                              ⚠️ Stale
                            </span>
                          ) : (
                            <span
                              className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1"
                              title={`Live GPS active: ${status.locationAtUtc ? new Date(status.locationAtUtc).toLocaleTimeString() : "Recent"}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live
                            </span>
                          )
                        ) : (
                          <span
                            className="px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-gray-100 text-gray-500 border border-gray-200"
                            title="No live GPS coordinates reported yet"
                          >
                            Standby
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mobile Card List for Day Planner Table View */}
          <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-700/70">
            {filteredJobs.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">
                No jobs found matching the selected filters.
              </div>
            ) : (
              filteredJobs.map((job) => (
                <div key={job.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400">
                        #{job.jobNumber || job.id}
                      </span>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {job.title}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300 flex-shrink-0">
                      {job.statusName || "Assigned"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                    <MapPin className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                    <span className="truncate">{job.location || "N/A"}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {jobDistances[job.id] ? (
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode("MAP");
                          setTimeout(() => handleOpenJobOnMap(job), 250);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold text-xs"
                      >
                        <span>{jobDistances[job.id].distanceText}</span>
                        <span className="text-[10px] opacity-80">
                          (~{jobDistances[job.id].durationText})
                        </span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-400">
                        {job.priorityName || "Normal"}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedDetailJob(job)}
                      className="px-3 py-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl border border-indigo-200 dark:border-indigo-800"
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-700 dark:text-gray-300">
              <thead className="bg-gray-50 dark:bg-gray-700/50 text-[11px] uppercase font-bold text-gray-500 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="p-3">Job #</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Rating</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Technician</th>
                  <th className="p-3">Agent Live Status</th>
                  <th className="p-3">Distance & ETA</th>
                  <th className="p-3">Vendor</th>
                  <th className="p-3">Scheduled At</th>
                  <th className="p-3">Location</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="p-8 text-center text-gray-400">
                      No jobs found matching the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((job) => {
                    const statusInfo = job.assignedUserId ? agentStatusMap[String(job.assignedUserId)] : null;
                    return (
                      <tr
                        key={job.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors"
                      >
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                          #{job.jobNumber || job.id}
                        </td>
                        <td className="p-3 font-semibold text-gray-900 dark:text-gray-100 max-w-[200px] truncate">
                          {job.title}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                            {job.statusName || "Assigned"}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {renderStarRating(job)}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${job.priorityName === "Critical"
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
                        </td>
                        <td className="p-3 whitespace-nowrap text-gray-800 dark:text-gray-200 font-medium">
                          {job.assignedUserName ? (
                            <span className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-[10px] flex items-center justify-center">
                                {job.assignedUserName.charAt(0).toUpperCase()}
                              </span>
                              <span>{job.assignedUserName}</span>
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {job.assignedUserId ? (
                            statusInfo?.loading ? (
                              <span className="text-[10px] text-gray-400 flex items-center gap-1 animate-pulse">
                                <RefreshCw className="w-3 h-3 animate-spin" /> Checking...
                              </span>
                            ) : statusInfo?.isLive ? (
                              statusInfo.locationIsStale ? (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                  title={`Last GPS: ${statusInfo.locationAtUtc ? new Date(statusInfo.locationAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "N/A"}`}
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  ⚠️ Stale (&gt;10m)
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  title={`Live GPS recorded: ${statusInfo.locationAtUtc ? new Date(statusInfo.locationAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Recent"}`}
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  🟢 Live GPS
                                </span>
                              )
                            ) : (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700"
                                title="No live GPS coordinates reported yet"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                                Standby
                              </span>
                            )
                          ) : (
                            <span className="text-gray-400 italic text-[11px]">—</span>
                          )}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {jobDistances[job.id] ? (
                            <button
                              type="button"
                              onClick={() => {
                                setViewMode("MAP");
                                setTimeout(() => handleOpenJobOnMap(job), 250);
                              }}
                              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/40 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 font-bold text-xs transition-all cursor-pointer shadow-2xs group"
                              title="Click to view this job on map"
                            >
                              <span className="group-hover:scale-110 transition-transform">🚗</span>
                              <span>{jobDistances[job.id].distanceText}</span>
                              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                                (~{jobDistances[job.id].durationText})
                              </span>
                              <MapPin className="w-3 h-3 text-blue-500 opacity-60 group-hover:opacity-100" />
                            </button>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="p-3 whitespace-nowrap text-gray-600 dark:text-gray-300">
                          {job.vendorName || "—"}
                        </td>
                        <td className="p-3 whitespace-nowrap text-gray-500">
                          {job.startedAt
                            ? new Date(job.startedAt).toLocaleString([], {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                            : "—"}
                        </td>
                        <td className="p-3 max-w-[180px] truncate text-gray-500">
                          📍 {job.location || "N/A"}
                        </td>
                        <td className="p-3 whitespace-nowrap text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedDetailJob(job)}
                            className="px-2.5 py-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer shadow-2xs"
                            title="Open Job Details Modal"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* ── PRINT & CUSTOM MAP STYLESHEET ──────────────────────────────────── */}
      <style>{`
        .custom-stop-marker {
          background: transparent !important;
          border: none !important;
        }
        .custom-route-badge {
          background: transparent !important;
          border: none !important;
        }
        .dark .route-badge-pill {
          background: #1e293b !important;
          color: #f1f5f9 !important;
          border-color: #3b82f6 !important;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6) !important;
        }
        .dark .route-badge-rating {
          background: rgba(120, 53, 15, 0.5) !important;
          color: #fcd34d !important;
          border-color: rgba(245, 158, 11, 0.5) !important;
        }
        .custom-technician-marker {
          background: transparent !important;
          border: none !important;
        }
        @page {
          size: auto;
          margin: 8mm;
        }

        @media print {
          @page {
            size: auto;
            margin: 8mm;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          body {
            background: #ffffff !important;
            color: #0f172a !important;
          }

          aside,
          nav,
          header,
          footer,
          .no-print,
          .leaflet-control-container,
          .leaflet-control-zoom,
          .leaflet-control-attribution,
          .leaflet-control-geosearch,
          .geosearch {
            display: none !important;
          }

          body * {
            visibility: hidden;
          }

          .day-planner-printable-area,
          .day-planner-printable-area * {
            visibility: visible;
          }

          .day-planner-printable-area {
            position: absolute !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 1040px !important;
            margin: 0 auto !important;
            padding: 0 !important;
            display: block !important;
            background: #ffffff !important;
          }

          .day-planner-map-card {
            border: 1px solid #cbd5e1 !important;
            box-shadow: none !important;
            border-radius: 8px !important;
            overflow: hidden !important;
            background: #ffffff !important;
            max-width: 1020px !important;
            width: 100% !important;
            margin: 0 auto !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          .day-planner-map-container {
            position: relative !important;
            height: 480px !important;
            max-width: 1020px !important;
            width: 100% !important;
            margin: 0 auto !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            overflow: hidden !important;
          }

          .day-planner-map-container .leaflet-container {
            position: relative !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
            width: 1020px !important;
            min-width: 1020px !important;
            max-width: 1020px !important;
            height: 480px !important;
            background: #f1f5f9 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .leaflet-tile,
          .leaflet-tile-container img,
          .leaflet-marker-icon,
          .leaflet-marker-shadow {
            max-width: none !important;
            max-height: none !important;
            opacity: 1 !important;
            visibility: visible !important;
            display: block !important;
            transition: none !important;
            animation: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .custom-route-badge,
          .route-badge-pill {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .print-table {
            page-break-before: always !important;
            break-before: page !important;
            margin-top: 15px !important;
          }

          .print-table table {
            page-break-inside: auto;
          }

          .print-table tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }

          .print-table thead {
            display: table-header-group;
          }
        }
        `}</style>

      {/* 📋 JOB FULL DETAILS MODAL */}
      {selectedDetailJob && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden text-gray-800 dark:text-gray-100 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                <h3 className="font-bold text-base">
                  Job Details: {selectedDetailJob.jobNumber || `#${selectedDetailJob.id}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetailJob(null)}
                className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                  {selectedDetailJob.title}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
                  📍 {selectedDetailJob.location || "N/A"}
                </p>
              </div>

              {/* Priority & Status Badges */}
              <div className="flex flex-wrap gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Status: {selectedDetailJob.statusName || "N/A"}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  Priority: {selectedDetailJob.priorityName || "N/A"}
                </span>
                {selectedDetailJob.categoryName && (
                  <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    {selectedDetailJob.categoryName}
                  </span>
                )}
              </div>

              {/* ⭐ CUSTOMER RATING & PERFORMANCE (FOR COMPLETED / RATED JOBS) */}
              {isCompletedJob(selectedDetailJob) && (
                <div className="p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 rounded-xl border border-amber-200 dark:border-amber-800/60 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                      <span>Customer Rating & Performance</span>
                    </span>
                    {selectedDetailJob.averageRating != null ? (
                      <span className="text-sm font-black text-amber-800 dark:text-amber-300 flex items-center gap-1">
                        <span>⭐</span>
                        <span>{Number(selectedDetailJob.averageRating).toFixed(1)} / 10.0</span>
                      </span>
                    ) : (
                      <span className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Not rated yet
                      </span>
                    )}
                  </div>

                  {/* 5-star visual row */}
                  {selectedDetailJob.averageRating != null && (
                    <div className="flex items-center gap-1 text-amber-500 mb-2.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const r = Number(selectedDetailJob.averageRating || 0);
                        return (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${r >= star
                              ? "fill-amber-400 text-amber-500"
                              : r >= star - 0.5
                                ? "fill-amber-300 text-amber-500"
                                : "text-gray-300 dark:text-gray-600"
                              }`}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Rating Breakdown */}
                  {(selectedDetailJob.onTimeRate != null ||
                    selectedDetailJob.costingRate != null ||
                    selectedDetailJob.professionalismRate != null) && (
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-amber-200/70 dark:border-amber-800/50 text-[11px]">
                        {selectedDetailJob.onTimeRate != null && (
                          <div className="p-1.5 bg-white/80 dark:bg-slate-900/70 rounded-lg text-center border border-amber-100 dark:border-amber-900/40">
                            <span className="text-gray-500 dark:text-gray-400 block text-[10px]">On-Time</span>
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                              ⭐ {Number(selectedDetailJob.onTimeRate).toFixed(1)}
                            </span>
                          </div>
                        )}
                        {selectedDetailJob.costingRate != null && (
                          <div className="p-1.5 bg-white/80 dark:bg-slate-900/70 rounded-lg text-center border border-amber-100 dark:border-amber-900/40">
                            <span className="text-gray-500 dark:text-gray-400 block text-[10px]">Costing</span>
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                              ⭐ {Number(selectedDetailJob.costingRate).toFixed(1)}
                            </span>
                          </div>
                        )}
                        {selectedDetailJob.professionalismRate != null && (
                          <div className="p-1.5 bg-white/80 dark:bg-slate-900/70 rounded-lg text-center border border-amber-100 dark:border-amber-900/40">
                            <span className="text-gray-500 dark:text-gray-400 block text-[10px]">Professionalism</span>
                            <span className="font-bold text-amber-800 dark:text-amber-300">
                              ⭐ {Number(selectedDetailJob.professionalismRate).toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                  {/* Customer Feedback Comments */}
                  {selectedDetailJob.ratingComments && (
                    <div className="mt-2 pt-2 border-t border-amber-200/70 dark:border-amber-800/50 text-xs">
                      <span className="text-gray-500 dark:text-gray-400 block text-[10px] font-bold uppercase tracking-wider">
                        Customer Feedback
                      </span>
                      <p className="italic text-gray-700 dark:text-gray-300 mt-0.5">
                        "{selectedDetailJob.ratingComments}"
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Distance from Technician if available */}
              {technicianCoords && jobDistances[selectedDetailJob.id] && (
                <div className="p-3 bg-blue-50 dark:bg-slate-900/90 rounded-xl border border-blue-200 dark:border-slate-700 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400 block">Distance from Field Tech</span>
                    <span className="font-bold text-blue-700 dark:text-blue-300 text-sm">
                      {jobDistances[selectedDetailJob.id].distanceText} • {jobDistances[selectedDetailJob.id].durationText} driving
                    </span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${technicianCoords[0]},${technicianCoords[1]}&destination=${selectedDetailJob.latNum || selectedDetailJob.latitude},${selectedDetailJob.lngNum || selectedDetailJob.longitude}&travelmode=driving`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Navigate</span>
                  </a>
                </div>
              )}

              {/* Description */}
              {selectedDetailJob.description && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">
                    Description
                  </label>
                  <p className="text-xs leading-relaxed text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-slate-900/60 p-3 rounded-xl border border-gray-200 dark:border-slate-700 whitespace-pre-wrap">
                    {selectedDetailJob.description}
                  </p>
                </div>
              )}

              {/* Grid Metadata */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-gray-200 dark:border-slate-700">
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block">Requester</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selectedDetailJob.clientName || selectedDetailJob.customerName || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block">Vendor</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selectedDetailJob.vendorName || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block">Assigned Tech</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selectedDetailJob.assignedUserName || "Unassigned"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block">Scheduled Date</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selectedDetailJob.startedAt
                      ? new Date(selectedDetailJob.startedAt).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const jobToFocus = selectedDetailJob;
                  setSelectedDetailJob(null);
                  handleOpenJobOnMap(jobToFocus);
                }}
                className="px-3.5 py-2 bg-blue-50 dark:bg-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-800 text-blue-700 dark:text-blue-300 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-blue-200 dark:border-blue-700"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Show on Map</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDetailJob(null)}
                className="px-4 py-2 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-800 dark:text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DayPlannerPage;
