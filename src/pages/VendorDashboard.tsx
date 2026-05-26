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
import BottomNavigation from "../components/layout/BottomNavigation";
import LocationWiseJobsMap from "../components/dashboard/LocationWiseJobsMap";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const VendorDashboard = () => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotification] = useState([]);
  const profileMenuRef = useRef(null);
  const notificationMenuRef = useRef(null);
  const [loadingSkelton, setLoadingSkelton] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [open, setOpen] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [jobOptions, setJobOptions] = useState([]);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState();
  const [showModal, setShowModal] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [hasCartItems, setHasCartItems] = useState(
    sessionStorage.getItem("cartCount") === "true",
  );
  const [VendorDetail, setVendorDetail] = useState();

  useEffect(() => {
    const handleCartUpdate = () => {
      const updated = sessionStorage.getItem("cartCount") === "true";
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

    const weeklyJobsData = [
      { name: "Mon", completed: 8, inProgress: 3, pending: 2 },
      { name: "Tue", completed: 12, inProgress: 4, pending: 1 },
      { name: "Wed", completed: 6, inProgress: 2, pending: 3 },
      { name: "Thu", completed: 9, inProgress: 5, pending: 2 },
      { name: "Fri", completed: 11, inProgress: 3, pending: 1 },
      { name: "Sat", completed: 5, inProgress: 1, pending: 0 },
      { name: "Sun", completed: 3, inProgress: 2, pending: 1 },
    ];

    const responseTimeData = [
      { name: "Week 1", time: 1.8 },
      { name: "Week 2", time: 1.5 },
      { name: "Week 3", time: 1.3 },
      { name: "Week 4", time: 1.2 },
    ];

    const jobTypeData = [
      { name: "Plumbing", value: 45, color: "#3B82F6" },
      { name: "Electrical", value: 30, color: "#10B981" },
      { name: "General", value: 25, color: "#F59E0B" },
    ];

    const recentJobs = [
      {
        id: 1,
        title: "Pipe leak repair at Building A",
        location: "Downtown Office Complex",
        status: "in_progress",
        technician: "John Smith",
        priority: "high",
      },
      {
        id: 2,
        title: "Light fixture installation",
        location: "123 Main Street",
        status: "completed",
        technician: "Sarah Johnson",
        priority: "medium",
      },
      {
        id: 3,
        title: "HVAC maintenance check",
        location: "City Hall",
        status: "pending",
        technician: "",
        priority: "low",
      },
      {
        id: 4,
        title: "Electrical panel inspection",
        location: "Public Library",
        status: "in_progress",
        technician: "Mike Wilson",
        priority: "high",
      },
    ];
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

    const getStatusBadge = (status: string) => {
      const statusConfig = {
        pending: { color: "bg-yellow-100 text-yellow-800", text: "Pending" },
        InProgress: { color: "bg-blue-100 text-blue-800", text: "In Progress" },
        Completed: { color: "bg-green-100 text-green-800", text: "Completed" },
        OnHold: { color: "bg-gray-100 text-gray-800", text: "On Hold" },
      };

      const config = statusConfig[status as keyof typeof statusConfig] || {
        color: "bg-gray-100 text-gray-500",
        text: "Unknown",
      };

      return (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
        >
          {config.text}
        </span>
      );
    };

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
      <div className="w-full space-y-4">
        {/* ================= WELCOME ================= */}
        <div className="rounded-3xl bg-gradient-to-r from-green-600 to-emerald-700 px-5 py-5 text-white shadow-sm">
          <p className="text-xs text-green-100">Dashboard</p>

          <h1 className="mt-1 text-xl font-semibold leading-tight">
            Welcome back, {user?.firstName} 👋
          </h1>

          <p className="mt-1 text-sm text-green-100/90">
            Here’s your team’s performance overview for today.
          </p>
        </div>

        <ViewLocationModal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          latitude={Number(selectedJob?.latitude)}
          longitude={Number(selectedJob?.longitude)}
          serviceRadius={Number(selectedJob?.serviceRange * 1000) || 20000}
        />

        {/* ================= STATS ================= */}
        {loadingSkelton ? (
          <StatsSkeleton />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.name}
                className="rounded-2xl border border-gray-200 bg-white px-4 py-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-green-50 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-green-600" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-500 truncate">
                      {stat.name}
                    </p>

                    <div className="mt-1 flex items-end gap-2">
                      <p className="text-xl font-semibold text-gray-900">
                        {stat.value}
                      </p>

                      <p
                        className={`text-xs font-semibold ${stat.changeType === "increase"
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

        <LocationWiseJobsMap />

        {/* ================= CHARTS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Weekly Jobs */}
          {loadingSkelton ? (
            <ChartSkeleton />
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900">
                  Weekly Job Status
                </h3>
                <span className="text-xs text-gray-500">Last 7 days</span>
              </div>

              {VendorDetail?.weeklyJobStatus?.length > 0 ? (
                <div className="w-full h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={VendorDetail?.weeklyJobStatus}>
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
              ) : (
                <div className="flex flex-col items-center justify-center h-[240px] text-gray-400">
                  <p className="text-sm">📊 No Data Available</p>

                </div>
              )}
            </div>
          )}

          {/* Response Time */}
         {loadingSkelton ? (
  <PieChartSkeleton />
) : (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold text-gray-900">
        Response Time Trend
      </h3>
      <span className="text-xs text-gray-500">Avg time</span>
    </div>

    {Array.isArray(VendorDetail?.responseTimeTrend) &&
    VendorDetail.responseTimeTrend.length > 0 ? (
      <div className="w-full h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={VendorDetail?.responseTimeTrend}>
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
    ) : (
      <div className="flex flex-col items-center justify-center h-[240px] text-gray-400">
        <p className="text-sm">📉 No Data Available</p>
        
      </div>
    )}
  </div>
)}
        </div>

        {/* ================= PIE + TEAM ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Job Type Distribution */}
         {loadingSkelton ? (
  <TableSkeleton />
) : (
  <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold text-gray-900">
        Job Type Distribution
      </h3>
      <span className="text-xs text-gray-500">By category</span>
    </div>

    {Array.isArray(VendorDetail?.jobTypeDistribution) &&
    VendorDetail.jobTypeDistribution.length > 0 ? (
      <div className="w-full h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={VendorDetail?.jobTypeDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name}: ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {VendorDetail.jobTypeDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    ) : (
      <div className="flex flex-col items-center justify-center h-[240px] text-gray-400">
        <p className="text-sm">🥧 No Data Available</p>
       
      </div>
    )}
  </div>
)}

          {/* Team Performance */}
          {loadingSkelton ? (
            <div className="bg-white rounded-2xl p-4 border border-gray-200 animate-pulse">
              <div className="h-4 w-40 bg-gray-200 rounded mb-4" />
              <div className="space-y-3">
                <div className="h-16 bg-gray-100 rounded-xl" />
                <div className="h-16 bg-gray-100 rounded-xl" />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Team Performance
              </h3>

              <div className="space-y-3">
                <div className="rounded-2xl bg-green-50 p-4">
                  <p className="text-sm font-semibold text-gray-900">
                    Jobs Completed This Month
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Target: {VendorDetail?.teamPerformance?.monthlyTarget} jobs
                  </p>

                  <p className="mt-2 text-2xl font-bold text-green-600">
                    {VendorDetail?.teamPerformance?.jobsCompletedThisMonth}
                  </p>
                </div>

                <div className="rounded-2xl bg-blue-50 p-4">
                  <p className="text-sm font-semibold text-gray-900">
                    Customer Satisfaction
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Based on {VendorDetail?.teamPerformance?.ratingCount} reviews
                  </p>

                  <p className="mt-2 text-2xl font-bold text-blue-600">
                    {VendorDetail?.teamPerformance?.customerRating}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ================= SCHEDULE JOBS (CALENDAR) ================= */}
        {loadingSkelton ? (
          <TableSkeleton />
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-4 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">
                Recent Schedule Jobs
              </h3>
              <Link
                to="/vendor/Schedule"
                className="text-xs font-semibold text-green-600"
              >
                View all →
              </Link>
            </div>

            <div className="p-3">
              <div className="rounded-2xl border border-gray-200 overflow-hidden">
                <Calendar
                  localizer={localizer}
                  events={jobs.map((job) => ({
                    ...job,
                    title: `${job.title}`,
                  }))}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: 420 }}
                  selectable
                  onSelectEvent={(event) => handleEventClick(event)}
                  onSelectSlot={(slotInfo) => handleSlotSelect(slotInfo)}
                  eventPropGetter={(event) => {
                    let bgColor = "#6b7280";
                    switch (event.statusId || event.status) {
                      case 1:
                        bgColor = "#fbbf24";
                        break;
                      case 2:
                        bgColor = "#10b981";
                        break;
                      case 3:
                        bgColor = "#ef4444";
                        break;
                      case 4:
                        bgColor = "#3b82f6";
                        break;
                      case 5:
                        bgColor = "#f59e0b";
                        break;
                      case 6:
                        bgColor = "#22c55e";
                        break;
                      case 7:
                        bgColor = "#9ca3af";
                        break;
                      case 8:
                        bgColor = "#6366f1";
                        break;
                      case 9:
                        bgColor = "#000000";
                        break;
                      default:
                        bgColor = "#6b7280";
                    }

                    return {
                      style: {
                        backgroundColor: bgColor,
                        color: "white",
                        borderRadius: "12px",
                        padding: "4px 8px",
                        border: "none",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                        fontSize: "12px",
                        fontWeight: 500,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      },
                    };
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= RECENT JOBS (MOBILE CARD LIST) ================= */}
        {loadingSkelton ? (
          <CalendarSkeleton />
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-4 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">Recent Jobs</h3>
              <Link to="/vendor/jobs" className="text-xs font-semibold text-green-600">
                View all →
              </Link>
            </div>

            {/* Desktop table */}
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

                <tbody className="bg-white divide-y divide-gray-200">
                  {notifications?.slice(0, 5).map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {job.title}
                          </div>
                          <div className="text-xs text-gray-500">Job #{job.id}</div>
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
                          <span className="max-w-[150px] truncate block">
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

            {/* Mobile cards */}
            <div className="md:hidden p-3 space-y-3">
              {notifications?.slice(0, 5).map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {job.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">Job #{job.id}</p>
                    </div>

                    <div className="shrink-0">{getStatusBadge(job.statusName)}</div>
                  </div>

                  <div className="mt-3 space-y-2 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <MapPin
                        onClick={() => {
                          setIsViewOpen(true);
                          setSelectedJob(job);
                        }}
                        className="w-4 h-4 text-blue-500 cursor-pointer"
                      />
                      <span className="truncate">{job.location}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        Technician:{" "}
                        <span className="text-gray-800 font-medium">
                          {job.technician || "N/A"}
                        </span>
                      </span>

                      <span>{getPriorityBadge(job.priorityName)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= QUICK ACTIONS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Link
            to="/vendor/users"
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-green-50 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Add Team Member
                </h3>
                <p className="text-xs text-gray-500">
                  Invite technicians to your team
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/vendor/jobs"
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  View All Jobs
                </h3>
                <p className="text-xs text-gray-500">Manage job progress</p>
              </div>
            </div>
          </Link>

          <Link
            to="/vendor/teams"
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm active:scale-[0.99] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Manage Teams
                </h3>
                <p className="text-xs text-gray-500">Organize team members</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    );

  };

  const menus = roleSidebarConfig[user?.userRoleName] || [];
  const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};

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

      sessionStorage.setItem("cartCount", "false");
      // ✅ Notify other components
      window.dispatchEvent(new Event("cartUpdated"));
      // Ensure calendar has correct format
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    }
  };

  useLayoutEffect(() => {
    GetScheduleJobList();
    GetJobList();
    GetVendorDetail();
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

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}

        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Page content */}
        <main className="p-4 lg:p-6 min-w-0 bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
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
            <Route path="/product" element={<ProductManagement />} />
            <Route path="/cart" element={<ShopCartSidebar />} />
            <Route path="/support" element={<SupportManagement />} />
            <Route path="/reports" element={<ReportSection />} />
            <Route path="/invoices" element={<InvoiceManagement />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>


      </div>
    </div>
  );
};

export default VendorDashboard;
