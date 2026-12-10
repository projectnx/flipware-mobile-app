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
  Building2,
  Briefcase,
  Shield,
  Settings,
  FileText,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  BarChart3,
  Clock,
  CheckCircle,
  AlertTriangle,
  UserPlus,
  User,
  Truck,
  CalendarClock,
  Receipt,
  Boxes,
  FilePenLine,
  HelpCircle,
  UserCircle,
  BarChart2,
  Database,
  Monitor,
  Factory,
  UserCheck,
  ClipboardList,
  User2,
  Lock,
  MapPin,
  UsersRound,
  Package,
  ChevronUp,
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
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import VendorManagement from "../components/admin/VendorManagement";
import TenantManagement from "../components/admin/TenantManagement";
import UserManagement from "../components/admin/UserManagement";
import JobManagement from "../components/admin/JobManagement";
import TeamManagement from "../components/admin/TeamManagement";
import MasterData from "../components/admin/MasterData";
import SystemLogs from "../components/admin/SystemLogs";
import AdminSettings from "../components/admin/Settings";
import { roleSidebarConfig } from "../services/roleSidebarConfig";
import ClientManagement from "../components/admin/ClientManagement";
import PrivateFooter from "../components/Privatefooter";
import QuotationsManagement from "../components/admin/QuotationsManagement";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { apiService, BASE_URL } from "../services/api";
import ProducManagment from "../components/admin/ProducManagment";
import ScheduleJobDashboard from "../components/admin/ScheduleJob";
import { getLocalDateTime, getUserAddons, isModuleActive } from "../services/utils";
import { isSubscriptionBypassType } from "../types/tenantSettings";
import DashboardPage from "../components/admin/JobDashboard";
import ProjectsPage from "../components/admin/ProjectManagment";
import PhasesPage from "../components/admin/PhasesPage";
import ProjectReports from "../components/admin/ProjectReport";
import SLAManagement from "../components/admin/sla/SLAManagement";
import AssetTracking from "../components/admin/AssetTraking";
import EDRManagement from "../components/admin/EDRManagement";
import CustomerManagment from "../components/admin/CustomerManagment";
import SubscriptionUI from "./SubscriptionUI";
import GlobalSearchResults from "./GlobalSearchResults";
import CountryCurrencySelector from "../services/currencyButton";
import SupportManagement from "../components/admin/SupportManagement";
import BranchManagement from "../components/admin/BranchManagement";
import ReportSection from "../components/admin/ReportSection";
import ChartSkeleton from "../services/ChartSkeleton";
import PieChartSkeleton from "../services/PieChartSkeleton";
import TableSkeleton from "../services/TableSkeleton";
import CalendarSkeleton from "../services/Calendar";
import StatsSkeleton from "../services/StateSkeleton";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import InvoiceManagement from "../components/admin/JobInvoiceManagment";
import BottomNavigation from "../components/layout/BottomNavigation";
import UpgradePlan from "../components/admin/Subscription";
import LocationWiseJobsMap from "../components/dashboard/LocationWiseJobsMap";
import BulkJobImport from "../components/admin/BulkJobImport";
import DayPlannerPage from "./DayPlannerPage";
import AiAssistantPage from "./AiAssistantPage";
import AiBillingPage from "./AiBillingPage";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});
const SuperAdminDashboard = () => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [jobOptions, setJobOptions] = useState([]);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState();
  const menus = roleSidebarConfig[user?.userRoleName] || [];
  const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};
  const currentUser = user || existingUser;
  const isSuperAdmin = currentUser?.SuperAdminMode || currentUser?.userRoleName === "SuperAdmin";
  const isSubscriptionBypassed = isSuperAdmin || isSubscriptionBypassType(currentUser?.tenantType);
  const addons = getUserAddons(currentUser);
  const hasProjectAddon = isSuperAdmin || isModuleActive(addons, 2);
  const hasSlaAddon = isSuperAdmin || isModuleActive(addons, 13);
  const [globalSerchList, setGlobalSerchList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [adminDetail, setAdminDetail] = useState();
  const [vendors, setVendors] = useState([]);
  const [loadingSkelton, setLoadingSkelton] = useState(false);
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
 

  const DashboardHome = () => {
    const stats = [
      {
        name: "Total Jobs",
        value: adminDetail?.totalJobs || 0,
        change: "+12%",
        changeType: "increase",
        icon: Briefcase,
      },
      {
        name: "Active Vendors",
        value: adminDetail?.activeVendors || 0,
        change: "+5%",
        changeType: "increase",
        icon: Building2,
      },
      {
        name: "Pending Applications",
        value: adminDetail?.pendingApplications || 0,
        change: "-3%",
        changeType: "decrease",
        icon: Clock,
      },
      {
        name: "Active Users",
        value: adminDetail?.activeUsers || 0,
        change: "+8%",
        changeType: "increase",
        icon: Users,
      },
    ];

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

    

    const handleEventClick = (event) => {
      setFormData({
        ...event,
        title: event.title,
        description: event.description,
        teamId: event.teamId === null ? 0 : event.teamId,
        assignedUserId:
          event.assignedUserId === null ? 0 : event.assignedUserId,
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

    const categoryColors = {
      Plumbing: "#3B82F6", // Blue
      Electrical: "#10B981", // Green
      HVAC: "#F59E0B", // Yellow
      General: "#EF4444", // Red
    };

    const categoryDataList =
      adminDetail?.jobCategories?.map((item) => ({
        name: item.name,
        value: item.value,
        color: categoryColors[item.name] || "#6B7280", // fallback gray
      })) || [];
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
        <div className="w-full min-h-screen bg-[#F3F4F6] pb-24">

          {/* ================= WELCOME ================= */}

          <div
            className="
        rounded-[30px]
        p-5
        bg-[#2563EB]
        text-white
        shadow-sm
      "
          >
            <h1 className="text-[24px] font-bold tracking-tight">
              Welcome back ðŸ‘‹
            </h1>

            <p className="text-[20px] font-semibold mt-1">
              {user?.firstName}
            </p>

            <p className="text-sm text-blue-100 mt-3 leading-relaxed">
              Hereâ€™s your latest activity and dashboard overview.
            </p>
          </div>

          {/* ================= MOBILE STATS ================= */}

          {loadingSkelton ? (
            <StatsSkeleton />
          ) : (
            <div className="mt-4 lg:hidden">
              <div
                className="
            bg-[#F7F7F7]
            rounded-[32px]
            p-4
            border border-gray-100
          "
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#111827]">
                      Overview
                    </h2>

                    <p className="text-xs text-[#6B7280] mt-1">
                      Module statistics
                    </p>
                  </div>

                  <div
                    className="
                bg-white
                px-3
                py-1.5
                rounded-full
                text-[11px]
                font-semibold
                text-green-600
                border border-green-100
              "
                  >
                    â— Live
                  </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {stats.map((stat, index) => {
                    const colors = [
                      {
                        bg: "bg-[#E8F1FF]",
                        icon: "text-[#2563EB]",
                        border: "border-[#D6E4FF]",
                      },
                      {
                        bg: "bg-[#FFF7E6]",
                        icon: "text-[#D97706]",
                        border: "border-[#FFE7BA]",
                      },
                      {
                        bg: "bg-[#EAFBF1]",
                        icon: "text-[#16A34A]",
                        border: "border-[#D5F5E3]",
                      },
                      {
                        bg: "bg-[#FFF1F2]",
                        icon: "text-[#DC2626]",
                        border: "border-[#FFD6D9]",
                      },
                    ];

                    const color = colors[index % colors.length];

                    return (
                      <div
                        key={stat.name}
                        className={`
                    bg-white
                    rounded-[26px]
                    p-4
                    min-h-[115px]
                    flex
                    flex-col
                    justify-between
                    border
                    ${color.border}
                    active:scale-[0.98]
                    transition-all
                    duration-150
                  `}
                      >
                        {/* Top */}
                        <div className="flex items-start justify-between">
                          <div
                            className={`
                        h-11
                        w-11
                        rounded-2xl
                        flex
                        items-center
                        justify-center
                        ${color.bg}
                      `}
                          >
                            <stat.icon
                              className={`w-5 h-5 ${color.icon}`}
                            />
                          </div>

                          <h2
                            className="
                        text-[34px]
                        font-bold
                        text-[#111827]
                        leading-none
                      "
                          >
                            {stat.value}
                          </h2>
                        </div>

                        {/* Bottom */}
                        <div className="mt-4">
                          <p
                            className="
                        text-[13px]
                        font-semibold
                        text-[#4B5563]
                        leading-none
                      "
                          >
                            {stat.name}
                          </p>

                          <div className="flex items-center mt-2">
                            <span
                              className={`
                          text-[11px]
                          font-semibold
                          ${stat.changeType === "increase"
                                  ? "text-green-600"
                                  : "text-red-500"
                                }
                        `}
                            >
                              {stat.change}
                            </span>

                            <span className="text-[11px] text-gray-400 ml-1">
                              this week
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= CHARTS ================= */}

          <div className="grid grid-cols-1 gap-4 mt-4">

            {/* Weekly Job Status */}
            <div
              className="
          bg-white
          rounded-[28px]
          p-4
          border border-gray-100
        "
            >
              <div className="mb-4">
                <h3 className="text-[18px] font-bold text-[#111827]">
                  Weekly Job Status
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  Weekly performance analytics
                </p>
              </div>

              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={adminDetail?.weeklyJobStatus}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="completed"
                    fill="#16A34A"
                    radius={[8, 8, 0, 0]}
                  />

                  <Bar
                    dataKey="inProgress"
                    fill="#2563EB"
                    radius={[8, 8, 0, 0]}
                  />

                  <Bar
                    dataKey="pending"
                    fill="#D97706"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category Chart */}
            <div
              className="
          bg-white
          rounded-[28px]
          p-4
          border border-gray-100
        "
            >
              <div className="mb-4">
                <h3 className="text-[18px] font-bold text-[#111827]">
                  Job Categories
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  Category distribution
                </p>
              </div>

              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={categoryDataList || []}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    labelLine={false}
                  >
                    {categoryDataList?.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ================= QUICK ACTIONS ================= */}

          <div className="grid grid-cols-1 gap-4 mt-4">

            <Link
              to="/admin/users"
              className="
          bg-white
          rounded-[28px]
          p-5
          border border-gray-100
          active:scale-[0.98]
          transition-all
        "
            >
              <div className="flex items-center">
                <div
                  className="
              h-14
              w-14
              rounded-2xl
              bg-green-50
              flex
              items-center
              justify-center
            "
                >
                  <UserPlus className="w-6 h-6 text-green-600" />
                </div>

                <div className="ml-4">
                  <h3 className="text-[16px] font-bold text-gray-900">
                    Add New User
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Create technician accounts
                  </p>
                </div>
              </div>
            </Link>

            <Link
              to="/admin/jobs"
              className="
          bg-white
          rounded-[28px]
          p-5
          border border-gray-100
          active:scale-[0.98]
          transition-all
        "
            >
              <div className="flex items-center">
                <div
                  className="
              h-14
              w-14
              rounded-2xl
              bg-blue-50
              flex
              items-center
              justify-center
            "
                >
                  <Briefcase className="w-6 h-6 text-blue-600" />
                </div>

                <div className="ml-4">
                  <h3 className="text-[16px] font-bold text-gray-900">
                    Manage Jobs
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Track and assign jobs
                  </p>
                </div>
              </div>
            </Link>

            <Link
              to="/admin/master-data"
              className="
          bg-white
          rounded-[28px]
          p-5
          border border-gray-100
          active:scale-[0.98]
          transition-all
        "
            >
              <div className="flex items-center">
                <div
                  className="
              h-14
              w-14
              rounded-2xl
              bg-purple-50
              flex
              items-center
              justify-center
            "
                >
                  <Settings className="w-6 h-6 text-purple-600" />
                </div>

                <div className="ml-4">
                  <h3 className="text-[16px] font-bold text-gray-900">
                    System Settings
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    Configure roles and permissions
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      );
    };

    return (
      <div className="w-full">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-5 sm:p-6 text-white">
          <h1 className="text-xl sm:text-2xl font-bold mb-1">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-blue-100 text-sm sm:text-base">
            Here's what's happening with your roster system today.
          </p>
        </div>

        {/* ================= STATS ================= */}
        {loadingSkelton ? (
          <StatsSkeleton />
        ) : (
          <>
            {/* Mobile: horizontal scroll */}
            <div className="mt-4 lg:hidden">
              <div className="grid grid-cols-2 gap-3">
                {stats.map((stat) => (
                  <div
                    key={stat.name}
                    className="
          rounded-2xl p-4
          border border-gray-200/70 dark:border-gray-800/60
          bg-white/80 dark:bg-gray-950/60
          backdrop-blur-xl
          shadow-[0_10px_25px_rgba(0,0,0,0.08)]
          transition-all duration-200
          active:scale-[0.98]
        "
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Icon */}
                      <div className="w-11 h-11 rounded-2xl bg-blue-600/10 flex items-center justify-center">
                        <stat.icon className="w-5 h-5 text-blue-600" />
                      </div>

                      {/* Value */}
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {stat.value}
                      </p>
                    </div>

                    {/* Label */}
                    <p className="mt-3 text-xs font-semibold text-gray-600 dark:text-gray-400 leading-tight">
                      {stat.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>



          </>
        )}

          <LocationWiseJobsMap />

        {/* ================= CHARTS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-4">
          {/* Job Status Chart */}
          {loadingSkelton ? (
            <ChartSkeleton />
          ) : (
            <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-200">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                Weekly Job Status
              </h3>
              <div className="w-full overflow-x-auto">
                <div className="min-w-[320px]">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={adminDetail?.weeklyJobStatus}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="completed" fill="#10B981" name="Completed" />
                      <Bar dataKey="inProgress" fill="#3B82F6" name="InProgress" />
                      <Bar dataKey="pending" fill="#F59E0B" name="Pending" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Category Distribution */}
          {loadingSkelton ? (
            <PieChartSkeleton />
          ) : (
            <div className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-200">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                Job Categories
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryDataList || []}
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
                    {categoryDataList?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* ================= RECENT VENDOR APPLICATIONS ================= */}
        {loadingSkelton ? (
          <TableSkeleton />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mt-4 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Recent Vendor Applications
                </h3>
                <Link
                  to="/admin/vendors"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View all â†’
                </Link>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Submitted
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {vendors?.map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {application.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {application.typeName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(application.statusName)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(
                          application.createdAt.split(".")[0] + "Z",
                        ).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="block md:hidden divide-y divide-gray-100">
              {vendors?.slice(0, 5).map((application) => (
                <div key={application.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {application.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {application.typeName}
                      </p>
                    </div>
                    <div className="shrink-0">{getStatusBadge(application.statusName)}</div>
                  </div>

                  <p className="text-xs text-gray-500 mt-3">
                    Submitted:{" "}
                    {new Date(
                      application.createdAt.split(".")[0] + "Z",
                    ).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= CALENDAR ================= */}
        {loadingSkelton ? (
          <CalendarSkeleton />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mt-4 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                Recent Schedule Jobs
              </h3>
            </div>

            <div className="p-3 sm:p-4">
              <div className="rounded-xl overflow-hidden border border-gray-100">
                <Calendar
                  localizer={localizer}
                  events={jobs.map((job) => ({
                    ...job,
                    title: `${job.title}`,
                  }))}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: 520 }}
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
                        fontSize: "13px",
                        fontWeight: 400,
                        lineHeight: 1.3,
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

        {/* ================= RECENT JOBS ================= */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mt-4 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                Recent Jobs
              </h3>
              <Link
                to="/admin/jobs"
                className="text-sm text-green-600 hover:text-green-700 font-medium"
              >
                View all â†’
              </Link>
            </div>
          </div>

          {/* Desktop Table */}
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
                    Job Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {jobOptions?.slice(0, 5).map((job) => (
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
                        <span
                          className="max-w-[150px] truncate block"
                          title={job.location}
                        >
                          {job.location}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {job.jobNumber}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(job?.createdAt.split(".")[0] + "Z").toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="block md:hidden divide-y divide-gray-100">
            {jobOptions?.slice(0, 5).map((job) => (
              <div key={job.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {job.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Job #{job.id} â€¢ {job.jobNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3 text-sm text-gray-700">
                  <MapPin
                    onClick={() => {
                      setIsViewOpen(true);
                      setSelectedJob(job);
                    }}
                    className="w-4 h-4 text-blue-500 cursor-pointer"
                  />
                  <span className="truncate" title={job.location}>
                    {job.location}
                  </span>
                </div>

                <p className="text-xs text-gray-500 mt-3">
                  Submitted:{" "}
                  {new Date(job?.createdAt.split(".")[0] + "Z").toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= QUICK ACTIONS ================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-4">
          <Link
            to="/admin/users"
            className="bg-white rounded-2xl shadow-sm p-5 sm:p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-xl">
                <UserPlus className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Add New User
                </h3>
                <p className="text-sm text-gray-600">
                  Create user accounts for field technicians
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/jobs"
            className="bg-white rounded-2xl shadow-sm p-5 sm:p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-xl">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Manage Jobs
                </h3>
                <p className="text-sm text-gray-600">
                  View and assign jobs to teams
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/master-data"
            className="bg-white rounded-2xl shadow-sm p-5 sm:p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-xl">
                <Settings className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  System Settings
                </h3>
                <p className="text-sm text-gray-600">
                  Configure categories, roles, and permissions
                </p>
              </div>
            </div>
          </Link>
        </div>
      </div>

    );
  };
  console.log("query", query);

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

      setJobOptions(response?.data || []); // dropdown
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    }
  };

  const GetAdminDetail = async () => {
    setLoadingSkelton(true);
    try {
      const response = await apiService.getDashboardAdmin();
      // setAdminDetail(response?.data);

      const mapDayShort: any = {
        Monday: "Mon",
        Tuesday: "Tue",
        Wednesday: "Wed",
        Thursday: "Thu",
        Friday: "Fri",
        Saturday: "Sat",
        Sunday: "Sun",
      };

      const weeklyChartData = response?.data?.weeklyJobStatus?.map(
        (item: any) => ({
          name: mapDayShort[item.day] || item.day,
          completed: item.completed,
          pending: item.pending,
          inProgress: item.inProgress,
        }),
      );

      setAdminDetail({
        ...response?.data,
        weeklyJobStatus: weeklyChartData,
      });
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    } finally {
      setLoadingSkelton(false);
    }
  };

  const GetVendors = async (Search?: string) => {
    try {
      const response = await apiService.getVendors();
      setVendors(response?.data?.items);
    } catch (error: any) {
      console.error("Error fetching job list:", error.message || error);
    }
  };
  // Close when clicked outside
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  const menuRef = useRef(null);
  useEffect(() => {
    if (!userMenuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  useEffect(() => {
    GetScheduleJobList();
    GetJobList();
    GetAdminDetail();
    GetVendors();
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 custom:bg-custom-background">
      {/* Sidebar (drawer on mobile, static on desktop) */}
      <BottomNavigation role={"SuperAdmin"} />
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Main content wrapper */}
      <div className="lg:pl-64">
        {/* Header */}
        <div className="sticky top-0 z-40">
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        </div>

        {/* Page content */}
        <main
          className="
        px-3 sm:px-4 lg:px-6
        pt-4
        pb-safe-nav lg:pb-6
        min-h-[calc(100vh-56px)]
      "
        >
          <Routes>
            <Route
              path="/"
              element={hasProjectAddon ? <DashboardPage /> : <DashboardHome />}
            />
            <Route path="/project-dashboard" element={<DashboardPage />} />
            <Route path="/myadmin" element={<DashboardHome />} />
            <Route path="/vendors" element={<VendorManagement />} />
            <Route
              path="/tenants"
              element={isSuperAdmin ? <TenantManagement /> : <Navigate to="/admin" replace />}
            />
            <Route
              path="/tenants/:tenantId"
              element={isSuperAdmin ? <TenantManagement /> : <Navigate to="/admin" replace />}
            />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/client" element={<ClientManagement />} />
            <Route path="/quotation" element={<QuotationsManagement />} />
            <Route path="/products" element={<ProducManagment />} />
            <Route path="/schedule" element={<ScheduleJobDashboard />} />
            <Route path="/day-planner" element={<DayPlannerPage />} />
            <Route
              path="/projects"
              element={hasProjectAddon ? <ProjectsPage /> : <Navigate to="/admin" replace />}
            />
            <Route
              path="/phases"
              element={hasProjectAddon ? <PhasesPage /> : <Navigate to="/admin" replace />}
            />
            <Route path="/customers" element={<CustomerManagment />} />
            <Route path="/asset-tracking" element={<AssetTracking />} />
            <Route path="/jobs" element={<JobManagement />} />
            <Route path="/bulk-import" element={<BulkJobImport />} />
            <Route path="/bulk-import/:batchId" element={<BulkJobImport />} />
            {/* <Route path="/edr" element={<EDRManagement />} /> */}
            <Route path="/teams" element={<TeamManagement />} />
            <Route path="/master-data" element={<MasterData />} />
            <Route
              path="/sla"
              element={hasSlaAddon ? <SLAManagement /> : <Navigate to="/admin" replace />}
            />
            <Route path="/global-search" element={<GlobalSearchResults />} />
            <Route path="/ai-assistant" element={<AiAssistantPage />} />
            <Route path="/ai-billing" element={<AiBillingPage />} />
            <Route path="/support" element={<SupportManagement />} />
            <Route path="/branches" element={<BranchManagement />} />
            <Route path="/logs" element={<SystemLogs />} />
            <Route path="/reports" element={<ReportSection />} />
            <Route
              path="/project-reports"
              element={hasProjectAddon ? <ProjectReports /> : <Navigate to="/admin" replace />}
            />
            <Route path="/settings" element={<AdminSettings />} />
            <Route
              path="/subscription"
              element={
                isSubscriptionBypassed ? (
                  <Navigate to="/admin" replace />
                ) : (
                  <UpgradePlan />
                )
              }
            />

            <Route path="/invoices" element={<InvoiceManagement />} />

            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>

        {/* Bottom Tabs only for Mobile */}

      </div>
    </div>

  );
};

export default SuperAdminDashboard;


