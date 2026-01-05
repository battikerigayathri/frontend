"use client";

import React, { useState, ReactNode, useEffect } from "react";
import Sidebar from "./SideBarAuth";
import { PanelLeftOpen } from "lucide-react";

interface AdminLayoutWrapperProps {
    children: ReactNode;
    authCheck: ReactNode;
}

const AdminLayoutWrapper: React.FC<AdminLayoutWrapperProps> = ({ children, authCheck }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    const toggleMobileSidebar = () => {
        setIsMobileOpen(!isMobileOpen);
    };

    useEffect(() => {
        if (darkMode) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }, [darkMode]);

    return (
        <div className="flex min-h-screen bg-[#F9FAFB] dark:bg-gray-900">
            {/* Mobile Toggle Button */}
            <button
                onClick={toggleMobileSidebar}
                className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-white dark:bg-gray-800 rounded-md shadow-md text-gray-700 dark:text-gray-200"
            >
                <PanelLeftOpen className="h-6 w-6" />
            </button>

            {/* Sidebar with controlled state */}
            <Sidebar
                isCollapsed={isCollapsed}
                toggleSidebar={toggleSidebar}
                isMobileOpen={isMobileOpen}
                toggleMobileSidebar={toggleMobileSidebar}
                darkMode={darkMode}
        setDarkMode={setDarkMode}
            />

            {/* Auth Check Component (rendered but hidden or logical) */}
            {authCheck}

            {/* Main Content Area with dynamic margin */}
            <main
                className={`flex-1 transition-all duration-300 ease-in-out ${isCollapsed ? "lg:ml-[80px]" : "lg:ml-[260px]"
                    } ml-0`}
            >
                <div className="w-full">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayoutWrapper;
