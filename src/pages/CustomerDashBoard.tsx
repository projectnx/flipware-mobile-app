import React, { useEffect, useLayoutEffect, useState } from "react";
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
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
    Filter,
    LogOut,
    Menu,
    X,
    ChevronDown,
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
import UserManagement from "../components/admin/UserManagement";
import JobManagement from "../components/customer/JobManagment";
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
import ProductManagement from "../components/vendor/ProductView";
import { getLocalDateTime } from "../services/utils";
import CountryCurrencySelector from "../services/currencyButton";
import VendorSettings from "../components/vendor/VendorSettings";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import BottomNavigation from "../components/layout/BottomNavigation";
import InvoiceManagement from "../components/admin/JobInvoiceManagment";
import LocationWiseJobsMap from "../components/dashboard/LocationWiseJobsMap";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});
const CustomerDashboard = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const navigate = useNavigate()
    const [jobs, setJobs] = useState([]);
    const [jobOptions, setJobOptions] = useState([]);
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [selectedJob, setSelectedJob] = useState()
    const menus = roleSidebarConfig[user?.userRoleName] || [];
    const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};
    const [showModal, setShowModal] = useState(false);
    const [open, setOpen] = useState(false);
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
                value: "2,847",
                change: "+12%",
                changeType: "increase",
                icon: Briefcase,
            },
            {
                name: "Active Vendors",
                value: "142",
                change: "+5%",
                changeType: "increase",
                icon: Building2,
            },
            {
                name: "Pending Applications",
                value: "28",
                change: "-3%",
                changeType: "decrease",
                icon: Clock,
            },
            {
                name: "Active Users",
                value: "1,024",
                change: "+8%",
                changeType: "increase",
                icon: Users,
            },
        ];

        const recentJobsData = [
            { name: "Mon", completed: 45, pending: 12, inProgress: 8 },
            { name: "Tue", completed: 52, pending: 15, inProgress: 10 },
            { name: "Wed", completed: 38, pending: 8, inProgress: 6 },
            { name: "Thu", completed: 61, pending: 18, inProgress: 12 },
            { name: "Fri", completed: 55, pending: 14, inProgress: 9 },
            { name: "Sat", completed: 35, pending: 6, inProgress: 4 },
            { name: "Sun", completed: 28, pending: 4, inProgress: 3 },
        ];

        const categoryData = [
            { name: "Plumbing", value: 35, color: "#3B82F6" },
            { name: "Electrical", value: 28, color: "#10B981" },
            { name: "HVAC", value: 18, color: "#F59E0B" },
            { name: "General", value: 19, color: "#EF4444" },
        ];

        const recentApplications = [
            {
                id: 1,
                company: "ABC Plumbing Services",
                status: "pending",
                submittedDate: "2025-01-15",
                category: "Plumbing",
            },
            {
                id: 2,
                company: "ElectriTech Solutions",
                status: "approved",
                submittedDate: "2025-01-14",
                category: "Electrical",
            },
            {
                id: 3,
                company: "CoolAir HVAC",
                status: "under_review",
                submittedDate: "2025-01-13",
                category: "HVAC",
            },
            {
                id: 4,
                company: "FixIt General Maintenance",
                status: "pending",
                submittedDate: "2025-01-12",
                category: "General",
            },
        ];


        const getPriorityBadge = (priority: string) => {
            const priorityConfig = {
                High: { color: "bg-red-100 text-red-800", text: "High" },
                Medium: { color: "bg-yellow-100 text-yellow-800", text: "Medium" },
                Low: { color: "bg-green-100 text-green-800", text: "Low" },
            };

            const config = priorityConfig[priority as keyof typeof priorityConfig] || {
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
                assignedUserId: event.assignedUserId === null ? 0 : event.assignedUserId,
                estimatedHours: event.estimatedHours,
                start: event.start,
                end: event.end,
                status: event?.status,
                id: event?.id,
                startedAt: event?.startedAt,
                endDate: event?.endDate,
                teamName: event.teamName,
                assignedUserName: event.assignedUserName
            });
            setShowModal(true);
        };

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

        return (
            <div className="w-full max-w-full overflow-hidden">
                {/* Welcome Section */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-4 sm:p-6 text-white">
                    <h1 className="text-xl sm:text-2xl font-bold mb-2 break-words">
                        Welcome back, {user?.firstName}!
                    </h1>
                    <p className="text-sm sm:text-base text-blue-100">
                        Here's what's happening with your roster system today.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.name}
                            className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200"
                        >
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="bg-blue-100 p-3 rounded-lg">
                                        <stat.icon className="w-6 h-6 text-blue-600" />
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">
                                        {stat.name}
                                    </p>
                                    <div className="flex items-baseline">
                                        <p className="text-2xl font-semibold text-gray-900">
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

                <LocationWiseJobsMap />

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-4">
                    {/* Job Status Chart */}
                    <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                            Weekly Job Status
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={recentJobsData}>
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

                    {/* Category Distribution */}
                    <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                            Job Categories
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={categoryData}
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
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Applications */}


                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4 overflow-hidden">
                    <div className="p-4 sm:p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                                Recent Schedule Jobs
                            </h3>
                            {/* <Link
                to="/vendor/Schedule"
                className="text-sm text-green-600 hover:text-green-700 font-medium"
              >
                View all →
              </Link> */}
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <div className="w-full min-w-[540px] md:min-w-0 p-2 sm:p-4 bg-white dark:bg-gray-700 rounded-lg shadow">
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
                                onSelectSlot={(slotInfo) => handleSlotSelect(slotInfo)}
                                eventPropGetter={(event) => {
                                    let bgColor = "#6b7280"; // default gray
                                    switch (event.statusId || event.status) {
                                        case 1: bgColor = "#fbbf24"; break; // yellow
                                        case 2: bgColor = "#10b981"; break; // green
                                        case 3: bgColor = "#ef4444"; break; // red
                                        case 4: bgColor = "#3b82f6"; break; // blue
                                        case 5: bgColor = "#f59e0b"; break; // orange
                                        case 6: bgColor = "#22c55e"; break; // light green
                                        case 7: bgColor = "#9ca3af"; break; // gray
                                        case 8: bgColor = "#6366f1"; break; // indigo
                                        case 9: bgColor = "#000000"; break; // black
                                        default: bgColor = "#6b7280";
                                    }

                                    return {
                                        style: {
                                            backgroundColor: bgColor,
                                            color: "white",
                                            borderRadius: "12px",       // softer rounded corners
                                            padding: "4px 8px",         // more breathing space
                                            border: "none",
                                            boxShadow: "0 1px 3px rgba(0,0,0,0.2)", // subtle shadow
                                            fontSize: "13px",           // slightly bigger for readability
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
                                        <div className="rbc-toolbar flex flex-col sm:flex-row flex-wrap justify-between items-stretch sm:items-center mb-2 gap-2">
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    className="px-3 py-1 rounded-md text-sm font-medium 
                         bg-gray-200 text-gray-800 hover:bg-gray-300 
                         dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                                                    onClick={() => toolbarProps.onNavigate('TODAY')}
                                                >
                                                    Today
                                                </button>
                                                <button
                                                    className="px-3 py-1 rounded-md text-sm font-medium 
                         bg-gray-200 text-gray-800 hover:bg-gray-300 
                         dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                                                    onClick={() => toolbarProps.onNavigate('PREV')}
                                                >
                                                    Back
                                                </button>
                                                <button
                                                    className="px-3 py-1 rounded-md text-sm font-medium 
                         bg-gray-200 text-gray-800 hover:bg-gray-300 
                         dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600"
                                                    onClick={() => toolbarProps.onNavigate('NEXT')}
                                                >
                                                    Next
                                                </button>
                                            </div>

                                            <h2 className="font-semibold text-sm sm:text-lg text-center sm:text-left">{toolbarProps.label}</h2>

                                            <div className="flex flex-wrap gap-2">
                                                {['month', 'week', 'day', 'agenda'].map((view) => (
                                                    <button
                                                        key={view}
                                                        onClick={() => toolbarProps.onView(view)}
                                                        className={`px-3 py-1 rounded-md text-sm font-medium
                  bg-gray-200 text-gray-800 hover:bg-gray-300
                  dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600
                  ${toolbarProps.view === view ? 'ring-2 ring-blue-400 dark:ring-blue-300' : ''}`}
                                                    >
                                                        {view.charAt(0).toUpperCase() + view.slice(1)}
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
                                            <strong className="block truncate">{event.title}</strong>
                                        </div>
                                    ),
                                }}
                            />
                        </div>
                    </div>


                </div>
                {/* Recent Jobs */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4 overflow-hidden">
                    <div className="p-4 sm:p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                                Recent Jobs
                            </h3>
                            <Link
                                to="/customer/jobs"
                                className="text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                                View all →
                            </Link>
                        </div>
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
                                {jobOptions?.slice(0, 5).map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-600">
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
                                                    title={job.location} // shows full text on hover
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
                    <div className="block md:hidden p-3 space-y-3">
                        {jobOptions?.slice(0, 5).map((job) => (
                            <div
                                key={job.id}
                                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                            {job.title}
                                        </p>
                                        <p className="text-xs text-gray-500">Job #{job.id}</p>
                                    </div>
                                    <div className="shrink-0">{getStatusBadge(job.statusName)}</div>
                                </div>

                                <div className="mt-3 flex items-start gap-2 text-sm text-gray-700">
                                    <MapPin
                                        onClick={() => {
                                            setIsViewOpen(true);
                                            setSelectedJob(job);
                                        }}
                                        className="w-4 h-4 mt-0.5 text-blue-500 shrink-0"
                                    />
                                    <span className="line-clamp-2 break-words">
                                        {job.location || "N/A"}
                                    </span>
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-3">
                                    <div className="rounded-lg bg-gray-50 p-3">
                                        <p className="text-[11px] text-gray-500">Technician</p>
                                        <p className="mt-1 text-sm font-medium text-gray-900 truncate">
                                            {job.technician || "N/A"}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-gray-50 p-3">
                                        <p className="text-[11px] text-gray-500">Priority</p>
                                        <div className="mt-1">{getPriorityBadge(job.priorityName)}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions */}

            </div>
        );
    };


    const GetScheduleJobList = async () => {
        try {
            const filters: any = {};
            if (user?.id) filters.UserId = user?.id
            const response = await apiService.getScheeduleJob(filters);
            setJobs(
                (response?.data || []).map((job: any) => {
                    const start = new Date(job.createdAt);
                    const end = new Date(start.getTime() + job.estimatedHours * 60 * 60 * 1000);
                    return {
                        ...job,
                        start,
                        end,
                    };
                })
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
            filters.UserId = user?.id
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


    useEffect(() => {
        GetScheduleJobList()
        GetJobList()
    }, [])
    return (
        <div className="flex min-h-screen bg-gray-50">
            <BottomNavigation role={user?.userRoleName || "Customer"} />
            {/* Mobile sidebar backdrop */}
            

            {/* Sidebar */}
            <Sidebar   sidebarOpen={sidebarOpen}
  setSidebarOpen={setSidebarOpen}/>

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
             <Header  sidebarOpen={sidebarOpen}
  setSidebarOpen={setSidebarOpen}/>

                {/* Page content */}
                <main className="p-3 sm:p-4 lg:p-6 pb-28 lg:pb-6 min-w-0 max-w-full overflow-x-hidden bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/" element={<DashboardHome />} />
                        <Route path="/jobs" element={<JobManagement />} />
                        <Route path="/product" element={<ProductManagement />} />
                        <Route path="/settings" element={<AdminSettings />} />
                        <Route path="/invoices" element={<InvoiceManagement />} />


                    </Routes>
                </main>
                {/* <PrivateFooter /> */}
            </div>
        </div>
    );
};

export default CustomerDashboard;
