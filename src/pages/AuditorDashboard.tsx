import React, { useRef, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

import { roleSidebarConfig } from "../services/roleSidebarConfig";
import ClientManagement from "../components/admin/JobManagement";
import PrivateFooter from "../components/Privatefooter";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import VendorSettings from "../components/vendor/VendorSettings";

import ReportSection from "../components/admin/JobReportSection";

const AuditorDashboard = () => {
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
               pb-28 lg:pb-6
               min-h-[calc(100vh-56px)]
             "
                >
                    <Routes>
                        <Route path="/jobs" element={<ClientManagement />} />
                        <Route path="/reports" element={<ReportSection />} />
                        <Route path="/settings" element={<VendorSettings />} />

                        <Route path="*" element={<Navigate to="/auditor/jobs" replace />} />
                    </Routes>


                </main>
                {/* <PrivateFooter /> */}
            </div>
        </div>
    );
};

export default AuditorDashboard;
