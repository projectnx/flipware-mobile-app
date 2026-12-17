import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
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
    Calendar,
    User,
    CalendarClock,
    Receipt,
    FilePenLine,
    Building2,
    HelpCircle,
    UserCircle,
    BarChart2,
    Boxes,
    Database,
    Monitor,
    User2,
    Lock,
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
import PrivateFooter from "../components/Privatefooter";
import ClientManagement from "../components/admin/ClientManagement";
import QuotationsManagement from "../components/admin/QuotationsManagement";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import BottomNavigation from "../components/layout/BottomNavigation";

const CallCenterSupportDashboard = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const [countryOpen, setCountryOpen] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState({
        code: "IN",
        currency: "INR",
    });

    const countryList = [
        { code: "IN", currency: "INR", symbol: "₹" },      // India 🇮🇳
        { code: "ZA", currency: "ZAR", symbol: "R" },      // South Africa 🇿🇦
        { code: "US", currency: "USD", symbol: "$" },      // United States 🇺🇸
    ];

    const navigate = useNavigate()
    const DashboardHome = () => {
        const stats = [
            {
                name: "Active Jobs",
                value: "24",
                change: "+3",
                changeType: "increase",
                icon: Briefcase,
            },
            {
                name: "Team Members",
                value: "18",
                change: "+2",
                changeType: "increase",
                icon: Users,
            },
            {
                name: "Completed This Week",
                value: "47",
                change: "+12",
                changeType: "increase",
                icon: CheckCircle,
            },
            {
                name: "Response Time (Avg)",
                value: "1.2h",
                change: "-0.3h",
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

        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                    setUserMenuOpen(false);
                }
            };
            document.addEventListener("mousedown", handleClickOutside);
            return () => document.removeEventListener("mousedown", handleClickOutside);
        }, []);


        const getStatusBadge = (status: string) => {
            const statusConfig = {
                pending: { color: "bg-yellow-100 text-yellow-800", text: "Pending" },
                in_progress: {
                    color: "bg-blue-100 text-blue-800",
                    text: "In Progress",
                },
                completed: { color: "bg-green-100 text-green-800", text: "Completed" },
                on_hold: { color: "bg-gray-100 text-gray-800", text: "On Hold" },
                Rejected: {
                    color: "bg-red-100 text-red-800",
                    icon: XCircle,
                    text: "Rejected",
                },

            };
            const config = statusConfig[status as keyof typeof statusConfig];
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
                high: { color: "bg-red-100 text-red-800", text: "High" },
                medium: { color: "bg-yellow-100 text-yellow-800", text: "Medium" },
                low: { color: "bg-green-100 text-green-800", text: "Low" },
            };
            const config = priorityConfig[priority as keyof typeof priorityConfig];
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
                <div className="bg-gradient-to-r from-green-600 to-emerald-700 rounded-xl p-6 text-white">
                    <h1 className="text-2xl font-bold mb-2">
                        Welcome back, {user?.firstName}!
                    </h1>
                    <p className="text-green-100">
                        Here's your team's performance overview for today.
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mt-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.name}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-3.5 sm:p-6 border border-gray-200 dark:border-gray-700"
                        >
                            <div className="flex items-center gap-2.5 sm:gap-4">
                                <div className="flex-shrink-0">
                                    <div className="bg-green-100 p-2 sm:p-3 rounded-xl">
                                        <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                                    </div>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 truncate">
                                        {stat.name}
                                    </p>
                                    <div className="flex items-baseline gap-1.5">
                                        <p className="text-lg sm:text-2xl font-semibold text-gray-900 dark:text-white">
                                            {stat.value}
                                        </p>
                                        <p
                                            className={`text-xs sm:text-sm font-medium ${stat.changeType === "increase"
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
                    {/* Weekly Jobs Chart */}
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Weekly Job Status
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={weeklyJobsData}>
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

                    {/* Response Time Trend */}
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Response Time Trend
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={responseTimeData}>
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
                </div>

                {/* Job Type Distribution & Team Performance */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                    {/* Job Type Distribution */}
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Job Type Distribution
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={jobTypeData}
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
                                    {jobTypeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Team Performance Summary */}
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Team Performance
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">
                                        Jobs Completed This Month
                                    </p>
                                    <p className="text-sm text-gray-600">Target: 120 jobs</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-green-600">98</p>
                                    <p className="text-sm text-green-600">82% of target</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">
                                        Customer Satisfaction
                                    </p>
                                    <p className="text-sm text-gray-600">Based on 45 reviews</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-blue-600">4.8</p>
                                    <p className="text-sm text-blue-600">★★★★★</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                                <div>
                                    <p className="font-medium text-gray-900">
                                        Average Response Time
                                    </p>
                                    <p className="text-sm text-gray-600">Last 30 days</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-orange-600">1.2h</p>
                                    <p className="text-sm text-orange-600">15% improvement</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Jobs */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Recent Jobs
                            </h3>
                            <Link
                                to="/call-center-support/client"
                                className="text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                                View all →
                            </Link>
                        </div>
                    </div>
                    <div className="block md:hidden divide-y divide-gray-100">
                        {recentJobs.map((job) => (
                            <div key={job.id} className="p-4 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-sm font-semibold text-gray-900 leading-snug">
                                            {job.title}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                            Job #{job.id}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 shrink-0">
                                        {getStatusBadge(job.status)}
                                        {getPriorityBadge(job.priority)}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-2 text-xs text-gray-600">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                        <span className="truncate">{job.location || "N/A"}</span>
                                    </div>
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
                            <tbody className="bg-white divide-y divide-gray-200">
                                {recentJobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50">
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
                                                    //  onClick={() => {
                                                    //    setIsViewOpen(true);
                                                    //    setSelectedJob(job);
                                                    //  }}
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
                                            {getPriorityBadge(job.priority)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(job.status)}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link
                        to="/call-center-support/client"
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center">
                            <div className="bg-green-100 p-3 rounded-lg">
                                <Users className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Clients
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    Manage client service requests
                                </p>
                            </div>
                        </div>
                    </Link>

                    <Link
                        to="/call-center-support/quotation"
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center">
                            <div className="bg-blue-100 p-3 rounded-lg">
                                <FileText className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Quotations
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    View and manage client quotations
                                </p>
                            </div>
                        </div>
                    </Link>

                    <Link
                        to="/call-center-support/settings"
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
                    >
                        <div className="flex items-center">
                            <div className="bg-purple-100 p-3 rounded-lg">
                                <Settings className="w-6 h-6 text-purple-600" />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Settings
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    Update profile and security settings
                                </p>
                            </div>
                        </div>
                    </Link>
                </div>
            </div>
        );
    };

    const menus = roleSidebarConfig[user?.userRoleName] || [];
    const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};
    console.log("existingUser", existingUser)
    return (
        <div className="flex min-h-screen bg-gray-50">
            <BottomNavigation role={user?.userRoleName || "Default"} />

            {/* Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
                <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

                {/* Page content */}
                <main className="p-3 sm:p-4 lg:p-6 pb-28 lg:pb-6 min-w-0 overflow-x-hidden bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/client" element={<ClientManagement />} />
                        <Route path="/quotation" element={<QuotationsManagement />} />
                        <Route path="/settings" element={<VendorSettings />} />

                        <Route path="*" element={<Navigate to="/call-center-support/client" replace />} />
                    </Routes>


                </main>
                {/* <PrivateFooter /> */}
            </div>
        </div>
    );
};

export default CallCenterSupportDashboard;
