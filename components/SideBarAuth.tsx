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
  isMobileOpen?: boolean;
  toggleMobileSidebar?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar, isMobileOpen = false, toggleMobileSidebar }) => {
  const pathname = usePathname();
  const [isAdminOpen, setIsAdminOpen] = useState(true);
  const [userName, setUserName] = useState("Srinu Ananathoju");

  // Determine if content (text) should be visible
  // Visible if expanded desktop (!isCollapsed) OR mobile drawer open (isMobileOpen)
  const isContentVisible = !isCollapsed || isMobileOpen;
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
    return `
        flex items-center p-3 my-1 rounded-xl transition-all duration-200 group relative
        ${isActive
        ? "bg-[#F3E8FF] text-[#7C3AED]"
        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      }
        ${isContentVisible ? "justify-start gap-3" : "justify-center"}
      `;
  }

  // Icon sizing
  const iconClass = "w-5 h-5 flex-shrink-0";

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={toggleMobileSidebar}
        />
      )}

      <div
        className={`fixed top-0 left-0 h-screen bg-white border-r border-[#F3F4F6] flex flex-col justify-between z-50 font-sans transition-all duration-300 ease-in-out 
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
        ${isCollapsed ? 'lg:w-[80px]' : 'lg:w-[260px]'} w-[260px]
          `}
      >

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 overflow-x-hidden no-scrollbar">

          {/* Header */}
          <div className={`flex items-center ${isContentVisible ? 'justify-between' : 'justify-center lg:justify-center'} px-2 mb-6 relative`}>
            {/* Logo Section */}
            <div className="flex items-center gap-3">
              {/* Mobile Close Button */}
              <button
                onClick={toggleMobileSidebar}
                className="lg:hidden text-gray-500 hover:text-gray-700"
              >
                <PanelLeftOpen className="h-6 w-6 rotate-180" />
              </button>

              {isContentVisible && (
                <div className={`w-8 h-8 bg-[#F3E8FF] rounded-lg flex items-center justify-center flex-shrink-0 animate-in fade-in zoom-in duration-300`}>
                  <img src="/assets/Vlogo.png" alt="Logo" className="w-5 h-5 brightness-200" />
                </div>
              )}
              {isContentVisible && (
                <span className="font-bold text-[#7C3AED] text-lg tracking-tight whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-300">VGen AI</span>
              )}
            </div>

            <button
              onClick={handleToggle}
              className={`hidden lg:block text-gray-400 hover:text-gray-600 transition-colors ${!isContentVisible ? 'mx-auto' : ''}`}
              title={!isContentVisible ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {!isContentVisible ? <PanelLeftOpen className="w-6 h-6" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>
          </div>

          {/* Section 1: Chat Ops */}
          <div className="space-y-1">

            <div className={getItemClass("/search")} title={!isContentVisible ? "Search chats" : ""}>
              <Search className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Search chats</span>}
            </div>
            <div className={getItemClass("/folders")} title={!isContentVisible ? "Folders" : ""}>
              <FolderClosed className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Folders</span>}
            </div>
          </div>

          {/* Section 2: Store/Agents */}
          <div className="space-y-1">
            <div className={getItemClass("/store")} title={!isContentVisible ? "Agent Store" : ""}>
              <Store className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Agent Store</span>}
            </div>
            <Link href="/agent" className={getItemClass("/agent")} title={!isContentVisible ? "My Agents" : ""}>
              <LayoutGrid className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">My Agents</span>}
            </Link>
          </div>

          {/* Section 3: Admin */}
          <div className="space-y-1">
            {/* Admin Header */}
            <div
              onClick={() => {
                if (!isContentVisible) {
                  setIsAdminOpen(true);
                  if (!isMobileOpen) toggleSidebar();
                } else {
                  setIsAdminOpen(!isAdminOpen);
                }
              }}
              title={!isContentVisible ? "Admin" : ""}
              className={`flex items-center ${isContentVisible ? 'justify-between' : 'justify-center'} px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors`}
            >
              <div className={`flex items-center ${isContentVisible ? 'gap-3' : 'justify-center'}`}>
                <Search className={`w-5 h-5 flex-shrink-0 ${!isContentVisible ? '' : 'rotate-90'}`} />
                {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Admin</span>}
              </div>
              {isContentVisible && (
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isAdminOpen ? "rotate-180" : ""}`} />
              )}
            </div>

            {/* Admin Submenu - Only show if sidebar is OPEN */}
            {isContentVisible && isAdminOpen && (
              <div className="pl-0 space-y-1">
                <Link href="/skill" className={getItemClass("/skill")}>
                  <Wrench className={iconClass} />
                  <span className="whitespace-nowrap">Tools</span>
                </Link>
                <Link href="/chatbots" className={getItemClass("/chatbots")} title={!isContentVisible ? "Chat Assistant" : ""}>
                  <SquarePen className={iconClass} />
                  {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100">Chat Assistant</span>}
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
        <div className="p-4 border-t border-gray-100 relative">
          <div
            className={`flex items-center ${isContentVisible ? 'gap-3' : 'justify-center'} p-3 rounded-xl bg-[#F3E8FF]/50 hover:bg-[#F3E8FF] cursor-pointer transition-colors overflow-hidden`}
          >
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white shadow-sm flex-shrink-0">
              <img
                src="https://ui-avatars.com/api/?name=Srinu+Ananathoju&background=7C3AED&color=fff"
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            {isContentVisible && (
              <div className="flex-1 min-w-0 animate-in fade-in duration-300">
                <p className="text-sm font-semibold text-[#1e1b4b] truncate">
                  {userName}
                </p>
                <p className="text-xs text-[#6D28D9] truncate">
                  Super Admin
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
};

export default Sidebar;
