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
    const existingUser = JSON.parse(localStorage.getItem("userData")) || {};
    console.log("existingUser", existingUser)
    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Mobile sidebar backdrop */}
        

            {/* Sidebar */}
         <Sidebar/>

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
               <Header/>

                {/* Page content */}
                <main className="p-4 lg:p-6 min-w-0 bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/jobs" element={<ClientManagement />} />
                                              <Route path="/reports" element={<ReportSection />} />
                                                                      <Route path="/schedule" element={<ScheduleJobDashboard />} />

                        <Route path="*" element={<Navigate to="/supervisor/jobs" replace />} />
                    </Routes>


                </main>
                {/* <PrivateFooter /> */}
            </div>
        </div>
    );
};

export default SupervisorDashboard;
