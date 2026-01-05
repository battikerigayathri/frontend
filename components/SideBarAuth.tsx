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
  PanelLeftOpen,
  Cog,
  Headset,
  LogOut,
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
  const [popup, setpopup] = useState(false);
 
  useEffect(() => {
    // Attempt to get user info from cookies on mount
    const name = getCookie("username");
    if (typeof name === "string") {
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
    return `group flex items-center ${isCollapsed ? "justify-center" : "gap-3"} px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
      isActive
        ? "bg-[#F3E8FF] text-[#7C3AED]"
        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    }`;
  };
 
  // Icon sizing
  const iconClass = "w-5 h-5 flex-shrink-0";
  const getInitials = (fullName: string) => {
    if (!fullName) return "U";
    return fullName
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");
  };
  const resolvedName = (getCookie("username") as string) || "User";
 
 
  return (
    <div
      className={`fixed top-0 left-0 z-50 flex h-screen flex-col justify-between border-r border-[#F3F4F6] bg-white font-sans transition-all duration-300 ease-in-out ${
        isCollapsed ? "w-[80px]" : "w-[260px]"
      }`}
    >
      {/* Scrollable Content */}
      <div className="no-scrollbar flex-1 space-y-6 overflow-x-hidden overflow-y-auto px-3 py-4">
        {/* Header */}
        <div
          className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between"} mb-6 px-2`}
        >
          {!isCollapsed && (
            <>
            <div className="flex items-center gap-2 transition-opacity duration-200">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
                <img
                  src="/assets/Vlogo.png"
                  alt="Logo"
                  className="h-5 w-5 brightness-200"
                />
              </div>
              <span className="text-lg font-bold tracking-tight whitespace-nowrap text-[#7C3AED]">
                VGen AI
              </span>
            </div>
 
          <button
            onClick={handleToggle}
            className={`text-gray-400 transition-colors hover:text-gray-600 ${isCollapsed ? "mx-auto" : ""}`}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-6 w-6" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>
          </>
          )}
        </div>
 
        {/* Section 1: Chat Ops */}
        <div className="space-y-1">
          <div
            className={getItemClass("/search")}
            title={isCollapsed ? "Search chats" : ""}
          >
            <Search className={iconClass} />
            {!isCollapsed && (
              <span className="whitespace-nowrap transition-opacity delay-100 duration-200">
                Search chats
              </span>
            )}
          </div>
          <div
            className={getItemClass("/folders")}
            title={isCollapsed ? "Folders" : ""}
          >
            <FolderClosed className={iconClass} />
            {!isCollapsed && (
              <span className="whitespace-nowrap transition-opacity delay-100 duration-200">
                Folders
              </span>
            )}
          </div>
        </div>
 
        {/* Section 2: Store/Agents */}
        <div className="space-y-1">
          <div
            className={getItemClass("/store")}
            title={isCollapsed ? "Agent Store" : ""}
          >
            <Store className={iconClass} />
            {!isCollapsed && (
              <span className="whitespace-nowrap transition-opacity delay-100 duration-200">
                Agent Store
              </span>
            )}
          </div>
          <Link
            href="/agent"
            className={getItemClass("/agent")}
            title={isCollapsed ? "My Agents" : ""}
          >
            <LayoutGrid className={iconClass} />
            {!isCollapsed && (
              <span className="whitespace-nowrap transition-opacity delay-100 duration-200">
                My Agents
              </span>
            )}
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
            className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between"} cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100`}
          >
            <div
              className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}
            >
              <Search
                className={`h-5 w-5 flex-shrink-0 ${isCollapsed ? "" : "rotate-90"}`}
              />
              {!isCollapsed && (
                <span className="whitespace-nowrap transition-opacity delay-100 duration-200">
                  Admin
                </span>
              )}
            </div>
            {!isCollapsed && (
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${isAdminOpen ? "rotate-180" : ""}`}
              />
            )}
          </div>
 
          {/* Admin Submenu - Only show if sidebar is OPEN */}
          {!isCollapsed && isAdminOpen && (
            <div className="space-y-1 pl-0">
              <Link href="/skill" className={getItemClass("/skill")}>
                <Wrench className={iconClass} />
                <span className="whitespace-nowrap">Tools</span>
              </Link>
              <Link
                href="/chatbots"
                className={getItemClass("/chatbots")}
                title={isCollapsed ? "Chat Assistant" : ""}
              >
                <SquarePen className={iconClass} />
                {!isCollapsed && (
                  <span className="whitespace-nowrap transition-opacity delay-100 duration-200">
                    Chat Assistant
                  </span>
                )}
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
      <div className="relative border-t border-gray-100 p-4">
        <div
          className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} cursor-pointer overflow-hidden rounded-xl bg-[#F3E8FF]/50 p-3 transition-colors hover:bg-[#F3E8FF]`}
          onClick={() => setpopup((prev) => !prev)}
        >
          <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border border-white shadow-sm">
            <img
              src="/assets/user-avatar.png"
              onError={(e) => {
    const initials = getInitials(resolvedName);
    (e.target as HTMLImageElement).src =
      `https://ui-avatars.com/api/?name=${initials}&background=7C3AED&color=fff`;
  }}
              alt="User"
              className="h-full w-full object-cover"
            />
          </div>
          {!isCollapsed && (
            <div className="flex min-w-0 flex-col transition-opacity delay-100 duration-200">
              <span className="truncate text-sm font-bold text-gray-800">
                {userName}
              </span>
              <span className="truncate text-xs text-gray-500">{userRole}</span>
            </div>
          )}
          {popup && (
            <div
              className={`absolute bottom-full z-50 mb-2 rounded-xl border border-gray-200 bg-white p-3 shadow-lg ${
                isCollapsed ? "left-4 w-[260px]" : "right-4 left-4"
              } `}
            >
              {" "}
              <div className="flex gap-3 border-b border-[#E5E5E5] pb-3">
                <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border border-white shadow-sm">
                  <img
                    src="/assets/user-avatar.png"
                    onError={(e) => {
                const initials = getInitials(resolvedName);
                (e.target as HTMLImageElement).src =
                  `https://ui-avatars.com/api/?name=${initials}&background=7C3AED&color=fff`;
              }}
                    alt="User"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-col transition-opacity delay-100 duration-200">
                  <span className="truncate text-sm font-bold text-[#564B6C]">
                    {userName}
                  </span>
                  <span className="truncate text-xs text-[#201140]">
                    {userRole}
                  </span>
                </div>
              </div>
              <div className="border-b border-[#E5E5E5] py-2 text-[#564B6C]">
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100">
                  <Cog />
                  <span>Personalization</span>
                </button>
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100">
                  <LayoutGrid />
                  <span>Custom Agents</span>
                </button>
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100">
                  <Settings />
                  <span>Settings</span>
                </button>
              </div>
              <div className="pt-2 text-[#564B6C]">
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100">
                  <Headset />
                  <span>Customer support</span>
                </button>
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100">
                  <LogOut />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
 
export default Sidebar;
 
 