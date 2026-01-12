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
  LogOut,
  Shield,
  MessageCircle,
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
  isTeamsInterface?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  toggleSidebar,
  isMobileOpen = false,
  toggleMobileSidebar,
  userRoles,
  setDarkMode,
  darkMode,
  isTeamsInterface = false,
}) => {
  const pathname = usePathname();
  const [isAdminOpen, setIsAdminOpen] = useState(true);
  const [isMyAgentsOpen, setIsMyAgentsOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  // Determine if content (text) should be visible
  // Visible if expanded desktop (!isCollapsed) OR mobile drawer open (isMobileOpen)
  const isContentVisible = !isCollapsed || isMobileOpen;
  const [userRole, setUserRole] = useState("Developer");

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
    return `
        flex items-center p-3 my-1 rounded-xl transition-all duration-200 group relative
        ${isActive
        ? "bg-[#F3E8FF] text-[#7C3AED]"
        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      }
        ${isContentVisible ? "justify-start gap-3" : "justify-center"}
      `;
  };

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
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  const resolvedName = (getCookie("username") as string) || "User";
  const router = useRouter();
  useEffect(() => {
    if (!isMyAgentsOpen) setIsAdminOpen(false);
  }, [isMyAgentsOpen]);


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
        className={`fixed top-0 left-0 z-50 flex h-screen flex-col justify-between border-r border-[#F3F4F6] bg-white font-sans transition-all duration-300 ease-in-out ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 ${isCollapsed ? "lg:w-20" : "lg:w-70"} w-70`}
      >
        {/* Scrollable Content */}
        <div className="no-scrollbar flex-1 overflow-x-hidden overflow-y-auto px-3 py-4">
          {/* Header */}
          <div
            className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center lg:justify-center"} dark:border-primary-dark/30 relative mb-2 border-b border-gray-100 px-2 pb-4`}
          >
            {/* Logo Section */}
            <div className="flex items-center gap-3">
              {/* Mobile Close Button */}
              <button
                onClick={toggleMobileSidebar}
                className="text-gray-500 hover:text-gray-700 lg:hidden"
              >
                <PanelLeftOpen className="h-6 w-6 rotate-180" />
              </button>

              {isContentVisible && (
                <div
                  className={`animate-in fade-in zoom-in flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-[#F3E8FF] duration-300`}
                >

                  <img src="/assets/Vlogo.png" alt="Logo" className="h-5 w-5" />
                </div>
              )}
              {isContentVisible && (
                <span className="animate-in fade-in slide-in-from-left-2 text-sm font-bold tracking-tight whitespace-nowrap text-[#7C3AED] duration-300">
                  VGen AI
                </span>
              )}
            </div>

            <button
              onClick={handleToggle}
              className={`hidden text-[#D8B4FE] transition-colors hover:text-[#c084fc] lg:block ${!isContentVisible ? "mx-auto" : ""}`}
              title={!isContentVisible ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {!isContentVisible ? (
                <PanelLeftOpen className="h-6 w-6" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Section 1: Chat Ops */}
          {/* <div className="dark:border-primary-dark/30 space-y-1 border-b border-gray-100">
            <div
              className={getItemClass("/search")}
              title={!isContentVisible ? "Search chats" : ""}
            >
              <Search className={iconClass} />
              {isContentVisible && (
                <span className="text-sm whitespace-nowrap transition-opacity delay-100 duration-200">
                  Search chats
                </span>
              )}
            </div>
            <div
              className={getItemClass("/folders")}
              title={!isContentVisible ? "Folders" : ""}
            >
              <FolderClosed className={iconClass} />
              {isContentVisible && (
                <span className="text-sm whitespace-nowrap transition-opacity delay-100 duration-200">
                  Folders
                </span>
              )}
            </div>
          </div> */}

          {/* Section 2: Store/Agents */}
          <div className="dark:border-primary-dark/30 space-y-1">
            <div
              onClick={() => router.push("/agent-store")}
              className={getItemClass("/store")}
              title={!isContentVisible ? "Agent Store" : ""}
            >
              <Store className={iconClass} />
              {isContentVisible && (
                <span className="cursor-pointer text-sm whitespace-nowrap transition-opacity delay-100 duration-200">
                  Agent Store
                </span>
              )}
            </div>
            {!isTeamsInterface && <div
              onClick={() => {
                if (!isContentVisible) {
                  setIsMyAgentsOpen(true);
                  if (!isMobileOpen) toggleSidebar();
                } else {
                  setIsMyAgentsOpen((v) => !v);
                }
              }}
              title={!isContentVisible ? "My Agents" : ""}
              className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"
                } cursor-pointer rounded-md px-3 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100`}
            >
              <div className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"}`}>
                <LayoutGrid className={iconClass} />
                {isContentVisible && <span className="whitespace-nowrap">My Agents</span>}
              </div>

              {isContentVisible && (
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${isMyAgentsOpen ? "rotate-180" : ""
                    }`}
                />
              )}
            </div>}
            {isContentVisible && isMyAgentsOpen && (
              <div className="space-y-1 text-sm">


                {/* Admin */}
                <div className="space-y-1">
                  <div
                    onClick={() => setIsAdminOpen((v) => !v)}
                    className="flex cursor-pointer items-center justify-between rounded-md px-3 py-3 text-sm font-medium text-gray-600 hover:bg-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5" />
                      <span className="whitespace-nowrap">Admin</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isAdminOpen ? "rotate-180" : ""
                        }`}
                    />
                  </div>

                  {isAdminOpen && (
                    <div className="space-y-1">
                      {/* Agents */}
                      <Link href="/agent" className={getItemClass("/agent")}>
                        <LayoutGrid className={iconClass} />
                        <span className="whitespace-nowrap">Agents</span>
                      </Link>
                      <Link href="/skill" className={getItemClass("/skill")}>
                        <Wrench className={iconClass} />
                        <span>Tools</span>
                      </Link>

                      <Link href="/chatbots" className={getItemClass("/chatbots")}>
                        <SquarePen className={iconClass} />
                        <span>Chat Assistant</span>
                      </Link>

                      {/* <div className={getItemClass("/users")}>
            <Users className={iconClass} />
            <span>Users</span>
          </div>

          <div className={getItemClass("/data-conversion")}>
            <Database className={iconClass} />
            <span>Data Conversion</span>
          </div> */}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>


        </div>

        {/* Footer: User Profile */}
        <div className="relative p-4">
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
                  className={`
  absolute bottom-full mb-2 z-20
  ${isContentVisible ? "left-0 w-full" : "left-0 ml-2 w-64"}
  overflow-hidden rounded-xl border border-gray-100
  bg-white p-2 shadow-2xl
  dark:border-gray-700 dark:bg-gray-800
`}
                >
                  <div className="mb-2 flex items-center gap-3 border-b border-gray-100 p-2 dark:border-gray-700">
                    <div className="h-8 w-8 overflow-hidden rounded-full border border-gray-100 bg-gray-200">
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
                      onClick={() => { router.push("/") }}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] text-gray-700 transition-colors hover:bg-[#F3E8FF] hover:text-[#6D28D9] dark:text-gray-200"
                    >
                      <LayoutGrid className="h-4 w-4" />
                      <span>Home</span>
                    </button>

                    <button
                      onClick={() => { router.push("/chat") }}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] text-gray-700 transition-colors hover:bg-[#F3E8FF] hover:text-[#6D28D9] dark:text-gray-200"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Start Chat</span>
                    </button>

                    {/* <button
                      onClick={() => setShowSettingsMenu((v) => !v)}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] text-gray-700 transition-colors hover:bg-[#F3E8FF] hover:text-[#6D28D9] dark:text-gray-200"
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
                          className="mt-1 ml-8 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-[#1F1635]"
                        >
                          <button
                            onClick={() => {
                              setDarkMode(false);
                              setShowSettingsMenu(false);
                            }}
                            className={`flex w-full items-center gap-3 px-4 py-2 text-sm ${
                              !darkMode
                                ? "bg-[#F3E8FF] text-[#6D28D9]"
                                : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-[#2A1D4A]"
                            } `}
                          >
                            <Sun className="h-4 w-4" />
                            Light
                          </button>

                          <button
                            onClick={() => {
                              setDarkMode(true);
                              setShowSettingsMenu(false);
                            }}
                            className={`flex w-full items-center gap-3 px-4 py-2 text-sm ${
                              darkMode
                                ? "bg-[#F3E8FF] text-[#6D28D9]"
                                : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-[#2A1D4A]"
                            } `}
                          >
                            <Moon className="h-4 w-4" />
                            Dark
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence> */}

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
                          path: "/",
                          domain: process.env.NEXT_PUBLIC_RES_AI_URL
                            ? `.${process.env.NEXT_PUBLIC_RES_AI_URL.split("/")[2].split(":")[0]}`
                            : "",
                        });


                        deleteCookie("rocSid", {
                          path: "/",
                          domain: ".vithiit.com",
                        });
                        toast.success("Logged out!");
                        router.replace("/");
                      }}
                      className="flex w-full items-center space-x-2 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <LogOut className="h-4 w-4 text-black dark:text-white" />
                      <span className="text-[14px] text-black dark:text-white">
                        Sign out
                      </span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
          <div
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} cursor-pointer overflow-hidden rounded-xl bg-[#F3E8FF]/50 p-3 transition-colors hover:bg-[#F3E8FF]`}
          >
            <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border border-white shadow-sm">
              <img
                src="/assets/user-avatar.png"
                onError={(e) => {
                  const initials = getInitials(resolvedName);
                  (e.target as HTMLImageElement).src =
                    `https://ui-avatars.com/api/?name=${initials}&background=7C3AED&color=fff`;
                }}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            </div>
            {isContentVisible && (
              <div className="animate-in fade-in min-w-0 flex-1 duration-300">
                <p className="truncate text-sm font-semibold text-[#1e1b4b]">
                  {userName}
                </p>
                <p className="truncate text-xs text-[#6D28D9]">Developer</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
