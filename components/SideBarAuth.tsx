"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  SquarePen,
  FolderClosed,
  Store,
  LayoutGrid,
  Settings,
  Wrench,
  Users,
  Database,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCookie } from "cookies-next";

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar }) => {
  const pathname = usePathname();
  const [isAdminOpen, setIsAdminOpen] = useState(true);
  const [userName, setUserName] = useState("Srinu Ananathoju");
  const [userRole, setUserRole] = useState("Developer");

  useEffect(() => {
    // Attempt to get user info from cookies on mount
    const name = getCookie("username");
    if (typeof name === 'string') {
      setUserName(name);
    }
  }, []);

  const handleToggle = () => {
    if (!isCollapsed) {
      setIsAdminOpen(false);
    }
    toggleSidebar();
  };

  // Helper for active styling
  const getItemClass = (path: string) => {
    const isActive = pathname === path;
    return `group flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${isActive
      ? "bg-[#F3E8FF] text-[#7C3AED]"
      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      }`;
  }

  // Icon sizing
  const iconClass = "w-5 h-5 flex-shrink-0";

   const getInitials = (fullName: string) => {
    if (!fullName) return "U";
    return fullName
      .trim()
      .split(" ")
      .slice(0, 2)
      .map(word => word[0].toUpperCase())
      .join("");
  };
  
  const resolvedName =
    name || (getCookie("username") as string) || "User";

  return (
    <div
      className={`fixed top-0 left-0 h-screen bg-white border-r border-[#F3F4F6] flex flex-col justify-between z-50 font-sans transition-all duration-300 ease-in-out ${isCollapsed ? 'w-[80px]' : 'w-[260px]'
        }`}
    >

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 overflow-x-hidden no-scrollbar">

        {/* Header */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-2 mb-6`}>
          {!isCollapsed && (
            <div className="flex items-center gap-2 transition-opacity duration-200">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white flex-shrink-0">
                <img src="/assets/Vlogo.png" alt="Logo" className="w-5 h-5 brightness-200" />
              </div>
              <span className="font-bold text-[#7C3AED] text-lg tracking-tight whitespace-nowrap">VGen AI</span>
            </div>
          )}

          <button
            onClick={handleToggle}
            className={`text-gray-400 hover:text-gray-600 transition-colors ${isCollapsed ? 'mx-auto' : ''}`}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <PanelLeftOpen className="w-6 h-6" /> : <PanelLeftClose className="w-5 h-5" />}
          </button>
        </div>

        {/* Section 1: Chat Ops */}
        <div className="space-y-1">

          <div className={getItemClass("/search")} title={isCollapsed ? "Search chats" : ""}>
            <Search className={iconClass} />
            {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Search chats</span>}
          </div>
          <div className={getItemClass("/folders")} title={isCollapsed ? "Folders" : ""}>
            <FolderClosed className={iconClass} />
            {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Folders</span>}
          </div>
        </div>

        {/* Section 2: Store/Agents */}
        <div className="space-y-1">
          <div className={getItemClass("/store")} title={isCollapsed ? "Agent Store" : ""}>
            <Store className={iconClass} />
            {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Agent Store</span>}
          </div>
          <Link href="/agent" className={getItemClass("/agent")} title={isCollapsed ? "My Agents" : ""}>
            <LayoutGrid className={iconClass} />
            {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">My Agents</span>}
          </Link>
        </div>

        {/* Section 3: Admin */}
        <div className="space-y-1">
          {/* Admin Header */}
          <div
            onClick={() => {
              if (isCollapsed) {
                setIsAdminOpen(true);
                toggleSidebar(); // User wants to open admin, implies expanding sidebar if collapsed
              } else {
                setIsAdminOpen(!isAdminOpen);
              }
            }}
            title={isCollapsed ? "Admin" : ""}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors`}
          >
            <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
              <Search className={`w-5 h-5 flex-shrink-0 ${isCollapsed ? '' : 'rotate-90'}`} />
              {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Admin</span>}
            </div>
            {!isCollapsed && (
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isAdminOpen ? "rotate-180" : ""}`} />
            )}
          </div>

          {/* Admin Submenu - Only show if sidebar is OPEN */}
          {!isCollapsed && isAdminOpen && (
            <div className="pl-0 space-y-1">
              <Link href="/skill" className={getItemClass("/skill")}>
                <Wrench className={iconClass} />
                <span className="whitespace-nowrap">Tools</span>
              </Link>
              <Link href="/chatbots" className={getItemClass("/chatbots")} title={isCollapsed ? "Chat Assistant" : ""}>
                <SquarePen className={iconClass} />
                {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Chat Assistant</span>}
              </Link>
              <div className={getItemClass("/users")}>
                <Users className={iconClass} />
                <span className="whitespace-nowrap">Users</span>
              </div>
              <div className={getItemClass("/data-conversion")}>
                <Database className={iconClass} />
                <span className="whitespace-nowrap">Data Conversion</span>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Footer: User Profile */}
      <div className="p-4 border-t border-gray-100">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} p-3 rounded-xl bg-[#F3E8FF]/50 hover:bg-[#F3E8FF] cursor-pointer transition-colors overflow-hidden`}>
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white shadow-sm flex-shrink-0">
            <img
              src="/assets/user-avatar.png"
              onError={(e) => {
    const initials = getInitials(resolvedName);
    (e.target as HTMLImageElement).src =
      `https://ui-avatars.com/api/?name=${initials}&background=7C3AED&color=fff`;
  }}
              alt="User"
              className="w-full h-full object-cover"
            />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 transition-opacity duration-200 delay-100">
              <span className="text-sm font-bold text-gray-800 truncate">{userName}</span>
              <span className="text-xs text-gray-500 truncate">{userRole}</span>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Sidebar;
