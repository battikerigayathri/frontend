"use client";

import React, { useState, ReactNode } from "react";
import Sidebar from "./SideBarAuth";

interface AdminLayoutWrapperProps {
    children: ReactNode;
    authCheck: ReactNode;
}

const AdminLayoutWrapper: React.FC<AdminLayoutWrapperProps> = ({ children, authCheck }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    return (
        <div className="flex min-h-screen bg-[#F9FAFB] dark:bg-gray-900">
            {/* Sidebar with controlled state */}
            <Sidebar isCollapsed={isCollapsed} toggleSidebar={toggleSidebar} />

            {/* Auth Check Component (rendered but hidden or logical) */}
            {authCheck}

            {/* Main Content Area with dynamic margin */}
            <main
                className={`flex-1 transition-all duration-300 ease-in-out ${isCollapsed ? "ml-[80px]" : "ml-[260px]"
                    }`}
            >
                <div className="w-full">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayoutWrapper;
