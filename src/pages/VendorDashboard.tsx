import BottomNavigation from "../components/layout/BottomNavigation";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  Settings,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  ChevronDown,
  BarChart3,
  Clock,
  CheckCircle,
  AlertTriangle,
  UserPlus,
  MapPin,
  User2,
  Lock,
  ShoppingCart,
  XCircle,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import VendorUserManagement from "../components/vendor/VendorUserManagement";
import VendorTeamManagement from "../components/vendor/VendorTeamManagement";
import VendorJobManagement from "../components/vendor/VendorJobManagement";
import VendorLogs from "../components/vendor/VendorLogs";
import VendorSettings from "../components/vendor/VendorSettings";
import { roleSidebarConfig } from "../services/roleSidebarConfig";
import ClientManagement from "../components/vendor/VendorclientManagment";
import PrivateFooter from "../components/Privatefooter";
import ScheduleJobDashboard from "../components/vendor/ScheduleJob";
import { apiService, BASE_URL } from "../services/api";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import ViewLocationModal from "../components/Model/MapViewLocationModel";
import ProductManagement from "../components/vendor/ProductView";
import { getLocalDateTime } from "../services/utils";
import ShopCartSidebar from "../components/vendor/ProductAddToCardView";
import AssetTracking from "../components/admin/AssetTraking";
import CountryCurrencySelector from "../services/currencyButton";
import SupportManagement from "../components/vendor/Support";
import ReportSection from "../components/admin/ReportSection";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import StatsSkeleton from "../services/StateSkeleton";
import ChartSkeleton from "../services/ChartSkeleton";
import PieChartSkeleton from "../services/PieChartSkeleton";
import TableSkeleton from "../services/TableSkeleton";
import CalendarSkeleton from "../services/Calendar";
import InvoiceManagement from "../components/admin/JobInvoiceManagment";
import DayPlannerPage from "./DayPlannerPage";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import SearchControl from "../components/Model/SearchControl";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const FixMapResize = ({ loading }) => {
  const map = useMap();

  useEffect(() => {
    if (!loading) {
      setTimeout(() => {
        map.invalidateSize();
      }, 300);
    }
  }, [loading]);

  return null;
};


// ðŸ”´ Critical (Highest)
const criticalIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  iconSize: [32, 32],
});

// ðŸŸ  High
const highIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/orange-dot.png",
  iconSize: [32, 32],
});

// ðŸŸ¡ Medium
const mediumIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  iconSize: [32, 32],
});

// ðŸŸ¢ Low
const lowIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32],
});


const MapLoading = () => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-gray-50">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-3 text-sm text-gray-500">Loading map data...</p>
    </div>
  );
};

