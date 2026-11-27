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
    Smartphone,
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
import ProductManagement from "../components/vendor/ProductView";
import DayPlannerPage from "./DayPlannerPage";
import BottomNavigation from "../components/layout/BottomNavigation";
import { getLocalDateTime } from "../services/utils";
import CountryCurrencySelector from "../services/currencyButton";
import TechnicianDeviceHistory from "../components/device/TechnicianDeviceHistory";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});
const FieldTechnicianDashboard = () => {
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
    const existingUser = JSON.parse(localStorage.getItem("userData")) || {};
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
            <div className="">
                {/* Welcome Section */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
                    <h1 className="text-2xl font-bold mb-2">
                        Welcome back, {user?.firstName}!
                    </h1>
                    <p className="text-blue-100">
                        Here's what's happening with your roster system today.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.name}
                            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200"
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

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                    {/* Job Status Chart */}
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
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
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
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
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Recent Vendor Applications
                            </h3>
                            <Link
                                to="/admin/vendors"
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                View all →
                            </Link>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Company
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Category
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Submitted
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {recentApplications.map((application) => (
                                    <tr key={application.id} className="hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {application.company}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {application.category}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(application.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(application.submittedDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button className="text-blue-600 hover:text-blue-900 mr-4">
                                                Review
                                            </button>
                                            <button className="text-green-600 hover:text-green-900 mr-4">
                                                Approve
                                            </button>
                                            <button className="text-red-600 hover:text-red-900">
                                                Reject
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">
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
                        <div className="p-4   bg-white dark:bg-gray-700 rounded-lg shadow">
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
                                        <div className="rbc-toolbar flex flex-wrap justify-between items-center mb-2 gap-2">
                                            <div className="space-x-2">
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

                                            <h2 className="font-semibold text-lg">{toolbarProps.label}</h2>

                                            <div className="space-x-2">
                                                {['month', 'week', 'day', 'agenda'].map((view) => (
                                                    <button
                                                        key={view}
                                                        onClick={() => toolbarProps.onView(view)}
                                                        className={` rounded-md text-sm font-medium
                  bg-gray-200 text-gray-800 hover:bg-gray-300
                  dark:bg-gray-800 dark:text-white dark:hover:bg-gray-600
                  ${toolbarProps.view === view ? 'ring-2 ring-blue-400 dark:ring-blue-300' : ''}`}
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
                                            <strong className="block truncate">{event.title}</strong>
                                        </div>
                                    ),
                                }}
                            />
                        </div>
                    </div>


                </div>
                {/* Recent Jobs */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Recent Jobs
                            </h3>
                            <Link
                                to="/admin/jobs"
                                className="text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                                View all →
                            </Link>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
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
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                    <Link
                        to="/admin/users"
                        className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center">
                            <div className="bg-green-100 p-3 rounded-lg">
                                <UserPlus className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900">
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
                        className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center">
                            <div className="bg-blue-100 p-3 rounded-lg">
                                <Briefcase className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900">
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
                        className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center">
                            <div className="bg-purple-100 p-3 rounded-lg">
                                <Settings className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900">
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
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div className="fixed inset-0 flex z-40 lg:hidden">
                    <div
                        className="fixed inset-0 bg-gray-600 bg-opacity-75"
                        onClick={() => setSidebarOpen(false)}
                    />
                </div>
            )}

            {/* Sidebar */}
            <div
                className={`fixed inset-y-0 left-0 flex flex-col w-64 bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 z-50`}
            >
                {/* Logo */}
                <div className="flex items-center justify-between h-16 px-2 border-b border-gray-200 dark:border-gray-700 custom:border-gray-300">
                    <div className="flex items-center">
                        <Logo />
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-2 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
                    {menus?.map((item) => {
                        const isActive =
                            location.pathname === item.href ||
                            (item.href !== "/technician" &&
                                location.pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${isActive
                                    ? "bg-green-50 text-green-700 border-r-2 border-green-700 dark:bg-green-900 dark:text-green-300 custom:bg-custom-primary custom:text-white"
                                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 custom:text-custom-text custom:hover:bg-gray-100"
                                    }`}
                                onClick={() => {
                                    if (window.innerWidth < 1024) {
                                        setSidebarOpen(false);
                                    }
                                }}
                            >
                                {/* Icon */}
                                <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />

                                {/* Label */}
                                <span className="w-36 truncate whitespace-nowrap">
                                    {item.name}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Menu */}
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
                <div className="bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional border-b border-gray-200 dark:border-gray-700 custom:border-gray-300">
                    <div className="flex items-center justify-between h-16 px-4 lg:px-6">
                        {/* Left section: Sidebar toggle + Search */}
                        <div className="flex items-center space-x-2">
                            {/* Sidebar toggle (Mobile Only) */}
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-2 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100"
                            >
                                <Menu className="w-5 h-5" />
                            </button>

                            {/* Search input (Hidden on small screens) */}

                            <div className="relative hidden md:flex min-w-[300px] md:w-[600px] max-w-full overflow-hidden">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className=" pl-10 py-2 border bg-white rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white custom:bg-custom-surface custom:border-gray-400 custom:text-custom-text"
                                />
                            </div>
                        </div>

                        {/* Right section: Notification + User Dropdown */}
                        <div className="flex items-center space-x-3">
                            {/* Theme Toggle */}
                            <ThemeToggle />

                            {/* Notifications */}
                                         <button onClick={() => { setUserMenuOpen(false); setOpen(!open) }}

                                className="p-2 text-gray-400 hover:text-gray-600 relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>

                              <div className="relative">
                                  <CountryCurrencySelector />
                            </div>


                            {/* User Profile Dropdown */}
                            <div className="relative">
                                <button
                                                      onClick={() => { setUserMenuOpen(!userMenuOpen); setOpen(false) }}

                                    className="flex items-center px-2 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 custom:text-custom-text rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100 group"
                                >
                                    <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-blue-600 text-white text-sm font-bold">
                                        {user?.profileImage ? (
                                            <img
                                                src={`${BASE_URL}/${user.profileImage}`}
                                                alt={user?.firstName}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span>{user?.firstName?.charAt(0)}</span>
                                        )}
                                    </div>

                                    {/* <ChevronDown className="w-4 h-4 ml-1 text-gray-400 hidden sm:block" /> */}
                                </button>

                                {/* Dropdown Menu */}
                                {userMenuOpen && (
                                    <div className="absolute right-0 z-10 mt-2 w-56 bg-white dark:bg-gray-800 custom:bg-custom-surface border border-gray-200 dark:border-gray-700 custom:border-gray-300 rounded-lg shadow-lg">

                                        {/* User Info */}
                                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100">
                                            <button onClick={() => {
                                                navigate(`/admin/settings`, { state: { isEditable: "profile" } });
                                                setUserMenuOpen(false); // ✅ close dropdown
                                            }} className="flex items-center gap-2 ">
                                                <User2 className="w-4 h-4 " />
                                                <div className="flex flex-col items-start">
                                                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 custom:text-custom-text truncate max-w-[150px]">
                                                        {existingUser?.firstName} {existingUser?.lastName}
                                                    </p>

                                                    <span className="text-[10px] text-gray-500 dark:text-gray-400 custom:text-custom-muted">
                                                        (Field Technician)
                                                    </span>
                                                </div>
                                            </button>


                                        </div>
                                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100">
                                            <button onClick={() => {
                                                navigate(`/technician/device`);
                                                setUserMenuOpen(false); // ✅ close dropdown
                                            }} className="flex items-center gap-2 ">
                                                <Smartphone className="w-4 h-4 text-blue-600" />
                                                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 custom:text-custom-text">
                                                    Registered Device
                                                </p>
                                            </button>
                                        </div>
                                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100">
                                            <button onClick={() => {
                                                navigate(`/admin/settings`, { state: { isEditable: "security" } });
                                                setUserMenuOpen(false); // ✅ close dropdown
                                            }} className="flex items-center gap-2 ">
                                                <Lock className="w-4 h-4" />
                                                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 custom:text-custom-text">
                                                    Change Password
                                                </p>
                                            </button>
                                        </div>
                                        {/* Sign out button */}
                                        <button
                                            onClick={logout}
                                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 custom:text-custom-text hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100"
                                        >
                                            <LogOut className="w-4 h-4 mr-2" />
                                            Sign out
                                        </button>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>

                    {open && (
                        <div className="absolute right-0 mr-4 w-80 bg-white dark:bg-gray-900 shadow-2xl rounded-2xl border border-gray-100 dark:border-gray-700 z-50 transition-all duration-200">

                            {/* Header */}
                            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-t-2xl">
                                <h4 className="text-gray-900 dark:text-gray-100 font-semibold text-base">
                                    Notifications
                                </h4>
                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/40 px-2 py-0.5 rounded-full">
                                    {jobOptions.filter(note => note.status === 5).length} new
                                </span>

                            </div>

                            {/* Notification List */}
                            <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
                                {jobOptions.filter(note => note.status === 5).length > 0 ? (
                                    jobOptions
                                        .filter(note => note.status === 5)
                                        .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))
                                        .map((note) => {
                                            const statusStyles = {
                                                InProgress: "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-600",
                                                Completed: "bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 border-green-300 dark:border-green-600",
                                                Cancelled: "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300 border-red-300 dark:border-red-600",
                                                Assigned: "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-600",
                                            };
                                            const style = statusStyles[note.statusName] || statusStyles.InProgress;

                                            return (
                                                <div
                                                    key={note.id}
                                                    className={`group flex flex-col p-2 mb-3 border-l-4 rounded-xl transition-all hover:translate-x-1 hover:shadow-md ${style}`}
                                                >
                                                    {/* Title + Category */}
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                                                {note.title}
                                                            </h5>
                                                            {note.categoryName && (
                                                                <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 block">
                                                                    {note.categoryName}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-xs text-gray-400 dark:text-gray-500">
                                                            {new Date(note.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>

                                                    {/* Description */}
                                                    <p className="text-xs text-gray-700 dark:text-gray-300 mt-2 line-clamp-2 leading-snug">
                                                        {note.description}
                                                    </p>

                                                    {/* Footer */}
                                                    <div className="mt-3 flex justify-between items-center">
                                                        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                                                            {note.clientName}
                                                        </span>
                                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/60 dark:bg-gray-800/60 border border-gray-300 dark:border-gray-600">
                                                            {note.statusName || "InProgress"}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                ) : (
                                    <div className="p-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                                        No InProgress notifications
                                    </div>
                                )}
                            </div>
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
                                        className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                    >
                                        ✕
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
                                        {team.find((t) => t.id === formData.teamId)?.teamLeadName && (
                                            <div>
                                                <p className="text-sm text-gray-500">Assign Team</p>
                                                <p className="text-gray-800 dark:text-gray-300">
                                                    {team.find((t) => t.id === formData.teamId)?.teamLeadName || "—"}
                                                </p>
                                            </div>
                                        )}

                                        {/* Show Assign User only if assignedUserId exists */}
                                        {userData.find((u) => u.id === formData.assignedUserId) && (
                                            <div>
                                                <p className="text-sm text-gray-500">Assign User</p>
                                                <p className="text-gray-800 dark:text-gray-300">
                                                    {`${userData.find((u) => u.id === formData.assignedUserId)
                                                        .firstName} ${userData.find((u) => u.id === formData.assignedUserId)
                                                            .lastName}`}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <p className="text-sm text-gray-500">Start Time</p>
                                            <p className="text-gray-800 dark:text-gray-300">
                                                {getLocalDateTime(formData.start).toLocaleString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">End Time</p>
                                            <p className="text-gray-800 dark:text-gray-300">
                                                {getLocalDateTime(formData.end).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Status</p>
                                        <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                                            Completed
                                        </span>
                                    </div>

                                    <div className="flex justify-end pt-6 border-t">
                                        <button
                                            onClick={() => {
                                                setShowModal(false);
                                                setEditingJobId(null);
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

                </div>

                {/* Page content */}
                <main className="p-4 lg:p-6 min-w-0 bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/" element={<DashboardHome />} />

                        <Route path="/jobs" element={<JobManagement />} />
                        <Route
                            path="/day-planner"
                            element={<DayPlannerPage userRole="FieldTechnician" hideVendorFilter={true} />}
                        />
                        <Route path="/products" element={<ProductManagement />} />
                        <Route path="/device" element={<TechnicianDeviceHistory />} />
                    </Routes>
                </main>
                <PrivateFooter />
                <BottomNavigation role={"FieldTechnician"} />
            </div>
        </div>
    );
};

export default FieldTechnicianDashboard;
