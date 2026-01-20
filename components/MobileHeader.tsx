"use client";

import React from "react";
import { PanelLeftOpen } from "lucide-react";

interface MobileHeaderProps {
    onToggle: () => void;
    title?: string;
    className?: string;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({
    onToggle,
    title = "VGen AI",
    className = ""
}) => {
    return (
        <div className={`lg:hidden flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-30 ${className}`}>
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggle}
                    className="p-1 -ml-1 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    aria-label="Toggle Sidebar"
                >
                    <PanelLeftOpen className="h-6 w-6" />
                </button>
                <span className="font-semibold text-gray-900 dark:text-white">{title}</span>
            </div>
        </div>
    );
};

export default MobileHeader;