const VendorDashboard = () => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotification] = useState([]);
  const profileMenuRef = useRef(null);
  const notificationMenuRef = useRef(null);
  const [loadingSkelton, setLoadingSkelton] = useState(false);
  const [jobGeos, setJobGeos] = useState([]);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [loadingMap, setLoadingMap] = useState(false);
  const [open, setOpen] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [jobOptions, setJobOptions] = useState([]);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState();
  const [showModal, setShowModal] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [hasCartItems, setHasCartItems] = useState(
    localStorage.getItem("cartCount") === "true",
  );
  const [VendorDetail, setVendorDetail] = useState();

  useEffect(() => {
    const handleCartUpdate = () => {
      const updated = localStorage.getItem("cartCount") === "true";
      setHasCartItems(updated);
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
    start: "",
    estimatedHours: "",
    end: "",
    assignedUserId: 0,
    teamId: 0,
    jobid: 0,
    startedAt: null,
  });

  const navigate = useNavigate();

  const DashboardHome = () => {
    const stats = [
      {
        name: "Active Jobs",
        value: VendorDetail?.activeJobs || 0,

        changeType: "increase",
        icon: Briefcase,
      },
      {
        name: "Team Members",
        value: VendorDetail?.teamMembers || 0,

        changeType: "increase",
        icon: Users,
      },
      {
        name: "Completed This Week",
        value: VendorDetail?.completedThisWeek || 0,

        changeType: "increase",
        icon: CheckCircle,
      },
      {
        name: "Response Time (Avg)",
        value: VendorDetail?.avgResponseTimeHours || 0,
        changeType: "decrease",
        icon: Clock,
      },
    ];

    const getStatusBadge = (status: string) => {
      const statusConfig = {
        Active: {
          color: "bg-green-100 text-green-800",
          icon: CheckCircle,
          text: "Active",
        },
        Pending: {
          color: "bg-yellow-100 text-yellow-800",
          icon: Clock,
          text: "Pending",
        },
        Suspended: {
          color: "bg-orange-100 text-orange-800",
          icon: XCircle,
          text: "Suspended",
        },
        Rejected: {
          color: "bg-red-100 text-red-800",
          icon: XCircle,
          text: "Rejected",
        },
      } as const;

      // fallback config if status not matched
      const config = statusConfig[status as keyof typeof statusConfig] ?? {
        color: "bg-gray-100 text-gray-800",
        icon: XCircle,
        text: status || "Unknown",
      };

      const Icon = config.icon;

      return (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
        >
          <Icon className="w-3 h-3 mr-1" />
          {config.text}
        </span>
      );
    };

    const getIconByPriority = (priority) => {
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
    console.log("formData", formData);

    useEffect(() => {
      if (!userMenuOpen && !open) return;

      const handleClickOutside = (e) => {
        if (
          profileMenuRef.current &&
          !profileMenuRef.current.contains(e.target)
        ) {
          setUserMenuOpen(false);
        }

        if (
          notificationMenuRef.current &&
          !notificationMenuRef.current.contains(e.target)
        ) {
          setOpen(false);
        }
      };

      document.addEventListener("click", handleClickOutside, true);

      return () => {
        document.removeEventListener("click", handleClickOutside, true);
      };
    }, [userMenuOpen, open]);


    const getPriorityBadge = (priority: string) => {
      const priorityConfig = {
        High: { color: "bg-red-100 text-red-800", text: "High" },
        Medium: { color: "bg-yellow-100 text-yellow-800", text: "Medium" },
        Low: { color: "bg-green-100 text-green-800", text: "Low" },
      };

      const config = priorityConfig[
        priority as keyof typeof priorityConfig
      ] || {
        color: "bg-gray-100 text-gray-500",
        text: "Unknown",
      };

      return (
        <span
          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${config.color}`}
        >
          {config.text}
        </span>
      );
    };

    return (
      <div className="">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-xl p-4 sm:p-6 text-white">
          <h1 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-sm sm:text-base text-green-100">
            Here's your team's performance overview for today.
          </p>
        </div>
        <ViewLocationModal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          latitude={Number(selectedJob?.latitude)}
          longitude={Number(selectedJob?.longitude)}
          serviceRadius={Number(selectedJob?.serviceRange * 1000) || 20000}
        />

        <div className="bg-white rounded-2xl shadow-md border border-gray-200 mt-6 overflow-hidden">

          {/* HEADER */}
          <div className="p-3 border-b border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h3 className="text-lg font-semibold dark:text-gray-200 text-gray-800">
              Job Location Overview
            </h3>

            <div className="flex items-center gap-4">
              <div className="w-[180px]">
                <label className="text-xs font-medium dark:text-gray-200 text-gray-500">
                  Priority
                </label>

                <select
                  value={priorityFilter || ""}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="mt-1 w-full border dark:bg-gray-800 border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  {priorities?.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* BODY */}
          <div className="relative h-[320px] sm:h-[500px] w-full">

            {/* âœ… MAP ALWAYS RENDER */}
            <MapContainer
              center={[20, 0]}   // ðŸŒ center of world
              zoom={2}           // ðŸŒ full world view
              minZoom={2}

              className="h-full w-full dark:bg-slate-900"
            >
              <FixMapResize loading={loadingMap} />
              <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />

              {/* ðŸ·ï¸ Labels */}
              <TileLayer url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" />

              <SearchControl />

              {jobGeos?.map((job) => (
                <Marker
                  key={job.jobNumber}
                  position={[job.latitude, job.longitude]}
                  icon={getIconByPriority(job.priorityName)}
                >
                  <Popup>
                    <div className="w-[240px] max-w-[calc(100vw-4rem)] sm:w-[280px] text-sm font-medium">

                      {/* HEADER */}
                      <div className="mb-2">
                        <h3 className="font-semibold text-gray-900 text-base leading-tight">
                          {job.title}
                        </h3>

                        <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                          ðŸ“ {job.location || "N/A"}
                        </p>
                      </div>

                      {/* DESCRIPTION */}
                      <p className="text-gray-600 text-xs leading-relaxed line-clamp-3 mb-3">
                        {job?.description || "No description available"}
                      </p>

                      {/* TAGS */}
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span
                          className={`text-[11px] px-2 py-[3px] rounded-full font-semibold tracking-wide
        ${job.priorityName === "Critical"
                              ? "bg-red-100 text-red-700"
                              : job.priorityName === "High"
                                ? "bg-orange-100 text-orange-700"
                                : job.priorityName === "Medium"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-green-100 text-green-700"
                            }`}
                        >
                          {job.priorityName || "N/A"}
                        </span>

                        <span className="text-[11px] px-2 py-[3px] rounded-full bg-blue-100 text-blue-700 font-semibold">
                          {job.statusName || "N/A"}
                        </span>

                        <span className="text-[11px] px-2 py-[3px] rounded-full bg-purple-100 text-purple-700 font-semibold">
                          {job.categoryName || "Uncategorized"}
                        </span>
                      </div>

                      {/* DIVIDER */}
                      <div className="border-t border-gray-200 my-2"></div>

                      {/* DETAILS */}
                      <div className="text-xs text-gray-700 space-y-1">

                        {(job.clientName || job.customerName) && (
                          <p className="flex justify-between">
                            <span className="text-gray-500">Requester</span>
                            <span className="font-medium text-gray-800 truncate max-w-[140px] text-right">
                              {job.clientName || job.customerName}
                            </span>
                          </p>
                        )}

                        {job.vendorName && (
                          <p className="flex justify-between">
                            <span className="text-gray-500">Vendor</span>
                            <span className="font-medium text-gray-800 truncate max-w-[140px] text-right">
                              {job.vendorName}
                            </span>
                          </p>
                        )}

                        {job.assignedUserName && (
                          <p className="flex justify-between">
                            <span className="text-gray-500">Assigned</span>
                            <span className="font-medium text-gray-800 truncate max-w-[140px] text-right">
                              {job.assignedUserName}
                            </span>
                          </p>
                        )}

                        {job.branchName && (
                          <p className="flex justify-between">
                            <span className="text-gray-500">Branch</span>
                            <span className="font-medium text-gray-800 truncate max-w-[140px] text-right">
                              {job.branchName}
                            </span>
                          </p>
                        )}

                        {job.teamName && (
                          <p className="flex justify-between">
                            <span className="text-gray-500">Team</span>
                            <span className="font-medium text-gray-800 truncate max-w-[140px] text-right">
                              {job.teamName}
                            </span>
                          </p>
                        )}

                      </div>

                      {/* FOOTER */}
                      <div className="mt-3 pt-2 border-t text-[11px] text-gray-400 flex justify-between items-center">
                        <span>#{job.jobNumber}</span>

                        {/* OPTIONAL ACTION */}

                      </div>

                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            {/* âœ… LOADER OVERLAY */}
            {loadingMap && (
              <div className="absolute inset-0 bg-white/70 dark:bg-black/60 flex items-center justify-center z-[1000]">
                <MapLoading />
              </div>
            )}

            {/* âœ… EMPTY STATE */}
            {!loadingSkelton && jobGeos?.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-200 z-[500]">
                No  locations wise jobs found
              </div>
            )}

          </div>
        </div>

        {/* Stats Grid */}
        {loadingSkelton ? (
          <StatsSkeleton />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-4">
            {stats.map((stat) => (
              <div
                key={stat.name}
                className="bg-white rounded-xl shadow-sm p-3.5 sm:p-6 border border-gray-200"
              >
                <div className="flex items-center gap-2.5 sm:gap-4">
                  <div className="flex-shrink-0">
                    <div className="bg-green-100 p-2 sm:p-3 rounded-lg">
                      <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">
                      {stat.name}
                    </p>
                    <div className="flex flex-wrap items-baseline gap-1 sm:gap-2">
                      <p className="text-xl sm:text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </p>
                      <p
                        className={`ml-2 text-sm font-medium ${stat.changeType === "increase"
                          ? "text-green-600"
                          : "text-red-600"
                          }`}
                      >
                        {stat.change}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
          {/* Weekly Jobs Chart */}
          {loadingSkelton ? (
            <ChartSkeleton />
          ) : !VendorDetail?.weeklyJobStatus?.length ? (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Weekly Job Status
              </h3>

              <div className="h-[300px] flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <p className="text-sm font-semibold text-gray-700">No Data Available</p>
                <p className="text-xs text-gray-500 mt-1">
                  Weekly job records not found.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Weekly Job Status
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={VendorDetail?.weeklyJobStatus || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="completed" fill="#10B981" name="Completed" />
                  <Bar dataKey="inProgress" fill="#3B82F6" name="In Progress" />
                  <Bar dataKey="pending" fill="#F59E0B" name="Pending" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Response Time Trend */}
          {loadingSkelton ? (
            <PieChartSkeleton />
          ) : !VendorDetail?.responseTimeTrend?.length ? (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Response Time Trend
              </h3>

              <div className="h-[300px] flex flex-col items-center justify-center text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <p className="text-sm font-semibold text-gray-700">No Data Available</p>
                <p className="text-xs text-gray-500 mt-1">
                  Response time records not found.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Response Time Trend
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={VendorDetail?.responseTimeTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="time"
                    stroke="#3B82F6"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>


        {loadingSkelton ? (
          <CalendarSkeleton />
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Recent Schedule Jobs
                </h3>
                <Link
                  to="/vendor/Schedule"
                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  View all →
                </Link>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="p-3 sm:p-4 bg-white dark:bg-gray-700 rounded-lg shadow min-w-[580px] md:min-w-0">
                <Calendar
                  localizer={localizer}
                  events={jobs.map((job) => ({
                    ...job,
                    title: `${job.title}`,
                  }))}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: 500 }}
                  className={`
        rounded-lg text-gray-900 dark:text-white
        dark:[&_.rbc-toolbar]:bg-gray-800
        dark:[&_.rbc-toolbar]:text-white
        dark:[&_.rbc-time-view]:bg-gray-800
        dark:[&_.rbc-month-view]:bg-gray-800
        dark:[&_.rbc-day-bg]:bg-gray-800
      `}
                  selectable
                  onSelectEvent={(event) => handleEventClick(event)}
                  eventPropGetter={(event) => {
                    let bgColor = "#6b7280"; // default gray
                    switch (event.statusId || event.status) {
                      case 1:
                        bgColor = "#fbbf24";
                        break; // yellow
                      case 2:
                        bgColor = "#10b981";
                        break; // green
                      case 3:
                        bgColor = "#ef4444";
                        break; // red
                      case 4:
                        bgColor = "#3b82f6";
                        break; // blue
                      case 5:
                        bgColor = "#f59e0b";
                        break; // orange
                      case 6:
                        bgColor = "#22c55e";
                        break; // light green
                      case 7:
                        bgColor = "#9ca3af";
                        break; // gray
                      case 8:
                        bgColor = "#6366f1";
                        break; // indigo
                      case 9:
                        bgColor = "#000000";
                        break; // black
                      default:
                        bgColor = "#6b7280";
                    }

                    return {
                      style: {
                        backgroundColor: bgColor,
                        color: "white",
                        borderRadius: "12px", // softer rounded corners
                        padding: "4px 8px", // more breathing space
                        border: "none",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)", // subtle shadow
                        fontSize: "13px", // slightly bigger for readability
                        fontWeight: 400,
                        lineHeight: 1.3,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      },
                    };
                  }}
                  components={{
                    toolbar: (toolbarProps) => (
                      <div className="rbc-toolbar flex flex-wrap justify-between items-center mb-2 gap-2">
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          <button
                            className="px-3 py-1 rounded-md text-sm font-medium 
                          bg-gray-200 text-gray-800 hover:bg-gray-300 
                          dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                            onClick={() => toolbarProps.onNavigate("TODAY")}
                          >
                            Today
                          </button>
                          <button
                            className="px-3 py-1 rounded-md text-sm font-medium 
                          bg-gray-200 text-gray-800 hover:bg-gray-300 
                          dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                            onClick={() => toolbarProps.onNavigate("PREV")}
                          >
                            Back
                          </button>
                          <button
                            className="px-3 py-1 rounded-md text-sm font-medium 
                          bg-gray-200 text-gray-800 hover:bg-gray-300 
                          dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                            onClick={() => toolbarProps.onNavigate("NEXT")}
                          >
                            Next
                          </button>
                        </div>

                        <h2 className="font-semibold text-lg">
                          {toolbarProps.label}
                        </h2>

                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {["month", "week", "day", "agenda"].map((view) => (
                            <button
                              key={view}
                              onClick={() => toolbarProps.onView(view)}
                              className={`px-3 py-1 rounded-md text-sm font-medium
                    bg-gray-200 text-gray-800 hover:bg-gray-300
                    dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600
                    ${toolbarProps.view === view ? "ring-2 ring-blue-400 dark:ring-blue-300" : ""}`}
                            >
                              {view ? view.charAt(0).toUpperCase() + view.slice(1) : ""}
                            </button>
                          ))}
                        </div>
                      </div>
                    ),

                    event: ({ event }) => (
                      <div
                        className="max-h-16 overflow-y-auto"
                        title={`${event.title} - ${event.statusName || event.status}`} // native tooltip
                      >
                        <strong className="block truncate">
                          {event.title}
                        </strong>
                      </div>
                    ),
                  }}
                />
              </div>
            </div>
          </div>
        )}
        {/* Recent Jobs */}
        {loadingSkelton ? (
          <TableSkeleton />
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Recent Jobs
                </h3>
                {notifications?.length > 0 && <Link
                  to="/vendor/jobs"
                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  View all â†’
                </Link>}
              </div>
            </div>
            {notifications?.length > 0 ? (
              <>
                <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-700">
                  {notifications?.slice(0, 5).map((job) => (
                    <div key={job.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 dark:text-white leading-snug">
                            {job.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            Job #{job.id}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {getStatusBadge(job.statusName)}
                          {getPriorityBadge(job.priorityName)}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                        <button
                          type="button"
                          onClick={() => {
                            setIsViewOpen(true);
                            setSelectedJob(job);
                          }}
                          className="flex items-center gap-1.5 min-w-0 text-left"
                        >
                          <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span className="truncate">{job.location || "N/A"}</span>
                        </button>
                        <span className="shrink-0 text-gray-500">{job.technician || "N/A"}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Job Details
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Location
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Technician
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Priority
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200 ">
                      {notifications?.slice(0, 5).map((job) => (
                        <tr
                          key={job.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {job.title}
                              </div>
                              <div className="text-xs text-gray-500">
                                Job #{job.id}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center text-sm text-gray-900">
                              <MapPin
                                onClick={() => {
                                  setIsViewOpen(true);
                                  setSelectedJob(job);
                                }}
                                className="w-4 h-4 mr-2 text-blue-500 cursor-pointer"
                              />
                              <span
                                className="max-w-[150px] truncate block"
                                title={job.location}
                              >
                                {job.location}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {job.technician || "N/A"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getPriorityBadge(job.priorityName)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(job.statusName)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : <div className="p-10 flex flex-col items-center justify-center text-center">
              <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 text-xl">
                ðŸ’¼
              </div>

              <p className="mt-3 text-sm font-semibold text-gray-700">
                No jobs found
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Recent jobs will appear here
              </p>
            </div>}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          <Link
            to="/vendor/users"
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <UserPlus className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Add Team Member
                </h3>
                <p className="text-sm text-gray-600">
                  Invite new technicians to your team
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/vendor/jobs"
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  View All Jobs
                </h3>
                <p className="text-sm text-gray-600">
                  Manage and track job progress
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/vendor/teams"
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Manage Teams
                </h3>
                <p className="text-sm text-gray-600">
                  Organize and assign team members
                </p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    );
  };

  const menus = roleSidebarConfig[user?.userRoleName] || [];
  let existingUser: any = {};
  try {
    existingUser = JSON.parse(localStorage.getItem("userData") || "{}") || {};
  } catch {
    existingUser = {};
  }

  const handleEventClick = (event) => {
    setFormData({
      ...event,
      title: event.title,
      description: event.description,
      teamId: event.teamId === null ? 0 : event.teamId,
      assignedUserId: event.assignedUserId === null ? 0 : event.assignedUserId,
      estimatedHours: event.estimatedHours,
      start: event.start,
      end: event.end,
      status: event?.status,
      id: event?.id,
      startedAt: event?.startedAt,
      endDate: event?.endDate,
      teamName: event.teamName,
      assignedUserName: event.assignedUserName,
    });
    setShowModal(true);
  };

  const GetVendorDetail = async (Search?: string) => {
    setLoadingSkelton(true);

    try {
      const data = await apiService.getDashboardVendor();
      setVendorDetail(data?.data);
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    } finally {
      setLoadingSkelton(false);
    }
  };

  const GetJobGEOList = async (Search?: string) => {
    setLoadingMap(true)
    try {
      const filters: any = {};
      if (Search?.trim()) filters.Search = Search.trim();
      filters.Priority = priorityFilter;
      const response = await apiService.getJobGeos(filters);
      // Ensure calendar has correct format
      setJobGeos(response?.data || []); // dropdown
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    } finally {
      setLoadingMap(false)

    }
  };

  const GetScheduleJobList = async () => {
    try {
      const filters: any = {};

      const response = await apiService.getScheeduleJob(filters);

      setJobs(
        (response?.data || []).map((job: any) => {
          const start = new Date(job.createdAt);
          const end = new Date(
            start.getTime() + job.estimatedHours * 60 * 60 * 1000,
          );
          return {
            ...job,
            start,
            end,
          };
        }),
      );

      return response;
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
      return null;
    }
  };

  const GetJobList = async (Search?: string) => {
    try {
      const filters: any = {};
      if (Search?.trim()) filters.Search = Search.trim();

      const response = await apiService.getJob(filters);

      // Ensure calendar has correct format
      const mappedEvents = (response?.data || []).map((job: any) => ({
        id: job.id,
        title: job.title,
        description: job.description,
        teamId: job.teamId,
        assignedUserId: job.assignedUserId,
        start: new Date(job.start), // MUST be Date object
        end: new Date(job.end),
      }));

      setNotification(response?.data || []); // dropdown
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    }
  };

  const GetAddToCartItem = async () => {
    try {
      const response = await apiService.AddToCartProductList();
      setCartItems(response?.data || []); // dropdown

      localStorage.setItem("cartCount", "false");
      // âœ… Notify other components
      window.dispatchEvent(new Event("cartUpdated"));
      // Ensure calendar has correct format
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    }
  };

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

  useEffect(() => {

    GetJobGEOList()

  }, [priorityFilter]);


  useLayoutEffect(() => {
    GetScheduleJobList();
    GetJobList();
    GetVendorDetail();
    GetJobprioritiesList()
  }, []);

  useEffect(() => {
    if (hasCartItems) {
      GetAddToCartItem();
    } else {
      GetAddToCartItem();
    }
  }, [hasCartItems]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}

      {/* Sidebar */}
      <BottomNavigation role={"VendorAdmin"} />
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {open && (
        <div className="absolute right-0 mt-14 mr-3 sm:mr-4 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 bg-white dark:bg-gray-900 shadow-2xl rounded-2xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden transition-all duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <h4 className="text-gray-900 dark:text-gray-100 font-semibold text-sm uppercase tracking-wide">
              Notifications
            </h4>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/40 px-2 py-0.5 rounded-full">
              {notifications.filter((note) => note.status === 5).length} New
            </span>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
            {notifications.filter((note) => note.status === 5).length > 0 ? (
              notifications
                .filter((note) => note.status === 5)
                .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
                .map((note) => {
                  const statusColors = {
                    InProgress:
                      "text-yellow-600 bg-yellow-100 dark:text-yellow-300 dark:bg-yellow-900/40",
                    Completed:
                      "text-green-600 bg-green-100 dark:text-green-300 dark:bg-green-900/40",
                    Cancelled:
                      "text-red-600 bg-red-100 dark:text-red-300 dark:bg-red-900/40",
                    Assigned:
                      "text-blue-600 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/40",
                  };
                  const badgeColor =
                    statusColors[note.statusName] || statusColors.InProgress;

                  return (
                    <div
                      key={note.id}
                      className="group px-5 py-4 transition-all duration-200 hover:bg-gray-300 dark:hover:bg-gray-800"
                    >
                      {/* Title & Time */}
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {note.title}
                          </h5>
                          {note.categoryName && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              {note.categoryName}
                            </p>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2 leading-relaxed mb-3">
                        {note.description}
                      </p>

                      {/* Footer */}
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-gray-500 dark:text-gray-400">
                          {note.clientName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium border border-transparent ${badgeColor}`}
                        >
                          {note.statusName || "InProgress"}
                        </span>
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="p-10 text-center text-gray-500 dark:text-gray-400 text-sm">
                No active notifications
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.filter((note) => note.status === 5).length > 0 && (
            <div className="px-5 py-3 bg-gray-50 dark:bg-gray-800 text-center border-t border-gray-200 dark:border-gray-700">
              <button className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
                View All Notifications
              </button>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-4xl p-8 overflow-y-auto max-h-[90vh]">
            {/* Header */}
            <div className="flex justify-between items-center mb-6 border-b pb-3">
              <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                Schedule Job Detail
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                }}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                âœ•
              </button>
            </div>

            {/* -------------------- DETAIL VIEW -------------------- */}
            <div className="space-y-6">
              <div>
                <p className="text-sm text-gray-500">Job Title</p>
                <p className="text-lg font-medium text-gray-900 dark:text-white">
                  {formData.title}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Description</p>
                <p className="text-gray-800 dark:text-gray-300">
                  {formData.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Show Assign Team only if teamLeadName exists */}
                {formData.teamName && (
                  <div>
                    <p className="text-sm text-gray-500">Assign Team</p>
                    <p className="text-gray-800 dark:text-gray-300">
                      {formData.teamName}
                    </p>
                  </div>
                )}

                {/* Show Assign User only if assignedUserId exists */}
                {formData.assignedUserName && (
                  <div>
                    <p className="text-sm text-gray-500">Assign User</p>
                    <p className="text-gray-800 dark:text-gray-300">
                      {formData?.assignedUserName}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Start Time</p>
                  <p className="text-gray-800 dark:text-gray-300">
                    {getLocalDateTime(formData.startedAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">End Time</p>
                  <p className="text-gray-800 dark:text-gray-300">
                    {getLocalDateTime(formData.endDate).toLocaleString()}
                  </p>
                </div>
              </div>

              <div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>

                  {(() => {
                    const status = formData.statusName?.toLowerCase();

                    const statusStyles = {
                      completed: "bg-green-100 text-green-700",
                      pending: "bg-yellow-100 text-yellow-700",
                      "in progress": "bg-blue-100 text-blue-700",
                      cancelled: "bg-red-100 text-red-700",
                      failed: "bg-red-100 text-red-700",
                    };

                    const colorClass =
                      statusStyles[status] || "bg-gray-100 text-gray-700";

                    return (
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${colorClass}`}
                      >
                        {formData.statusName || "Unknown"}
                      </span>
                    );
                  })()}
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t">
                <button
                  onClick={() => {
                    setShowModal(false);
                  }}
                  className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}

        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Page content */}
        <main className="p-3 sm:p-4 lg:p-6 pb-28 lg:pb-6 min-w-0 overflow-x-hidden bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/client" element={<ClientManagement />} />
            <Route path="/asset-tracking" element={<AssetTracking />} />

            <Route path="/users" element={<VendorUserManagement />} />
            <Route path="/teams" element={<VendorTeamManagement />} />
            <Route path="/jobs" element={<VendorJobManagement />} />
            <Route path="/logs" element={<VendorLogs />} />
            <Route path="/settings" element={<VendorSettings />} />
            <Route path="/schedule" element={<ScheduleJobDashboard />} />
            <Route
              path="/day-planner"
              element={
                <DayPlannerPage
                  vendorId={
                    user?.vendorId ||
                    user?.id ||
                    user?.userId ||
                    existingUser?.vendorId ||
                    existingUser?.id ||
                    existingUser?.userId
                  }
                  hideVendorFilter={true}
                />
              }
            />
            <Route path="/product" element={<ProductManagement />} />
            <Route path="/cart" element={<ShopCartSidebar />} />
            <Route path="/support" element={<SupportManagement />} />
            <Route path="/reports" element={<ReportSection />} />
            <Route path="/invoices" element={<InvoiceManagement />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <div className="hidden lg:block">
          <PrivateFooter />
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;

