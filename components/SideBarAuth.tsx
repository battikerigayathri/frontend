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
  Sun,
  Moon,
  LogOut
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { deleteCookie, getCookie } from "cookies-next";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
 
interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  isMobileOpen?: boolean;
  toggleMobileSidebar?: () => void;
  userRoles?: string[];
  setDarkMode: (v: boolean) => void;
  darkMode: boolean;
}
 
const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar, isMobileOpen = false, toggleMobileSidebar, userRoles, setDarkMode, darkMode }) => {
  const pathname = usePathname();
  const [isAdminOpen, setIsAdminOpen] = useState(true);
  const [userName, setUserName] = useState("Srinu Ananathoju");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
 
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

  const handleDashboardClick = () => {
    if (
      userRoles?.includes("VGEN_AI_SUPER_ADMIN") ||
      userRoles?.includes("VGEN_AI_ADMIN")
    ) {
      router.push(`${process.env.NEXT_PUBLIC_RES_AI_URL}/agent`);
    } else {
      toast.error("You do not have access to Dashboard");
    }
  };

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
      const router = useRouter();
 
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
        ${isCollapsed ? 'lg:w-20' : 'lg:w-70'} w-70
          `}
      >
 
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-4 px-3 overflow-x-hidden no-scrollbar">
 
          {/* Header */}
          <div className={`flex items-center ${isContentVisible ? 'justify-between' : 'justify-center lg:justify-center'} px-2 mb-2 pb-4 relative border-b border-gray-100 dark:border-primary-dark/30`}>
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
                <div className={`w-8 h-8 bg-[#F3E8FF] rounded-md flex items-center justify-center flex-shrink-0 animate-in fade-in zoom-in duration-300`}>
                  <img src="/assets/Vlogo.png" alt="Logo" className="w-5 h-5" />
                </div>
              )}
              {isContentVisible && (
                <span className="font-bold text-[#7C3AED] text-sm tracking-tight whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-300">VGen AI</span>
              )}
            </div>
 
            <button
              onClick={handleToggle}
              className={`hidden lg:block text-[#D8B4FE] hover:text-[#c084fc] transition-colors ${!isContentVisible ? 'mx-auto' : ''}`}
              title={!isContentVisible ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {!isContentVisible ? <PanelLeftOpen className="w-6 h-6" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>
          </div>
 
          {/* Section 1: Chat Ops */}
          <div className="space-y-1 border-b border-gray-100 dark:border-primary-dark/30">
 
            <div className={getItemClass("/search")} title={!isContentVisible ? "Search chats" : ""}>
              <Search className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100 text-sm">Search chats</span>}
            </div>
            <div className={getItemClass("/folders")} title={!isContentVisible ? "Folders" : ""}>
              <FolderClosed className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100 text-sm">Folders</span>}
            </div>
          </div>
 
          {/* Section 2: Store/Agents */}
          <div className="space-y-1 border-b border-gray-100 dark:border-primary-dark/30">
            <div className={getItemClass("/store")} title={!isContentVisible ? "Agent Store" : ""}>
              <Store className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100 text-sm">Agent Store</span>}
            </div>
            <Link href="/agent" className={getItemClass("/agent")} title={!isContentVisible ? "My Agents" : ""}>
              <LayoutGrid className={iconClass} />
              {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100 text-sm">My Agents</span>}
            </Link>
          </div>
 
          {/* Section 3: Admin */}
          <div className="space-y-1 py-2">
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
                {isContentVisible && <span className="whitespace-nowrap transition-opacity duration-200 delay-100 ">Admin</span>}
              </div>
              {isContentVisible && (
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isAdminOpen ? "rotate-180" : ""}`} />
              )}
            </div>
 
            {/* Admin Submenu - Only show if sidebar is OPEN */}
            {isContentVisible && isAdminOpen && (
              <div className="pl-0 space-y-1 text-sm">
                <Link href="/skill" className={getItemClass("/skill")}>
                  <Wrench className={iconClass} />
                  <span className="whitespace-nowrap ">Tools</span>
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
          <AnimatePresence>
              {showProfileMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowProfileMenu(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 p-2 z-20 overflow-hidden"
                  >
                    <div className="flex items-center gap-3 p-2 mb-2 border-b border-gray-100 dark:border-gray-700">
                      <div className="h-8 w-8 rounded-full border border-gray-100 overflow-hidden bg-gray-200">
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
                      <div className="flex flex-col">
                        <span className="text-sm text-[#6D28D9] dark:text-gray-400">
                          {resolvedName}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Developer
                        </span>
                      </div>
                    </div>
 
                    <div className="">
                      <button
                        onClick={handleDashboardClick}
                        className="
    flex items-center gap-3
    w-full px-3 py-2
    text-[14px] text-gray-700 dark:text-gray-200
    rounded-md
    hover:bg-[#F3E8FF]
    hover:text-[#6D28D9]
    transition-colors
    text-left
  "
                      >
                        <LayoutGrid className="h-4 w-4" />
                        <span>Dashboard</span>
                      </button>

                      <button
  onClick={() => setShowSettingsMenu((v) => !v)}
  className="
    flex items-center gap-3
    w-full px-3 py-2
    text-[14px] text-gray-700 dark:text-gray-200
    rounded-md
    hover:bg-[#F3E8FF]
    hover:text-[#6D28D9]
    transition-colors
    text-left
  "
>
  <Settings className="h-4 w-4" />
  <span>Settings</span>
</button>
<AnimatePresence>
  {showSettingsMenu && (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.96 }}
      transition={{ duration: 0.15 }}
      className="
        ml-8 mt-1
        rounded-lg
        border border-gray-200 dark:border-gray-700
        bg-white dark:bg-[#1F1635]
        shadow-lg
        overflow-hidden
      "
    >
      {/* Light */}
      <button
        onClick={() => {
          setDarkMode(false);
          setShowSettingsMenu(false);
        }}
        className={`
          flex items-center gap-3
          w-full px-4 py-2 text-sm
          ${!darkMode
            ? "bg-[#F3E8FF] text-[#6D28D9]"
            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2A1D4A]"
          }
        `}
      >
        <Sun className="h-4 w-4" />
        Light
      </button>
 
      {/* Dark */}
      <button
        onClick={() => {
          setDarkMode(true);
          setShowSettingsMenu(false);
        }}
        className={`
          flex items-center gap-3
          w-full px-4 py-2 text-sm
          ${darkMode
            ? "bg-[#F3E8FF] text-[#6D28D9]"
            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2A1D4A]"
          }
        `}
      >
        <Moon  className="h-4 w-4" />
        Dark
      </button>
    </motion.div>
  )}
</AnimatePresence>
 
 
                      {/* <button className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F3E8FF] hover:text-[#6D28D9] transition-colors text-left">
                        <LayoutGrid className="h-4 w-4" />
                        <span>Custom Agents</span>
                      </button>
                      <button className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F3E8FF] hover:text-[#6D28D9] transition-colors text-left">
                        <Settings className="h-4 w-4" />
                        <span>Settings</span>
                      </button> */}
 
                      <div className="" />
 
                      {/* <button className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F3E8FF] hover:text-[#6D28D9] transition-colors text-left">
                        <Headphones className="h-4 w-4" />
                        <span>Customer Support</span>
                      </button> */}
                      <button
                        onClick={() => {
                          deleteCookie("res-ai-session", {
                            domain: process.env.NEXT_PUBLIC_RES_AI_URL?.split("/")[2].split(":")[0] || "",
                          });
                          toast.success("Logged out!");
                          router.replace('/');
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <LogOut className="h-4 w-4 text-black dark:text-white" />
                        <span className="text-[14px] text-black dark:text-white">Sign out</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          <div
          onClick={() => setShowProfileMenu(!showProfileMenu)}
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
 
 