"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCookie, getCookie } from "cookies-next";
import {
  PanelLeftOpen,
  PanelLeftClose,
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
  Moon,
  Sun,
  FolderClosed,
  Wrench,
  Users,
  Database,
  Shield,
  MessageCircle,

  Bot,
  Boxes
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";

export interface Conversation {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  messageCount: number;
  isPrivate?: boolean;
}

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  conversations?: Conversation[];
  currentConversationId?: string;
  onSelectConversation?: (id: string) => void;
  onNewConversation?: () => void;
  onDeleteConversation?: (id: string) => void;
  isCreatingSession?: boolean;
  isDeletingSession?: boolean;
  name?: string;
  isInitialLoading?: boolean;
  isDesktopOpen?: boolean;
  onToggleDesktop?: () => void;
  userRoles?: string[];
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  authLoading?: boolean;
  isTeamsInterface?: boolean;
  isCollapsed?: boolean;
  toggleSidebar?: () => void;
  isMobileOpen?: boolean;
  toggleMobileSidebar?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  conversations = [],
  currentConversationId,
  onSelectConversation = () => { },
  onNewConversation = () => { },
  onDeleteConversation = () => { },
  isCreatingSession = false,
  isDeletingSession = false,
  name,
  isInitialLoading,
  isDesktopOpen: propIsDesktopOpen = true,
  onToggleDesktop: propOnToggleDesktop,
  userRoles,
  darkMode,
  setDarkMode,
  authLoading,
  isTeamsInterface = false,
  isCollapsed,
  toggleSidebar,
  isMobileOpen,
  toggleMobileSidebar,
}) => {

  const isOpen = isMobileOpen !== undefined ? isMobileOpen : propIsOpen;
  const onClose = toggleMobileSidebar || propOnClose;
  const isDesktopOpen = isCollapsed !== undefined ? !isCollapsed : propIsDesktopOpen;
  const onToggleDesktop = toggleSidebar || propOnToggleDesktop;

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChats, setShowChats] = useState(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

  const getItemClass = (path: string) => {
    const isActive = pathname === path;
    return `
          flex items-center p-2 rounded-md transition-all duration-200 group relative cursor-pointer text-sm
          ${isActive
        ? "bg-[#F3E8FF] text-[#7C3AED]"
        : "text-gray-700 dark:text-gray-200 hover:bg-[#F5F3FF] dark:hover:bg-[#241A3D]"
      }
          ${isContentVisible ? "justify-start gap-3 px-3 py-2" : "justify-center px-2 py-2"}
        `;
  };

  const handleLinkClick = () => {
    if (isOpen && onClose) {
      onClose();
    }
  };

  const handleDashboardClick = () => {
    if (authLoading) return;
    if (
      userRoles?.includes("VGEN_AI_SUPER_ADMIN") ||
      userRoles?.includes("VGEN_AI_ADMIN")
    ) {
      router.push(`${process.env.NEXT_PUBLIC_RES_AI_URL}/agent`);
      handleLinkClick();
    } else {
      toast.error("You do not have access to Dashboard");
    }
  };

  const canViewMyAgents =
    userRoles?.includes("VGEN_AI_ADMIN") ||
    userRoles?.includes("VGEN_AI_SUPER_ADMIN");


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
      .map(word => word[0].toUpperCase())
      .join("");
  };

  const resolvedName =
    name || (getCookie("username") as string) || "User";

  // Content is visible if desktop is expanded OR if mobile drawer is open
  const isContentVisible = isDesktopOpen || isOpen;

  const filteredConversations = conversations?.filter((conversation) =>
    conversation.title.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  React.useEffect(() => {
    // if (!isMyAgentsOpen) setIsAdminOpen(false); // No longer needed
  }, []);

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
        className={`fixed top-0 left-0 z-50 h-screen w-[260px] transform bg-white dark:bg-[#110821] backdrop-blur-md transition-all duration-300  
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:relative
          ${isDesktopOpen ? "lg:translate-x-0 lg:w-[260px]" : "lg:translate-x-0 lg:w-20"}`}
      >
        <div className={`flex h-full flex-col border-r border-gray-200 dark:border-primary-dark/30`}>
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-primary-dark/30">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center p-1 rounded-md bg-[#F3E8FF]">
                <img
                  src="/assets/Vlogo.png"
                  alt="Vlogo"
                  className="w-5 h-5 object-contain"
                />
              </div>
              {isContentVisible && (
                <h2 className="text-sm font-semibold text-[#6D28D9] dark:te xt-white">
                  VGen AI
                </h2>
              )}
            </div>

            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-200 lg:hidden"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </button>
            <button
              onClick={onToggleDesktop}
              className={`hidden lg:block text-[#D8B4FE] hover:text-[#c084fc] ${!isDesktopOpen && "mx-auto"}`}
            >
              {isDesktopOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
            </button>
          </div>

          <div className="flex flex-col gap-1 p-3 border-b border-gray-100 dark:border-primary-dark/30">
            {/* New Chat */}
            <button
              onClick={() => {
                onNewConversation();
                handleLinkClick();
              }}
              disabled={isCreatingSession}
              className={`
                flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full
                px-3 py-2 text-sm rounded-md text-left
                text-gray-700 dark:text-gray-200
                bg-[#F5F3FF] hover:bg-[#EDE9FE]
                dark:bg-[#1A132B] dark:hover:bg-[#241A3D]
                transition-colors
              `}
            >
              <SquarePen className="h-4 w-4 text-gray-500" />
              {isContentVisible && <span>New chat</span>}
            </button>

            {/* Search */}
            <div className={`relative group mt-1 ${!isContentVisible && "flex justify-center"}`}>
              {isContentVisible ? (
                <>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chats"
                    className="
                      w-full pl-9 pr-3 py-2 text-sm rounded-md
                      transition-colors
                      bg-[#F9FAFB]
                      text-gray-700 placeholder:text-gray-500
                      border border-transparent
                      focus:ring-1 focus:ring-purple-500
                      dark:bg-[#0F0F14]
                      dark:text-gray-200 dark:placeholder:text-gray-400
                      dark:border dark:border-[#2C2A33] dark:focus:border-purple-500
                    "
                  />
                </>
              ) : (
                <div className="w-full flex justify-center py-2 bg-[#F9FAFB] dark:bg-[#0F0F14] rounded-md cursor-pointer hover:bg-[#EDE9FE] dark:hover:bg-[#241A3D] transition-colors">
                  <Search className="h-4 w-4 text-gray-500" />
                </div>
              )}
            </div>

            {/* Folders */}
            <button className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D]`}>
              <FolderOpen className="h-4 w-4 text-gray-500" />
              {isContentVisible && <span>Folders</span>}
            </button>
          </div>

          <div className="flex flex-col gap-1 p-3 border-b border-gray-100 dark:border-primary-dark/30">

            {/* <div className="lg:hidden space-y-1">
              <div
                onClick={() => {
                  if (!isStoreOpen) setIsAdminOpen(false);
                  setIsStoreOpen(!isStoreOpen);
                }}
                className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D]`}
              >
                <div className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"}`}>
                  <Store className="h-4 w-4 text-gray-500" />
                  {isContentVisible && <span>Store</span>}
                </div>
                {isContentVisible && (
                  <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isStoreOpen ? "rotate-180" : ""}`} />
                )}
              </div>

              <AnimatePresence>
                {isContentVisible && isStoreOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden pl-2"
                  >
                    <div className="space-y-1 mt-1 border-l-2 border-gray-100 dark:border-gray-700 ml-2 pl-2">
                      <button onClick={() => {
                        router.push("/agent-store");
                        handleLinkClick();
                      }} className={`flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-600 dark:text-gray-300 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#241A3D] cursor-pointer`}>
                        <span>Agent Store</span>
                      </button>

                      <button onClick={() => {
                        router.push("/chatassistant-store");
                        handleLinkClick();
                      }} className={`flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-600 dark:text-gray-300 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#241A3D] cursor-pointer`}>
                        <span>Chat Assistant Store</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div> */}
            <div className="relative hidden lg:block">
              <button
                onClick={() => {
                  if (!isStoreOpen) setIsAdminOpen(false);
                  setIsStoreOpen(!isStoreOpen);
                }}
                className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D] dark:border-primary-dark/30`}
              >
                <Store className="h-4 w-4 text-gray-500" />
                {isContentVisible && <span>Store</span>}
                {isContentVisible && (
                  <ChevronDown className={`ml-auto h-4 w-4 text-gray-400 transition-transform ${isStoreOpen ? "-rotate-90" : ""}`} />
                )}
              </button>

              <AnimatePresence>
                {isStoreOpen && (
                  <motion.div
                    initial={{ opacity: 0, x: -10, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.95 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute left-full top-0 ml-2 w-56 bg-white dark:bg-[#1F1635] shadow-2xl rounded-xl border border-gray-200 dark:border-gray-700 z-[60] overflow-hidden p-1"
                  >
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => {
                          router.push("/agent-store");
                          handleLinkClick();
                          setIsStoreOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#2A1D4A] transition-colors text-left"
                      >
                        <Store className="h-4 w-4 text-[#7C3AED]" />
                        <div className="flex flex-col">
                          <span className="font-medium">Agent Store</span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">Explore AI Agents</span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          router.push("/chatassistant-store");
                          handleLinkClick();
                          setIsStoreOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#2A1D4A] transition-colors text-left"
                      >
                        <MessageCircleMore className="h-4 w-4 text-[#7C3AED]" />
                        <div className="flex flex-col">
                          <span className="font-medium">Chat Assistant Store</span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">Interaction-focused Agents</span>
                        </div>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button onClick={() => {
              router.push("/agent-store");
              handleLinkClick();
            }} className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D] dark:border-primary-dark/30`}>
              <Store className="h-4 w-4 text-gray-500" />
              {isContentVisible && <span>Agent Store</span>}
            </button>

            {!isTeamsInterface && (
              <>
                <button onClick={() => {
                  router.push("/myagents");
                  handleLinkClick();
                }} className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D]`}>
                  <LayoutGrid className="h-4 w-4 text-gray-500" />
                  {isContentVisible && <span>My Agents</span>}
                </button>

                {/* Desktop Admin Menu (Flyout) */}
                <div className="relative hidden lg:block space-y-1">
                  <div
                    onClick={() => {
                      if (!isAdminOpen) setIsStoreOpen(false);
                      setIsAdminOpen(!isAdminOpen);
                    }}
                    className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D]`}
                    title={!isContentVisible ? "Admin" : ""}
                  >
                    <div className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"}`}>
                      <Shield className="h-4 w-4 text-gray-500" />
                      {isContentVisible && <span>Admin</span>}
                    </div>
                    {isContentVisible && (
                      <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isAdminOpen ? "-rotate-90" : ""}`} />
                    )}
                  </div>

                  <AnimatePresence>
                    {isContentVisible && isAdminOpen && (
                      <motion.div
                        initial={{ opacity: 0, x: -10, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute left-full top-0 ml-2 w-56 bg-white dark:bg-[#1F1635] shadow-2xl rounded-xl border border-gray-200 dark:border-gray-700 z-[60] overflow-hidden p-1"
                      >
                        {/* Admin Submenu Flyout Content */}
                        <div className="flex flex-col gap-1 p-1">
                          <button onClick={() => {
                            router.push("/agent");
                            handleLinkClick();
                            setIsAdminOpen(false);
                          }} className={getItemClass("/agent")}>
                            <LayoutGrid className="h-4 w-4" />
                            <span>Agents</span>
                          </button>
                          <button onClick={() => {
                            router.push("/skill");
                            handleLinkClick();
                            setIsAdminOpen(false);
                          }} className={getItemClass("/skill")}>
                            <Wrench className="h-4 w-4" />
                            <span>Tools</span>
                          </button>
                          <button onClick={() => {
                            router.push("/chatbots");
                            handleLinkClick();
                            setIsAdminOpen(false);
                          }} className={getItemClass("/chatbots")}>
                            <SquarePen className="h-4 w-4" />
                            <span>Chat Assistant</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Mobile Admin Menu (Accordion) */}
                <div className="lg:hidden space-y-1">
                  <div
                    onClick={() => {
                      if (!isContentVisible) {
                        setIsAdminOpen(true);
                        setIsStoreOpen(false);
                        if (!isOpen && onToggleDesktop) onToggleDesktop();
                      } else {
                        if (!isAdminOpen) setIsStoreOpen(false);
                        setIsAdminOpen((v) => !v);
                      }
                    }}
                    className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#241A3D]`}
                    title={!isContentVisible ? "Admin" : ""}
                  >
                    <div className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"}`}>
                      <Shield className="h-4 w-4 text-gray-500" />
                      {isContentVisible && <span>Admin</span>}
                    </div>
                    {isContentVisible && (
                      <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isAdminOpen ? "rotate-180" : ""}`} />
                    )}
                  </div>

                  {/* Expanded Admin Menu */}
                  <AnimatePresence>
                    {isContentVisible && isAdminOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-2"
                      >
                        <div className="space-y-1 mt-1 border-l-2 border-gray-100 dark:border-gray-700 ml-2 pl-2">
                          <button onClick={() => {
                            router.push("/agent");
                            handleLinkClick();
                          }} className={getItemClass("/agent")}>
                            <LayoutGrid className="h-4 w-4" />
                            <span>Agents</span>
                          </button>
                          <button onClick={() => {
                            router.push("/skill");
                            handleLinkClick();
                          }} className={getItemClass("/skill")}>
                            <Wrench className="h-4 w-4" />
                            <span>Tools</span>
                          </button>
                          <button onClick={() => {
                            router.push("/chatbots");
                            handleLinkClick();
                          }} className={getItemClass("/chatbots")}>
                            <SquarePen className="h-4 w-4" />
                            <span>Chat Assistant</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

          </div>



          {/* Conversations List */}
          <div className="
  flex-1 overflow-y-auto px-2 no-scrollbar min-h-0
  bg-gradient-to-b from-[#F8F5FF] to-[#FFFFFF]
  dark:bg-none dark:bg-[#110821]
">
            {conversations && conversations.length > 0 && (
              <div
                className={`flex items-center ${isContentVisible ? "gap-2" : "justify-center"} py-4 text-[#6D28D9] font-medium text-sm cursor-pointer rounded-md transition-colors`}
                onClick={() => {
                  if (!isDesktopOpen && onToggleDesktop) {
                    onToggleDesktop();
                    setShowChats(true);
                  } else {
                    setShowChats(!showChats);
                  }
                }}
              >
                <MessageCircleMore className="h-4 w-4" />
                {isContentVisible && (
                  <>
                    <span>Your chats</span>
                    <ChevronDown className={`h-4 w-4 ml-auto transition-transform ${showChats ? "" : "-rotate-90"}`} />
                  </>
                )}
              </div>
            )}

            {conversations && conversations.length > 0 && showChats && isContentVisible && (
              <div className="space-y-1">
                {filteredConversations.length === 0 && !isInitialLoading ? (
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
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {searchQuery
                        ? "No chats match your search."
                        : "No conversations yet."}
                    </p>

                  </div>
                ) : (
                  // Show actual conversations
                  filteredConversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`group relative rounded-md transition-all duration-200 ${currentConversationId === conversation.id
                        ? "bg-[#F3E8FF] text-gray-900 dark:bg-[#2a1d4a] dark:text-white"
                        : "hover:bg-[#F3E8FF] text-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                        }`}
                      onMouseEnter={() => setHoveredId(conversation.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <button
                        onClick={() => {
                          onSelectConversation(conversation.id);
                          handleLinkClick();
                        }}
                        className="w-full px-3 py-2 text-left flex items-center justify-between"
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
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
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
                            <div className="mb-2 h-4 w-1/2 rounded bg-[#bab9ff]/30 dark:bg-primary-dark/30" />
                            <div className="h-3 w-3/4 rounded bg-[#bab9ff]/20 dark:bg-primary-dark/20" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-center">
                      <div className="flex items-center justify-center space-x-2 text-xs text-primary-dark/50 dark:text-gray-500">
                        <div className="h-2 w-2 animate-spin rounded-full border border-primary-medium border-t-transparent"></div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>


          {/* Footer */}
          <div className="relative p-2 mt-auto">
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
`}                  >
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
                        <span className="text-sm text-[#6D28D9] dark:text-white">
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
    text-left dark:hover:bg-gray-700 dark:hover:text-white
  "
                      >
                        <LayoutGrid className="h-4 w-4" />
                        <span>Dashboard</span>
                      </button>

                      <button
                        onClick={() => {
                          router.push("/");
                          handleLinkClick();
                        }}
                        className="
    flex items-center gap-3
    w-full px-3 py-2
    text-[14px] text-gray-700 dark:text-gray-200
    rounded-md
    hover:bg-[#F3E8FF]
    hover:text-[#6D28D9]
    transition-colors
    text-left dark:hover:bg-gray-700 dark:hover:text-white
  "
                      >
                        <Store className="h-4 w-4" />
                        <span>Home</span>
                      </button>

                      <button
                        onClick={() => {
                          router.push("/chat");
                          handleLinkClick();
                        }}
                        className="
    flex items-center gap-3
    w-full px-3 py-2
    text-[14px] text-gray-700 dark:text-gray-200
    rounded-md
    hover:bg-[#F3E8FF]
    hover:text-[#6D28D9]
    transition-colors
    text-left dark:hover:bg-gray-700 dark:hover:text-white
  "
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Start Chat</span>
                      </button>


                      {/* <button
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
    dark:hover:bg-gray-700 dark:hover:text-white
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
              className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} p-3 rounded-[12px] cursor-pointer transition-colors
    bg-[#F2ECFF] hover:bg-[#EDE9FE]
    dark:bg-[#1F1635] dark:hover:bg-[#2A1D4A]`}
            >
              <div className="h-10 w-10 rounded-full border-2 border-white dark:border-[#2A1D4A] overflow-hidden bg-gray-200 dark:bg-gray-700">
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
              {isContentVisible && (
                <div className="flex flex-col">
                  <span className="text-xs text-[#6D28D9] dark:text-white">
                    {resolvedName}
                  </span>

                  <span className="text-xs text-[#6D28D9] dark:text-gray-400">
                    Developer
                  </span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Sidebar;

