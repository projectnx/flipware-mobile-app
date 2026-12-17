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
import ClientManagement from "../components/admin/JobManagement";
import PrivateFooter from "../components/Privatefooter";
import CountryCurrencySelector from "../services/currencyButton";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import BottomNavigation from "../components/layout/BottomNavigation";
import InvoiceManagement from "../components/admin/JobInvoiceManagment";
import ReportSection from "../components/admin/JobReportSection";
import ScheduleJobDashboard from "../components/admin/ScheduleJob";

const SupervisorDashboard = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    

    const menus = roleSidebarConfig[user?.userRoleName] || [];
    let existingUser: any = {};
    try {
        existingUser = JSON.parse(localStorage.getItem("userData") || "{}") || {};
    } catch {
        existingUser = {};
    }
    return (
       <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 custom:bg-custom-background">
            {/* Sidebar (drawer on mobile, static on desktop) */}
            <BottomNavigation role={user?.userRoleName || "Supervisor"} />
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      
            {/* Main content wrapper */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="sticky top-0 z-40">
                <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
              </div>
      
              {/* Page content */}
              <main
                className="
              px-3 sm:px-4 lg:px-6
              pt-4
              pb-28 lg:pb-6
              min-h-[calc(100vh-56px)]
            "
              >
                    <Routes>
                        <Route path="/jobs" element={<ClientManagement />} />
                        <Route path="/reports" element={<ReportSection />} />
                        <Route path="/schedule" element={<ScheduleJobDashboard />} />
                        <Route path="/settings" element={<VendorSettings />} />

                        <Route path="*" element={<Navigate to="/supervisor/jobs" replace />} />
                    </Routes>


                </main>
                {/* <PrivateFooter /> */}
            </div>
        </div>
    );
};

export default SupervisorDashboard;
