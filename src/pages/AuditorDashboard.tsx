import React, { useRef, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

import { roleSidebarConfig } from "../services/roleSidebarConfig";
import ClientManagement from "../components/admin/JobManagement";
import PrivateFooter from "../components/Privatefooter";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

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
        <div className="flex min-h-screen bg-gray-50">
            {/* Mobile sidebar backdrop */}


            {/* Sidebar */}
            <Sidebar />

            {/* Main content */}
            <div className="flex-1 min-w-0">
                {/* Top bar */}
                <Header />

                {/* Page content */}
                <main className="p-4 lg:p-6 min-w-0 bg-gray-50 dark:bg-gray-900 custom:bg-custom-background min-h-screen">
                    <Routes>
                        <Route path="/jobs" element={<ClientManagement />} />
                        <Route path="/reports" element={<ReportSection />} />

                        <Route path="*" element={<Navigate to="/auditor/jobs" replace />} />
                    </Routes>


                </main>
                {/* <PrivateFooter /> */}
            </div>
        </div>
    );
};

export default AuditorDashboard;
