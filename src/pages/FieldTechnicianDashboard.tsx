import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useLocation, useNavigate, Navigate } from "react-router-dom";
import {
    Briefcase,
    Settings,
    Bell,
    Search,
    LogOut,
    Menu,
    X,
    Clock,
    CheckCircle,
    PlayCircle,
    User2,
    Lock,
    MapPin,
    Smartphone,
    Calendar as CalendarIcon,
    RefreshCw,
    ChevronRight,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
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
    Legend,
} from "recharts";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";
import JobManagement from "../components/admin/JobManagement";
import { roleSidebarConfig } from "../services/roleSidebarConfig";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { apiService, BASE_URL } from "../services/api";
import ProductManagement from "../components/vendor/ProductView";
import DayPlannerPage from "./DayPlannerPage";
import BottomNavigation from "../components/layout/BottomNavigation";
import { getLocalDateTime } from "../services/utils";
import CountryCurrencySelector from "../services/currencyButton";
import TechnicianDeviceHistory from "../components/device/TechnicianDeviceHistory";
import VendorSettings from "../components/vendor/VendorSettings";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

interface WeeklyJobStatusItem {
    day: string;
    pending: number;
    inProgress: number;
    completed: number;
}

interface JobCategoryItem {
    name: string;
    value: number;
}

interface RecentJobItem {
    id: number | string;
    jobNumber?: string;
    title: string;
    location?: string;
    priority?: string;
    status?: string;
    dueDate?: string;
    categoryId?: number;
}

interface FieldTechnicianDashboardData {
    totalJobs: number;
    pendingJobs: number;
    inProgressJobs: number;
    completedJobs: number;
    scheduleStartDate?: string;
    scheduleEndDate?: string;
    weeklyJobStatus: WeeklyJobStatusItem[];
    jobCategories: JobCategoryItem[];
    recentScheduleJobs: any[];
    recentJobs: RecentJobItem[];
}

const CATEGORY_COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"];

const toDateInputValue = (value?: string) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return format(d, "yyyy-MM-dd");
};

