"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCookie, getCookie } from "cookies-next";
import {
  PanelLeftOpen,
  SquarePen,
  Search,
  FolderOpen,
  Store,
  LayoutGrid,
  ChevronDown,
  MessageCircleMore,
  User,
  Settings,
  Headphones,
  LogOut,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";

interface Conversation {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  messageCount: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  isCreatingSession?: boolean;
  isDeletingSession?: boolean;
  name?: string;
  isInitialLoading?: boolean;
  isDesktopOpen?: boolean;
  onToggleDesktop?: () => void;
  userRoles?: string[];
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isCreatingSession = false,
  isDeletingSession = false,
  name,
  isInitialLoading,
  isDesktopOpen = true,
  onToggleDesktop,
  userRoles,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChats, setShowChats] = useState(true);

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

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - date?.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date?.toLocaleDateString();
  };

  const truncateText = (text: string, maxLength: number) => {
    return text?.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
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

  const resolvedName = name || (getCookie("username") as string) || "User";

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 z-50 h-full w-70 transform bg-white backdrop-blur-md transition-all duration-300 dark:bg-[#110821] ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:relative ${isDesktopOpen ? "lg:w-70 lg:translate-x-0" : "lg:w-0 lg:-translate-x-full"}`}
      >
        <div
          className={`dark:border-primary-dark/30 flex h-full flex-col border-r border-gray-200 ${!isDesktopOpen && "hidden"}`}
        >
          {/* Header */}
          <div className="dark:border-primary-dark/30 flex items-center justify-between border-b border-gray-100 p-4">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center rounded-md bg-[#F3E8FF] p-1">
                <img
                  src="/assets/Vlogo.png"
                  alt="Vlogo"
                  className="h-5 w-5 object-contain"
                />
              </div>
              <h2 className="text-sm font-semibold text-[#6D28D9] dark:text-white">
                VGen AI
              </h2>
            </div>

            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 lg:hidden dark:text-gray-400 dark:hover:text-gray-200"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </button>
            <button
              onClick={onToggleDesktop}
              className="hidden text-[#D8B4FE] hover:text-[#c084fc] lg:block"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </button>
          </div>

          <div className="dark:border-primary-dark/30 flex flex-col gap-1 border-b border-gray-100 p-3">
            {/* New Chat */}
            <button
              onClick={onNewConversation}
              disabled={isCreatingSession}
              className="flex w-full items-center gap-3 rounded-md bg-[#F5F3FF] px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#EDE9FE] dark:bg-[#1A132B] dark:text-gray-200 dark:hover:bg-[#241A3D]"
            >
              <SquarePen className="h-4 w-4 text-gray-500" />
              <span>New chat</span>
            </button>

            {/* Search */}
            <div className="group relative mt-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats"
                className="w-full rounded-md border border-transparent bg-[#F9FAFB] py-2 pr-3 pl-9 text-sm text-gray-700 transition-colors placeholder:text-gray-500 focus:ring-1 focus:ring-purple-500 dark:border dark:border-[#2C2A33] dark:bg-[#0F0F14] dark:text-gray-200 dark:placeholder:text-gray-400 dark:focus:border-purple-500"
              />
            </div>

            {/* Folders */}
            <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#241A3D]">
              <FolderOpen className="h-4 w-4 text-gray-500" />
              <span>Folders</span>
            </button>
          </div>

          <div className="dark:border-primary-dark/30 flex flex-col gap-1 border-b border-gray-100 p-3">
            <button className="dark:border-primary-dark/30 flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#241A3D]">
              <Store className="h-4 w-4 text-gray-500" />
              <span>Agent Store</span>
            </button>
            <button
              onClick={() => router.push("/agent")}
              className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#241A3D]"
            >
              <LayoutGrid className="h-4 w-4 text-gray-500" />
              <span>My Agents</span>
            </button>
          </div>

          {/* Conversations List */}
          <div className="no-scrollbar flex-1 overflow-y-auto bg-gradient-to-b from-[#F8F5FF] to-[#FFFFFF] px-2 dark:bg-[#110821] dark:bg-none">
            <div
              className="flex cursor-pointer items-center gap-2 rounded-md py-4 text-sm font-medium text-[#6D28D9] transition-colors"
              onClick={() => setShowChats(!showChats)}
            >
              <MessageCircleMore className="h-4 w-4" />
              <span>Your chats</span>
              <ChevronDown
                className={`ml-auto h-4 w-4 transition-transform ${showChats ? "" : "-rotate-90"}`}
              />
            </div>

            {showChats && (
              <div className="space-y-1">
                {conversations.length === 0 && !isInitialLoading ? (
                  <div className="py-8 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#bab9ff]/20">
                      <svg
                        className="h-6 w-6 text-[#28065F]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                    </div>
                    <p className="text-sm text-white dark:text-gray-400">
                      No conversations yet.
                      <br />
                      Start a new chat to begin!
                    </p>
                  </div>
                ) : (
                  // Show actual conversations
                  conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`group relative rounded-md transition-all duration-200 ${
                        currentConversationId === conversation.id
                          ? "bg-[#F3E8FF] text-gray-900 dark:bg-[#2a1d4a] dark:text-white"
                          : "text-gray-600 hover:bg-[#F3E8FF] dark:text-gray-300 dark:hover:bg-gray-800"
                      }`}
                      onMouseEnter={() => setHoveredId(conversation.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <button
                        onClick={() => onSelectConversation(conversation.id)}
                        className="flex w-full items-center justify-between px-3 py-2 text-left"
                      >
                        <span className="truncate text-sm font-normal">
                          {truncateText(conversation.title, 30)}
                        </span>
                      </button>

                      {/* Delete Button */}
                      {hoveredId === conversation.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(conversation.id);
                          }}
                          disabled={isDeletingSession}
                          className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-500"
                          title="Delete conversation"
                        >
                          <svg
                            className="h-3 w-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))
                )}

                {/* Loading indicator for background session loading */}
                {isInitialLoading && conversations.length > 0 && (
                  <>
                    <div className="animate-pulse">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="h-16 rounded-xl bg-white/50 dark:bg-gray-800/50"
                        >
                          <div className="h-full w-full p-3">
                            <div className="dark:bg-primary-dark/30 mb-2 h-4 w-1/2 rounded bg-[#bab9ff]/30" />
                            <div className="dark:bg-primary-dark/20 h-3 w-3/4 rounded bg-[#bab9ff]/20" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-center">
                      <div className="text-primary-dark/50 flex items-center justify-center space-x-2 text-xs dark:text-gray-500">
                        <div className="border-primary-medium h-2 w-2 animate-spin rounded-full border border-t-transparent"></div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="relative p-2">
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
                    className="absolute bottom-full left-0 z-20 mb-2 w-full overflow-hidden rounded-xl border border-gray-100 bg-white p-2 shadow-2xl dark:border-gray-700 dark:bg-gray-800"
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
                        onClick={handleDashboardClick}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] text-gray-700 transition-colors hover:bg-[#F3E8FF] hover:text-[#6D28D9] dark:text-gray-200"
                      >
                        <LayoutGrid className="h-4 w-4" />
                        <span>Dashboard</span>
                      </button>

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
                            domain:
                              process.env.NEXT_PUBLIC_RES_AI_URL?.split(
                                "/",
                              )[2].split(":")[0] || "",
                          });
                          toast.success("Logged out!");
                          router.replace("/");
                        }}
                        className="flex w-full items-center space-x-2 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <LogOut className="h-4 w-4" />
                        <span className="text-[14px]">Sign out</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <div
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex cursor-pointer items-center gap-3 rounded-[12px] bg-[#F2ECFF] p-3 transition-colors hover:bg-[#EDE9FE] dark:bg-[#1F1635] dark:hover:bg-[#2A1D4A]"
            >
              <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-gray-200 dark:border-[#2A1D4A] dark:bg-gray-700">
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
                <span className="text-xs text-[#6D28D9] dark:text-gray-400">
                  {resolvedName}
                </span>

                <span className="text-xs text-[#6D28D9] dark:text-gray-300">
                  Developer
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
