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
import ClientManagement from "../components/client/JobManagment";
import PrivateFooter from "../components/Privatefooter";
import CountryCurrencySelector from "../services/currencyButton";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import BottomNavigation from "../components/layout/BottomNavigation";
import InvoiceManagement from "../components/admin/JobInvoiceManagment";
import ProjectsPage from "../components/admin/ProjectManagment";
import PhasesPage from "../components/admin/PhasesPage";
import { getUserAddons, isModuleActive } from "../services/utils";

const ProjectManagerDashboard = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const currentUser = user || (() => {
        try {
            const raw = localStorage.getItem("userData");
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    })();

    const isSuperAdmin = currentUser?.SuperAdminMode || currentUser?.userRoleName === "SuperAdmin";
    const addons = getUserAddons(currentUser);
    const hasProjectAddon = isSuperAdmin || isModuleActive(addons, 2);

    const menus = roleSidebarConfig[user?.userRoleName] || [];
    const existingUser = currentUser || {};
    return (
        <div className="flex min-h-screen bg-gray-50">
            <BottomNavigation role={user?.userRoleName || "ProjectManager"} />

            {/* Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
                <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

                {/* Page content */}
                <main className="p-3 sm:p-4 lg:p-6 pb-28 lg:pb-6 min-w-0 overflow-x-hidden bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route
                            path="/projects"
                            element={hasProjectAddon ? <ProjectsPage /> : <Navigate to="/project-manager/settings" replace />}
                        />
                        <Route
                            path="/phases"
                            element={hasProjectAddon ? <PhasesPage /> : <Navigate to="/project-manager/settings" replace />}
                        />
                        <Route path="/settings" element={<VendorSettings />} />

                        <Route path="*" element={<Navigate to={hasProjectAddon ? "/project-manager/projects" : "/project-manager/settings"} replace />} />
                    </Routes>


                </main>
                <div className="hidden lg:block">
                    <PrivateFooter />
                </div>
            </div>
        </div>
    );
};

export default ProjectManagerDashboard;