const FieldTechnicianDashboard = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!userMenuOpen) return;
        const handleOutside = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, [userMenuOpen]);

    const [dashboardData, setDashboardData] = useState<FieldTechnicianDashboardData | null>(null);
    const [dashboardLoading, setDashboardLoading] = useState<boolean>(true);
    const [startDateFilter, setStartDateFilter] = useState<string>("");
    const [endDateFilter, setEndDateFilter] = useState<string>("");

    const [jobs, setJobs] = useState<any[]>([]);
    const [jobOptions, setJobOptions] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState<any>({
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
        status: "",
    });

    const menus = roleSidebarConfig[user?.userRoleName] || [];
    const existingUser = (() => {
        try {
            return JSON.parse(localStorage.getItem("userData") || "{}") || {};
        } catch {
            return {};
        }
    })();

    const mapScheduleEvents = (scheduleList: any[] = []) => {
        return scheduleList.map((job: any) => {
            const rawStart = job.start || job.scheduledStart || job.dueDate || job.createdAt || new Date().toISOString();
            const start = new Date(rawStart);
            const validStart = Number.isNaN(start.getTime()) ? new Date() : start;
            const rawEnd = job.end || job.scheduledEnd;
            const hours = Number(job.estimatedHours) || 1;
            const end = rawEnd && !Number.isNaN(new Date(rawEnd).getTime())
                ? new Date(rawEnd)
                : new Date(validStart.getTime() + hours * 60 * 60 * 1000);
            return {
                ...job,
                start: validStart,
                end,
            };
        });
    };

    const fetchDashboard = async (startDate?: string, endDate?: string) => {
        setDashboardLoading(true);
        try {
            const startParam = startDate ? `${startDate}T00:00:00` : undefined;
            const endParam = endDate ? `${endDate}T23:59:59` : undefined;
            const response = await apiService.getDashboardFieldTechnician(startParam, endParam);
            const data: FieldTechnicianDashboardData | null = response?.data || null;
            setDashboardData(data);

            if (data?.scheduleStartDate && !startDate) {
                setStartDateFilter(toDateInputValue(data.scheduleStartDate));
            }
            if (data?.scheduleEndDate && !endDate) {
                setEndDateFilter(toDateInputValue(data.scheduleEndDate));
            }

            if (Array.isArray(data?.recentScheduleJobs)) {
                setJobs(mapScheduleEvents(data.recentScheduleJobs));
            } else {
                setJobs([]);
            }
        } catch (error: any) {
            console.error("Error fetching field technician dashboard:", error?.message || error);
        } finally {
            setDashboardLoading(false);
        }
    };

    const GetJobList = async (Search?: string) => {
        try {
            const filters: any = {};
            if (Search?.trim()) filters.Search = Search.trim();
            if (user?.id) filters.UserId = user.id;
            const response = await apiService.getJob(filters);
            setJobOptions(response?.data || []);
        } catch (error: any) {
            console.error("Error fetching job list:", error?.message || error);
        }
    };

    useEffect(() => {
        fetchDashboard();
        GetJobList();
    }, []);

    const DashboardHome = () => {
        const stats = [
            {
                name: "Total Jobs",
                value: dashboardData?.totalJobs ?? 0,
                icon: Briefcase,
                accent: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
            },
            {
                name: "Pending Jobs",
                value: dashboardData?.pendingJobs ?? 0,
                icon: Clock,
                accent: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
            },
            {
                name: "In Progress",
                value: dashboardData?.inProgressJobs ?? 0,
                icon: PlayCircle,
                accent: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
            },
            {
                name: "Completed Jobs",
                value: dashboardData?.completedJobs ?? 0,
                icon: CheckCircle,
                accent: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
            },
        ];

        const weeklyChartData = dashboardData?.weeklyJobStatus || [];
        const categoryData = (dashboardData?.jobCategories || []).map((item, idx) => ({
            ...item,
            color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
        }));
        const recentJobs = dashboardData?.recentJobs || [];

        const getPriorityBadge = (priority?: string) => {
            const normalized = (priority || "").toLowerCase();
            const priorityConfig: Record<string, { color: string; text: string }> = {
                critical: { color: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300", text: "Critical" },
                high: { color: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300", text: "High" },
                medium: { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300", text: "Medium" },
                low: { color: "bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300", text: "Low" },
            };

            const config = priorityConfig[normalized] || {
                color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                text: priority || "Normal",
            };

            return (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
                    {config.text}
                </span>
            );
        };

        const getStatusBadge = (status?: string) => {
            const normalized = (status || "").toLowerCase().replace(/[\s_-]/g, "");
            const statusConfig: Record<string, { color: string; text: string }> = {
                pending: { color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300", text: "Pending" },
                assigned: { color: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300", text: "Assigned" },
                inprogress: { color: "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300", text: "In Progress" },
                completed: { color: "bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300", text: "Completed" },
                onhold: { color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300", text: "On Hold" },
                cancelled: { color: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300", text: "Cancelled" },
            };

            const config = statusConfig[normalized] || {
                color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                text: status || "Unknown",
            };

            return (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
                    {config.text}
                </span>
            );
        };

        const handleEventClick = (event: any) => {
            setFormData({
                ...event,
                title: event.title || "",
                description: event.description || "",
                teamId: event.teamId ?? 0,
                assignedUserId: event.assignedUserId ?? 0,
                estimatedHours: event.estimatedHours || "",
                start: event.start,
                end: event.end,
                status: event?.status || event?.statusName || "",
                id: event?.id,
                startedAt: event?.startedAt,
                endDate: event?.endDate,
            });
            setShowModal(true);
        };

        const handleApplyDateFilter = () => {
            fetchDashboard(startDateFilter || undefined, endDateFilter || undefined);
        };

        const handleResetDateFilter = () => {
            setStartDateFilter("");
            setEndDateFilter("");
            fetchDashboard();
        };

        return (
            <div className="space-y-4 pb-16 lg:pb-4">
                {/* Welcome & Schedule Date Range Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-sm">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold mb-1">
                                Welcome back, {user?.firstName || existingUser?.firstName || "Technician"}!
                            </h1>
                            <p className="text-blue-100 text-sm">
                                Here's your field job summary and schedule overview.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white/10 backdrop-blur-sm p-2.5 rounded-xl border border-white/15 w-full lg:w-auto">
                            <div className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-1.5 text-xs w-full sm:w-auto">
                                <input
                                    type="date"
                                    value={startDateFilter}
                                    onChange={(e) => setStartDateFilter(e.target.value)}
                                    aria-label="Start date"
                                    className="w-full min-w-0 bg-white/95 text-gray-900 text-xs rounded-lg px-2 py-2 outline-none"
                                />
                                <span className="text-blue-100 text-center px-0.5">to</span>
                                <input
                                    type="date"
                                    value={endDateFilter}
                                    onChange={(e) => setEndDateFilter(e.target.value)}
                                    aria-label="End date"
                                    className="w-full min-w-0 bg-white/95 text-gray-900 text-xs rounded-lg px-2 py-2 outline-none"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleApplyDateFilter}
                                    disabled={dashboardLoading}
                                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-lg bg-white text-blue-700 hover:bg-blue-50 text-xs font-semibold transition disabled:opacity-60"
                                >
                                    Apply
                                </button>
                                <button
                                    type="button"
                                    onClick={handleResetDateFilter}
                                    disabled={dashboardLoading}
                                    title="Reset to current month"
                                    className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition disabled:opacity-60"
                                >
                                    <RefreshCw className={`w-3.5 h-3.5 ${dashboardLoading ? "animate-spin" : ""}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={stat.name}
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-5 border border-gray-200 dark:border-gray-700 flex items-center justify-between"
                            >
                                <div>
                                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                        {stat.name}
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                        {dashboardLoading && !dashboardData ? "—" : stat.value}
                                    </p>
                                </div>
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.accent}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Weekly Job Status Chart */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Weekly Job Status
                        </h3>
                        {weeklyChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={weeklyChartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="day" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="completed" fill="#10B981" name="Completed" />
                                    <Bar dataKey="inProgress" fill="#3B82F6" name="In Progress" />
                                    <Bar dataKey="pending" fill="#F59E0B" name="Pending" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
                                {dashboardLoading ? "Loading weekly status..." : "No weekly job status data"}
                            </div>
                        )}
                    </div>

                    {/* Category Distribution */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Job Categories
                        </h3>
                        {categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) =>
                                            `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                                        }
                                        outerRadius={85}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-sm text-gray-400">
                                {dashboardLoading ? "Loading categories..." : "No job category data"}
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Schedule Jobs Calendar */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Recent Schedule Jobs
                            </h3>
                            {dashboardData?.scheduleStartDate && dashboardData?.scheduleEndDate && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    Schedule window: {format(new Date(dashboardData.scheduleStartDate), "dd MMM yyyy")} -{" "}
                                    {format(new Date(dashboardData.scheduleEndDate), "dd MMM yyyy")}
                                </p>
                            )}
                        </div>
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            {jobs.length} Scheduled
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <div className="p-4 bg-white dark:bg-gray-800 rounded-b-xl">
                            <Calendar
                                localizer={localizer}
                                events={jobs.map((job) => ({
                                    ...job,
                                    title: `${job.title}`,
                                }))}
                                startAccessor="start"
                                endAccessor="end"
                                style={{ height: 480 }}
                                className={`
                                    rounded-lg text-gray-900 dark:text-white
                                    dark:[&_.rbc-toolbar]:bg-gray-800
                                    dark:[&_.rbc-toolbar]:text-white
                                    dark:[&_.rbc-time-view]:bg-gray-800
                                    dark:[&_.rbc-month-view]:bg-gray-800
                                    dark:[&_.rbc-day-bg]:bg-gray-800
                                `}
                                onSelectEvent={(event) => handleEventClick(event)}
                                eventPropGetter={(event: any) => {
                                    let bgColor = "#6b7280";
                                    switch (event.statusId || event.status) {
                                        case 1: bgColor = "#fbbf24"; break;
                                        case 2: bgColor = "#10b981"; break;
                                        case 3: bgColor = "#ef4444"; break;
                                        case 4: bgColor = "#3b82f6"; break;
                                        case 5: bgColor = "#f59e0b"; break;
                                        case 6: bgColor = "#22c55e"; break;
                                        case "InProgress": bgColor = "#3b82f6"; break;
                                        case "Completed": bgColor = "#10b981"; break;
                                        case "Pending": bgColor = "#f59e0b"; break;
                                        default: bgColor = "#6b7280";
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
                                components={{
                                    toolbar: (toolbarProps: any) => (
                                        <div className="rbc-toolbar flex flex-wrap justify-between items-center mb-2 gap-2">
                                            <div className="space-x-2">
                                                <button
                                                    type="button"
                                                    className="px-3 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                                                    onClick={() => toolbarProps.onNavigate("TODAY")}
                                                >
                                                    Today
                                                </button>
                                                <button
                                                    type="button"
                                                    className="px-3 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                                                    onClick={() => toolbarProps.onNavigate("PREV")}
                                                >
                                                    Back
                                                </button>
                                                <button
                                                    type="button"
                                                    className="px-3 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                                                    onClick={() => toolbarProps.onNavigate("NEXT")}
                                                >
                                                    Next
                                                </button>
                                            </div>

                                            <h2 className="font-semibold text-lg">{toolbarProps.label}</h2>

                                            <div className="space-x-2">
                                                {["month", "week", "day", "agenda"].map((view) => (
                                                    <button
                                                        type="button"
                                                        key={view}
                                                        onClick={() => toolbarProps.onView(view)}
                                                        className={`px-2.5 py-1 rounded-md text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 ${
                                                            toolbarProps.view === view ? "ring-2 ring-blue-400 dark:ring-blue-300" : ""
                                                        }`}
                                                    >
                                                        {view.charAt(0).toUpperCase() + view.slice(1)}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ),
                                    event: ({ event }: any) => (
                                        <div
                                            className="max-h-16 overflow-y-auto"
                                            title={`${event.title} - ${event.statusName || event.status || ""}`}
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
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                                Recent Jobs
                            </h3>
                            <Link
                                to="/technician/jobs"
                                className="text-xs sm:text-sm text-green-600 hover:text-green-700 font-medium"
                            >
                                View all →
                            </Link>
                        </div>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-700">
                        {recentJobs.length > 0 ? (
                            recentJobs.map((job) => (
                                <div
                                    key={job.id}
                                    onClick={() => navigate("/technician/jobs")}
                                    className="p-4 space-y-2.5 active:bg-gray-50 dark:active:bg-gray-700/60 cursor-pointer transition"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                {job.title}
                                            </p>
                                            <p className="text-xs font-mono text-gray-500 dark:text-gray-400">
                                                {job.jobNumber || `Job #${job.id}`}
                                            </p>
                                        </div>
                                        {getStatusBadge(job.status)}
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <MapPin className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                                            <span className="truncate">{job.location || "N/A"}</span>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            {getPriorityBadge(job.priority)}
                                            {job.dueDate && (
                                                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                                                    {format(new Date(job.dueDate), "dd MMM")}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                {dashboardLoading ? "Loading recent jobs..." : "No recent jobs found."}
                            </div>
                        )}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900/50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Job Details
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Location
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Due Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Priority
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {recentJobs.length > 0 ? (
                                    recentJobs.map((job) => (
                                        <tr
                                            key={job.id}
                                            onClick={() => navigate("/technician/jobs")}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition"
                                        >
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {job.title}
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        {job.jobNumber || `Job #${job.id}`}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-900 dark:text-gray-200">
                                                    <MapPin className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0" />
                                                    <span className="max-w-[180px] truncate block" title={job.location}>
                                                        {job.location || "N/A"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                                {job.dueDate ? format(new Date(job.dueDate), "dd MMM yyyy") : "—"}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getPriorityBadge(job.priority)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(job.status)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                            {dashboardLoading ? "Loading recent jobs..." : "No recent jobs found."}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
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
                className={`fixed inset-y-0 left-0 flex flex-col w-64 bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional-lg transform ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 z-50`}
            >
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

                <nav className="flex-1 min-h-0 px-4 py-4 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
                    {menus?.map((item) => {
                        const isActive =
                            location.pathname === item.href ||
                            (item.href !== "/technician" &&
                                location.pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.name}
                                to={item.href}
                                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                                    isActive
                                        ? "bg-green-50 text-green-700 border-r-2 border-green-700 dark:bg-green-900 dark:text-green-300 custom:bg-custom-primary custom:text-white"
                                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 custom:text-custom-text custom:hover:bg-gray-100"
                                }`}
                                onClick={() => {
                                    if (window.innerWidth < 1024) {
                                        setSidebarOpen(false);
                                    }
                                }}
                            >
                                <item.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                                <span className="w-36 truncate whitespace-nowrap">
                                    {item.name}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
                <div className="sticky top-0 z-30 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md custom:bg-custom-surface shadow-professional border-b border-gray-200 dark:border-gray-700 custom:border-gray-300">
                    <div className="flex items-center justify-between h-16 px-4 lg:px-6">
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden p-2 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 custom:hover:bg-gray-100"
                            >
                                <Menu className="w-5 h-5" />
                            </button>

                            <div className="relative hidden md:flex min-w-[300px] md:w-[600px] max-w-full overflow-hidden">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="pl-10 py-2 border bg-white rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white custom:bg-custom-surface custom:border-gray-400 custom:text-custom-text"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                            <ThemeToggle />

                            <button
                                onClick={() => {
                                    setUserMenuOpen(false);
                                    setOpen(!open);
                                }}
                                className="p-2 text-gray-400 hover:text-gray-600 relative"
                            >
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>

                            <div className="relative">
                                <CountryCurrencySelector />
                            </div>

                            <div ref={userMenuRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUserMenuOpen(!userMenuOpen);
                                        setOpen(false);
                                    }}
                                    className="w-10 h-10 rounded-2xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-sm font-bold ring-2 ring-blue-500/20 shadow-sm active:scale-95 transition"
                                >
                                    {user?.profileImage ? (
                                        <img
                                            src={`${BASE_URL}/${user.profileImage}`}
                                            alt={user?.firstName}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span>{(existingUser?.firstName || user?.firstName || "U")?.charAt(0).toUpperCase()}</span>
                                    )}
                                </button>

                                {userMenuOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px] sm:hidden"
                                            onClick={() => setUserMenuOpen(false)}
                                        />
                                        <div className="fixed inset-x-3 top-[4.25rem] sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2.5 sm:w-72 z-50 bg-white dark:bg-gray-950 border border-gray-200/90 dark:border-gray-800 rounded-3xl shadow-2xl overflow-hidden">
                                            {/* Profile Summary Header */}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigate(`/technician/settings`, { state: { isEditable: "profile" } });
                                                    setUserMenuOpen(false);
                                                }}
                                                className="w-full px-4 py-3.5 text-left bg-gradient-to-br from-blue-50 via-white to-indigo-50/60 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3 active:scale-[0.99] transition"
                                            >
                                                <div className="w-11 h-11 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center shrink-0 shadow-sm">
                                                    {user?.profileImage ? (
                                                        <img
                                                            src={`${BASE_URL}/${user.profileImage}`}
                                                            alt={user?.firstName}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-base">
                                                            {(existingUser?.firstName || user?.firstName || "U")?.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                                        {existingUser?.firstName || user?.firstName} {existingUser?.lastName || user?.lastName}
                                                    </p>
                                                    {(user?.email || existingUser?.email) && (
                                                        <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                                                            {user?.email || existingUser?.email}
                                                        </p>
                                                    )}
                                                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                                        Field Technician
                                                    </span>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                                            </button>

                                            {/* Quick Menu Items */}
                                            <div className="p-2 space-y-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate(`/technician/settings`, { state: { isEditable: "profile" } });
                                                        setUserMenuOpen(false);
                                                    }}
                                                    className="w-full px-3 py-2.5 rounded-2xl text-left hover:bg-gray-50 dark:hover:bg-gray-900 active:bg-gray-100 flex items-center gap-3 transition"
                                                >
                                                    <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                                        <User2 className="w-4 h-4" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                            Profile Settings
                                                        </p>
                                                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                                            Update name, phone & photo
                                                        </p>
                                                    </div>
                                                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate(`/technician/device`);
                                                        setUserMenuOpen(false);
                                                    }}
                                                    className="w-full px-3 py-2.5 rounded-2xl text-left hover:bg-gray-50 dark:hover:bg-gray-900 active:bg-gray-100 flex items-center gap-3 transition"
                                                >
                                                    <span className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                                        <Smartphone className="w-4 h-4" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                            Registered Device
                                                        </p>
                                                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                                            View verified phone & logs
                                                        </p>
                                                    </div>
                                                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        navigate(`/technician/settings`, { state: { isEditable: "security" } });
                                                        setUserMenuOpen(false);
                                                    }}
                                                    className="w-full px-3 py-2.5 rounded-2xl text-left hover:bg-gray-50 dark:hover:bg-gray-900 active:bg-gray-100 flex items-center gap-3 transition"
                                                >
                                                    <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                                                        <Lock className="w-4 h-4" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                            Change Password
                                                        </p>
                                                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                                            Security & account credentials
                                                        </p>
                                                    </div>
                                                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                                                </button>
                                            </div>

                                            <div className="p-2 pt-1 border-t border-gray-100 dark:border-gray-800">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setUserMenuOpen(false);
                                                        logout();
                                                    }}
                                                    className="w-full px-3 py-2.5 rounded-2xl text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 active:bg-red-100 flex items-center gap-3 font-semibold text-sm transition"
                                                >
                                                    <span className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 flex items-center justify-center shrink-0">
                                                        <LogOut className="w-4 h-4" />
                                                    </span>
                                                    <span>Sign out</span>
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {open && (
                        <div className="absolute right-0 mr-4 w-80 bg-white dark:bg-gray-900 shadow-2xl rounded-2xl border border-gray-100 dark:border-gray-700 z-50 transition-all duration-200">
                            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-t-2xl">
                                <h4 className="text-gray-900 dark:text-gray-100 font-semibold text-base">
                                    Notifications
                                </h4>
                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/40 px-2 py-0.5 rounded-full">
                                    {jobOptions.filter((note) => note.status === 5).length} new
                                </span>
                            </div>

                            <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
                                {jobOptions.filter((note) => note.status === 5).length > 0 ? (
                                    jobOptions
                                        .filter((note) => note.status === 5)
                                        .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
                                        .map((note) => {
                                            const statusStyles: Record<string, string> = {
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
                                                            {note.createdAt ? new Date(note.createdAt).toLocaleDateString() : ""}
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-gray-700 dark:text-gray-300 mt-2 line-clamp-2 leading-snug">
                                                        {note.description}
                                                    </p>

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
                        <div className="fixed inset-0 flex items-center justify-center bg-black/50 p-3 sm:p-4 z-50">
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl p-4 sm:p-6 overflow-y-auto max-h-[85dvh]">
                                <div className="flex justify-between items-center mb-4 border-b dark:border-gray-700 pb-3">
                                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                                        Schedule Job Detail
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Job Title</p>
                                        <p className="text-base font-medium text-gray-900 dark:text-white">
                                            {formData.title}
                                        </p>
                                    </div>

                                    {formData.description && (
                                        <div>
                                            <p className="text-xs text-gray-500">Description</p>
                                            <p className="text-sm text-gray-800 dark:text-gray-300">
                                                {formData.description}
                                            </p>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-500">Start Time</p>
                                            <p className="text-sm text-gray-800 dark:text-gray-300">
                                                {formData.start ? getLocalDateTime(formData.start).toLocaleString() : "—"}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">End Time</p>
                                            <p className="text-sm text-gray-800 dark:text-gray-300">
                                                {formData.end ? getLocalDateTime(formData.end).toLocaleString() : "—"}
                                            </p>
                                        </div>
                                    </div>

                                    {formData.status && (
                                        <div>
                                            <p className="text-xs text-gray-500">Status</p>
                                            <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                                {formData.status}
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex justify-end pt-4 border-t dark:border-gray-700">
                                        <button
                                            type="button"
                                            onClick={() => setShowModal(false)}
                                            className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium"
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
                <main className="p-3 sm:p-4 lg:p-6 pb-safe-nav min-w-0 bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/" element={<DashboardHome />} />
                        <Route path="/jobs" element={<JobManagement />} />
                        <Route
                            path="/day-planner"
                            element={<DayPlannerPage userRole="FieldTechnician" hideVendorFilter={true} />}
                        />
                        <Route path="/products" element={<ProductManagement />} />
                        <Route path="/device" element={<TechnicianDeviceHistory />} />
                        <Route path="/settings" element={<VendorSettings />} />
                        <Route path="*" element={<Navigate to="/technician" replace />} />
                    </Routes>
                </main>
                <BottomNavigation role={"FieldTechnician"} />
            </div>
        </div>
    );
};

export default FieldTechnicianDashboard;
