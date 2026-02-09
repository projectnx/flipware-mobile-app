import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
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

const DefaultUserDashboard = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.name}
                            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200"
                        >
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="bg-green-100 p-3 rounded-lg">
                                        <stat.icon className="w-6 h-6 text-green-600" />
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
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Recent Jobs
                            </h3>
                            <Link
                                to="/vendor/jobs"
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
                            <tbody className="bg-white divide-y divide-gray-200">
                                {recentJobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-gray-50 dark:hover:dark:bg-gray-700">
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
                <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
                    {menus?.map((item) => {
                        const isActive =
                            location.pathname === item.href ||
                            (item.href !== "/vendor" &&
                                location.pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${isActive
                                    ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700 dark:bg-blue-900 dark:text-blue-300 custom:bg-custom-primary custom:text-white"
                                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 custom:text-custom-text custom:hover:bg-gray-100"
                                    }`}
                                onClick={() => {
                                    if (window.innerWidth < 1024) {
                                        setSidebarOpen(false);
                                    }
                                }}
                            >
                                <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />

                                {/* This will make every text label exactly same width and prevent resize/jump */}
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
                            <button className="p-2 text-gray-400 hover:text-gray-600 relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>

                            {/* User Profile Dropdown */}
                            <div className="relative" ref={menuRef}>
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center px-2 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 custom:text-custom-text rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100 group"
                                >
                                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        {user?.firstName?.charAt(0)}
                                    </div>

                                    {/* <ChevronDown className="w-4 h-4 ml-1 text-gray-400 hidden sm:block" /> */}
                                </button>

                                {/* Dropdown Menu */}
                                {userMenuOpen && (
                                    <div className="absolute right-0 z-10 mt-2 w-56 bg-white dark:bg-gray-800 custom:bg-custom-surface border border-gray-200 dark:border-gray-700 custom:border-gray-300 rounded-lg shadow-lg">

                                        {/* User Info */}
                                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100">
                                            <button onClick={() => {
                                                navigate(`/vendor/settings`, { state: { isEditable: "profile" } });
                                                setUserMenuOpen(false); // ✅ close dropdown
                                            }} className="flex items-center gap-2 ">
                                                <User2 className="w-4 h-4 " />
                                                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 custom:text-custom-text">
                                                    {user?.firstName} {user?.lastName}
                                                    <span className="ml-1 text-[10px] text-gray-500 dark:text-gray-400 custom:text-custom-muted">
                                                      
                                                    </span>
                                                </p>
                                            </button>


                                        </div>
                                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100">
                                            <button onClick={() => {
                                                navigate(`/vendor/settings`, { state: { isEditable: "security" } });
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
                </div>

                {/* Page content */}
                <main className="p-4 lg:p-6 min-w-0 bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/" element={<DashboardHome />} />
                        <Route path="/technician" element={<DashboardHome />} />
                        {/* <Route path="/users" element={<VendorUserManagement />} />
            <Route path="/teams" element={<VendorTeamManagement />} />
            <Route path="/jobs" element={<VendorJobManagement />} />
            <Route path="/logs" element={<VendorLogs />} />
            <Route path="/settings" element={<VendorSettings />} /> */}
                    </Routes>
                </main>
            </div>
        </div>
    );
};

export default DefaultUserDashboard;
