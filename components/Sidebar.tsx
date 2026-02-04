"use client";
import React, { useEffect, useRef, useState } from "react";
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
  Boxes,
  MessageSquare,
  EllipsisVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { serverFetch } from "@/utils/action";
import { usePathname } from "next/navigation";
import DotLoader from "./DotLoader";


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
  onNewConversation?: (chat?: any) => void;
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
  authCheckData?: any;
  isTeamsInterface?: boolean;
  isCollapsed?: boolean;
  toggleSidebar?: () => void;
  isMobileOpen?: boolean;
  toggleMobileSidebar?: () => void;
  setChatConfig?: any;
  setSelectedChatbotForNew?: any;
  onRenameConversation?: any;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  conversations = [],
  currentConversationId,
  onSelectConversation = () => { },
  onNewConversation = (chat?: any) => { },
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
  authCheckData,
  setChatConfig,
  setSelectedChatbotForNew,
  onRenameConversation
}) => {
  const isOpen = isMobileOpen !== undefined ? isMobileOpen : propIsOpen;
  const onClose = toggleMobileSidebar || propOnClose;
  const isDesktopOpen =
    isCollapsed !== undefined ? !isCollapsed : propIsDesktopOpen;
  const onToggleDesktop = toggleSidebar || propOnToggleDesktop;

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChats, setShowChats] = useState(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };

    if (openMenuId) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenuId]);


  const pathname = usePathname();

  const getItemClass = (path: string) => {
    const isActive = pathname === path;
    return `
          flex items-center p-2 rounded-md transition-all duration-200 group relative cursor-pointer w-full text-start text-sm
          ${isActive
        ? "bg-[#F3E8FF] text-[#7C3AED] dark:bg-[#424242] dark:text-white"
        : "text-gray-700 dark:text-gray-200 w-full hover:bg-[#F5F3FF] dark:hover:bg-[#424242]"
      }
          ${isContentVisible ? "justify-start gap-3 px-3 py-2" : "justify-center px-2 py-2"}
        `;
  };

  const handleLinkClick = () => {
    if (isOpen && onClose) {
      onClose();
    }
  };
  const [showChatAssistantPopup, setShowChatAssistantPopup] = useState(false);
  const [chatAssistants, setChatAssistants] = useState<any[]>([]);
  const [loadingAssistants, setLoadingAssistants] = useState(false);
  const [showNewChatPopup, setShowNewChatPopup] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(true);
  const [avatarError, setAvatarError] = useState(false);


  React.useEffect(() => {
    fetchChatAssistants();
  }, []);

  const approvedAuthRoleSlugs = React.useMemo(() => {
    return (
      authCheckData?.roleAttribute
        ?.filter((r: any) => r.value?.type === "APPROVED")
        ?.map((r: any) => r.roleAttributeConfigId?.slug)
        ?.filter(Boolean) || []
    );
  }, [authCheckData]);

  const toVgenAiRoleSlug = (slug?: string) => {
    if (!slug) return "";
    return `VGEN_AI_${slug.toUpperCase().replaceAll("-", "_")}`;
  };

  const allowedChatAssistants = React.useMemo(() => {
    if (!chatAssistants.length || !approvedAuthRoleSlugs.length) return [];

    return chatAssistants.filter((assistant) =>
      approvedAuthRoleSlugs.includes(toVgenAiRoleSlug(assistant.slug)),
    );
  }, [chatAssistants, approvedAuthRoleSlugs]);

  const fetchChatAssistants = async () => {
    try {
      setLoadingAssistants(true);
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "chat",
              query: {},
              options: {
                populate: [
                  {
                    path: "agents",
                    from: "agentConfig",
                  },
                ],
              },
            },
          ],
        },
        { cache: "no-store" },
      );

      setChatAssistants(response?.data?.[0] || []);
    } catch (err) {
      toast.error("Failed to load chat assistants");
    } finally {
      setLoadingAssistants(false);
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
      .map((word) => word[0].toUpperCase())
      .join("");
  };

  const resolvedName = name || (getCookie("username") as string) || "User";

  // Content is visible if desktop is expanded OR if mobile drawer is open
  const isContentVisible = isDesktopOpen || isOpen;

  const filteredConversations = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleCreateNewChat = async () => {
    let assistants = chatAssistants;
    if (assistants.length === 0) {
      try {
        setLoadingAssistants(true);
        const response = await serverFetch(
          "/query-records",
          {
            documentQueries: [
              {
                collectionName: "chat",
                query: {},
                options: {
                  populate: [
                    {
                      path: "agents",
                      from: "agentConfig",
                    },
                  ],
                },
              },
            ],
          },
          { cache: "no-store" },
        );
        assistants = response?.data?.[0] || [];
        setChatAssistants(assistants);
      } catch (err) {
        toast.error("Failed to load chat assistants");
      } finally {
        setLoadingAssistants(false);
      }
    }

    const generalAssistant = assistants.find(
      (chatbot) => chatbot.slug === "general-assistant",
    );
    if (generalAssistant) {
      const generalAssistantRole = toVgenAiRoleSlug(generalAssistant.slug);
      if (setSelectedChatbotForNew) {
        setSelectedChatbotForNew({
          id: generalAssistant._id,
          name: generalAssistant.name,
        });
      }
      if (setChatConfig) {
        setChatConfig(generalAssistant || {});
      }
    } else {
      if (setSelectedChatbotForNew) {
        setSelectedChatbotForNew(null);
      }
      if (setChatConfig) {
        setChatConfig({ name: "VGen AI General Assistant", slug: "general-assistant" });
      }
    }
    setShowNewChatPopup(false);
    const checkPath = isTeamsInterface ? "/teams" : "/chat";
    if (pathname !== checkPath) {
      sessionStorage.removeItem("activeConversationId");
      router.push(checkPath);
    } else {
      onNewConversation(generalAssistant);
    }
  };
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
        className={`fixed top-0 left-0 z-50 h-screen w-[260px] transform bg-white backdrop-blur-md transition-all duration-300 dark:bg-[#181818] ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:relative ${isDesktopOpen ? "lg:w-[260px] lg:translate-x-0" : "lg:w-20 lg:translate-x-0"}`}
      >
        <div
          className={`dark:border-[#313131] flex h-full flex-col border-r border-gray-200`}
        >
          {/* Header */}
          <div className="dark:border-[#313131] flex items-center justify-between border-b border-gray-100 p-4">
            <div className="flex items-center space-x-2">
              <div
                className="flex items-center justify-center rounded-md bg-[#F3E8FF] dark:bg-[#181818] p-1"
                onClick={() => router.push("/chat")}
              >
                <img
                  src="/assets/Vlogo.png"
                  alt="Vlogo"
                  className="h-5 w-5 object-contain"
                />
              </div>
              {isContentVisible && (
                <h2 className="dark:text-white text-sm font-semibold text-[#6D28D9]">
                  VGen AI
                </h2>
              )}
            </div>

            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 lg:hidden dark:text-gray-400 dark:hover:text-gray-200"
            >
              <PanelLeftOpen className="h-5 w-5 dark:text-white" />
            </button>
            <button
              onClick={onToggleDesktop}
              className={`hidden text-[#D8B4FE] dark:text-white dark:hover:text-[#AFAFAF] hover:text-[#c084fc] lg:block ${!isDesktopOpen && "mx-auto"}`}
            >
              {isDesktopOpen ? (
                <PanelLeftClose className="h-5 w-5" />
              ) : (
                <PanelLeftOpen className="h-5 w-5" />
              )}
            </button>
          </div>

          <div className="dark:border-[#313131] flex flex-col border-b border-gray-100 p-3">
            {/* New Chat */}
            <div className="relative">
              <button
                onClick={() => {
                  // if (!showNewChatPopup) {
                  //   fetchChatAssistants();
                  //   setIsAdminOpen(false);
                  //   setShowProfileMenu(false);
                  // }
                  // setShowNewChatPopup((v) => !v);
                  handleCreateNewChat();
                }}
                disabled={isCreatingSession}
                className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full rounded-md bg-[#F5F3FF] px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#EDE9FE] dark:bg-[#2F2F2F] dark:text-gray-200 dark:hover:bg-[#424242] cursor-pointer`}
              >
                <SquarePen className="h-4 w-4 text-gray-500" />
                {isContentVisible && <span>New chat</span>}
              </button>

              {/* <AnimatePresence>
                {showNewChatPopup && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-0 left-full z-50 ml-2 w-64 rounded-xl border border-gray-200 bg-white shadow-lg dark:border-[#313131] dark:bg-[#1F1635]"
                  >
                    
                    <div className="border-b border-gray-100 px-4 py-3 dark:border-[#313131]">
                      <p className="text-sm font-normal text-[#6D28D9]">
                        Start a new chat
                      </p>
                    </div>

                    
                    <div className="max-h-72 overflow-y-auto">
                     
                      <button
                        onClick={() => {
                          // setShowNewChatPopup(false);
                          // onNewConversation();
                          handleCreateNewChat();
                        }}
                        className="w-full px-4 py-2 text-left text-sm font-medium text-gray-700 hover:bg-[#F3E8FF] dark:text-gray-200 dark:hover:bg-[#424242]"
                      >
                        General Assistant
                      </button>

                      {loadingAssistants ? (
                        <p className="px-4 py-2 text-sm text-gray-500">
                          Loading...
                        </p>
                      ) : allowedChatAssistants.length === 0 ? (
                        <p className="px-4 py-2 text-sm text-gray-500">
                          No assistants available
                        </p>
                      ) : (
                        allowedChatAssistants.map((assistant) => (
                          <button
                            key={assistant._id?.["$oid"]}
                            onClick={() => {
                              console.log(
                                "Selected chatbot:",
                                assistant?._id?.["$oid"],
                              );
                              setSelectedChatbotForNew({
                                id: assistant._id,
                                name: assistant.name,
                              });
                              // const username = getCookie("username") || "User";
                              // const email = getCookie("email") || "";
                              // console.log(
                              //   username,
                              //   email,
                              //   "username email",
                              //   assistant?.welcomeMessage,
                              //   assistant?.welcomeDescription,
                              // );
                              // const processedWelcomeMessage =
                              //   assistant?.welcomeMessage
                              //     ? assistant?.welcomeMessage
                              //         .replace(/\$\{username\}/g, username)
                              //         .replace(/\$\{email\}/g, email)
                              //     : "";
                              // const processedDescription =
                              //   assistant?.welcomeDescription
                              //     ? assistant?.welcomeDescription
                              //         .replace(/\$\{username\}/g, username)
                              //         .replace(/\$\{email\}/g, email)
                              //     : "";
                              // setwelcomeTitle(
                              //   processedWelcomeMessage ||
                              //     chatbot.name ||
                              //     "Welcome to ResAI",
                              // );
                              // setwelcomeDescription(
                              //   processedDescription ||
                              //     "I'm your intelligent assistant, ready to help with questions, provide information, and assist with various tasks.",
                              // );
                              setChatConfig(assistant || {});
                              setShowNewChatPopup(false);
                              onNewConversation();
                            }}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-[#F3E8FF] dark:text-gray-200 dark:hover:bg-[#424242]"
                          >
                            {assistant.name}
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence> */}
            </div>

            {/* Search */}
            <div
              className={`group relative mt-1 ${!isContentVisible && "flex justify-center"}`}
            >
              {isContentVisible ? (
                <>
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chats"
                    className="w-full rounded-md border border-transparent bg-[#F9FAFB] py-2 pr-3 pl-9 text-sm text-gray-700 transition-colors placeholder:text-gray-500 focus:ring-1 focus:ring-purple-500 dark:border dark:border-[#2C2A33] dark:bg-[#2F2F2F] dark:text-gray-200 dark:placeholder:text-gray-400 dark:focus:border-purple-500"
                  />
                </>
              ) : (
                <div className="flex w-full cursor-pointer justify-center rounded-md bg-[#F9FAFB] py-2 transition-colors hover:bg-[#EDE9FE] dark:bg-[#0F0F14] dark:hover:bg-[#424242]">
                  <Search className="h-4 w-4 text-gray-500" />
                </div>
              )}
            </div>
          </div>

          <div className="dark:border-[#313131] flex flex-col border-b border-gray-100 p-3">
            {/* <div className="lg:hidden space-y-1">
              <div
                onClick={() => {
                  if (!isStoreOpen) setIsAdminOpen(false);
                  setIsStoreOpen(!isStoreOpen);
                }}
                className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#424242]`}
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
                    <div className="space-y-1 mt-1 border-l-2 border-gray-100 dark:border-[#313131] ml-2 pl-2">
                      <button onClick={() => {
                        router.push("/agent-store");
                        handleLinkClick();
                      }} className={`flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-600 dark:text-gray-300 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#424242] cursor-pointer`}>
                        <span>Agent Store</span>
                      </button>

                      <button onClick={() => {
                        router.push("/chatassistant-store");
                        handleLinkClick();
                      }} className={`flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-600 dark:text-gray-300 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#424242] cursor-pointer`}>
                        <span>Chat Assistant Store</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div> */}
            {/* <div className="relative hidden lg:block">
              <button
                onClick={() => {
                  if (!isStoreOpen) setIsAdminOpen(false);
                  setIsStoreOpen(!isStoreOpen);
                }}
                className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full px-3 py-2 text-sm text-gray-700 cursor-pointer dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] transition-colors text-left dark:hover:bg-[#424242] dark:border-[#313131]`}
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
                    className="absolute left-full top-0 ml-2 w-56 bg-white dark:bg-[#1F1635] shadow-2xl rounded-xl border border-gray-200 dark:border-[#313131] z-[60] overflow-hidden p-1"
                  >
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => {
                          router.push("/agent-store");
                          handleLinkClick();
                          setIsStoreOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#424242] transition-colors text-left"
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
                        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 rounded-md hover:bg-[#F5F3FF] dark:hover:bg-[#424242] transition-colors text-left"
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
            </div> */}
            <button
              onClick={() => {
                router.push("/agent-store");
                handleLinkClick();
              }}
              className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} dark:border-[#313131] w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#424242]`}
            >
              <Store className="h-4 w-4 text-gray-500 dark:text-white" />
              {isContentVisible && <span>Assistant Store</span>}
            </button>

            <button
              onClick={() => {
                router.push("/myagents");
                handleLinkClick();
              }}
              className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#424242]`}
            >
              <LayoutGrid className="h-4 w-4 text-gray-500 dark:text-white" />
              {isContentVisible && <span>My Assistants</span>}
            </button>
            {!isTeamsInterface && (
              <>

                {/* Desktop Admin Menu (Flyout) */}
                {canViewMyAgents && (
                  <div className="relative hidden lg:block">
                    <div className="space-y-1">
                      <div
                        onClick={() => {
                          if (!isAdminOpen) {
                            setIsStoreOpen(false);
                            setShowNewChatPopup(false);
                            setShowProfileMenu(false);
                          }
                          setIsAdminOpen(!isAdminOpen);
                        }}
                        className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"} w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#424242]`}
                        title={!isContentVisible ? "Admin" : ""}
                      >
                        <div
                          className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"}`}
                        >
                          <Shield className="h-4 w-4 text-gray-500 dark:text-white" />
                          {isContentVisible && <span>Admin</span>}
                        </div>
                        {isContentVisible && (
                          <ChevronDown
                            className={`h-4 w-4 text-gray-400 transition-transform ${isAdminOpen ? "rotate-180" : ""}`}
                          />
                        )}
                      </div>
                    </div>
                    <AnimatePresence>
                      {isContentVisible && isAdminOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="ml-6 mt-1 overflow-hidden"
                        >
                          {/* Admin Dropdown Content */}
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => {
                                router.push("/agent");
                                handleLinkClick();

                              }}
                              className={getItemClass("/agent")}
                            >
                              <LayoutGrid className="h-4 w-4" />
                              <span>Agents</span>
                            </button>

                            <button
                              onClick={() => {
                                router.push("/skill");
                                handleLinkClick();

                              }}
                              className={getItemClass("/skill")}
                            >
                              <Wrench className="h-4 w-4" />
                              <span>Tools</span>
                            </button>

                            <button
                              onClick={() => {
                                router.push("/chatbots");
                                handleLinkClick();

                              }}
                              className={getItemClass("/chatbots")}
                            >
                              <SquarePen className="h-4 w-4" />
                              <span>Chat Assistant</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Mobile Admin Menu (Accordion) */}
                {canViewMyAgents && (
                  <div className="space-y-1 lg:hidden">
                    <div
                      onClick={() => {
                        if (!isContentVisible) {
                          setIsAdminOpen(true);
                          setIsStoreOpen(false);
                          setShowNewChatPopup(false);
                          setShowProfileMenu(false);
                          if (!isOpen && onToggleDesktop) onToggleDesktop();
                        } else {
                          if (!isAdminOpen) {
                            setIsStoreOpen(false);
                            setShowNewChatPopup(false);
                            setShowProfileMenu(false);
                          }
                          setIsAdminOpen((v) => !v);
                        }
                      }}
                      className={`flex items-center ${isContentVisible ? "justify-between" : "justify-center"} w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-[#F5F3FF] dark:text-gray-200 dark:hover:bg-[#424242]`}
                      title={!isContentVisible ? "Admin" : ""}
                    >
                      <div
                        className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"}`}
                      >
                        <Shield className="h-4 w-4 text-gray-500" />
                        {isContentVisible && <span>Admin</span>}
                      </div>
                      {isContentVisible && (
                        <ChevronDown
                          className={`h-4 w-4 text-gray-400 transition-transform ${isAdminOpen ? "rotate-180" : ""}`}
                        />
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
                          <div className="mt-1 ml-2 space-y-1 border-l-2 border-gray-100 pl-2 dark:border-[#313131]">
                            <button
                              onClick={() => {
                                router.push("/agent");
                                handleLinkClick();
                              }}
                              className={getItemClass("/agent")}
                            >
                              <LayoutGrid className="h-4 w-4" />
                              <span className="w-full">Agents</span>
                            </button>
                            <button
                              onClick={() => {
                                router.push("/skill");
                                handleLinkClick();
                              }}
                              className={getItemClass("/skill")}
                            >
                              <Wrench className="h-4 w-4" />
                              <span>Tools</span>
                            </button>
                            <button
                              onClick={() => {
                                router.push("/chatbots");
                                handleLinkClick();
                              }}
                              className={getItemClass("/chatbots")}
                            >
                              <SquarePen className="h-4 w-4" />
                              <span>Chat Assistant</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </>
            )}
            <AnimatePresence>
              {showChatAssistantPopup && (
                <>
                  {/* Click outside catcher (NO blur) */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowChatAssistantPopup(false)}
                  />

                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-[280px] left-40 z-50 ml-2 w-64 rounded-xl border border-gray-200 bg-white shadow-lg dark:border-[#313131] dark:bg-[#1F1635]"
                  >
                    {/* Header */}
                    <div className="border-b border-gray-100 px-3 py-2 dark:border-[#313131]">
                      <p className="text-sm font-semibold text-[#6D28D9]">
                        Chat Assistants
                      </p>
                    </div>

                    {/* List */}
                    <div className="max-h-64 overflow-y-auto">
                      {loadingAssistants ? (
                        <p className="px-3 py-4 text-sm text-gray-500">
                          Loading...
                        </p>
                      ) : allowedChatAssistants.length === 0 ? (
                        <p className="px-3 py-4 text-sm text-gray-500">
                          No assistants found
                        </p>
                      ) : (
                        allowedChatAssistants.map((assistant) => (
                          <button
                            key={assistant._id?.["$oid"]}
                            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-[#F3E8FF] dark:text-gray-200 dark:hover:bg-[#424242]"
                          >
                            {assistant.name}
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Conversations List */}
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-[#F8F5FF] to-[#FFFFFF] px-2 dark:bg-[#181818] dark:bg-none">
            {conversations && (
              <div
                className={`sticky top-0 z-10 bg-[#F8F5FF] dark:bg-[#181818] flex items-center ${isContentVisible ? "gap-2" : "justify-center"} cursor-pointer py-4 text-sm font-medium text-[#6D28D9] dark:text-[#AFAFAF] transition-colors`}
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
                    <ChevronDown
                      className={`ml-auto h-4 w-4 transition-transform ${showChats ? "" : "-rotate-90"}`}
                    />
                  </>
                )}
              </div>
            )}

            {conversations && showChats && (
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
                        ? "bg-[#F3E8FF] text-gray-900 dark:bg-[#424242] dark:text-white"
                        : "text-gray-600 hover:bg-[#F3E8FF] dark:text-gray-300 dark:hover:bg-[#424242]"
                        }`}
                      onMouseEnter={() => setHoveredId(conversation.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <button
                        onClick={() => {
                          onSelectConversation(conversation.id);
                          handleLinkClick();
                        }}
                        className={`flex w-full items-center cursor-pointer ${isContentVisible ? "justify-between px-3 py-2" : "justify-center py-3"} `}
                        title={!isContentVisible ? conversation.title : ""}
                      >
                        {/* ICON (always visible) */}
                        {!isContentVisible && (
                          <MessageCircleMore
                            className={`h-4 w-4 ${currentConversationId === conversation.id
                              ? "text-[#7C3AED]"
                              : "text-gray-400"
                              } `}
                          />
                        )}

                        {isContentVisible && (
                          editingId === conversation.id ? (
                            <input
                              autoFocus
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  if (editTitle.trim() && editTitle !== conversation.title) {
                                    onRenameConversation(conversation.id, editTitle.trim());
                                  }
                                  setEditingId(null);
                                }

                                if (e.key === "Escape") {
                                  setEditTitle(conversation.title);
                                  setEditingId(null);
                                }
                              }}
                              onBlur={() => {
                                if (editTitle.trim() && editTitle !== conversation.title) {
                                  onRenameConversation(conversation.id, editTitle.trim());
                                }
                                setEditingId(null);
                              }}
                              className="
        ml-2 w-full
      rounded-md
      border border-gray-300
      bg-white
      px-2 py-1.5
      text-sm text-gray-800
      outline-none
      focus:border-gray-400
      focus:ring-1 focus:ring-gray-300
      dark:border-gray-600
      dark:bg-[#1F1635]
      dark:text-white
      "
                            />
                          ) : (
                            <span className="ml-2 truncate text-sm font-normal text-gray-700 dark:text-gray-200">
                              {conversation.title}
                            </span>
                          )
                        )}



                      </button>

                      {/* Delete Button */}
                      {hoveredId === conversation.id && isContentVisible && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(
                              openMenuId === conversation.id ? null : conversation.id
                            );
                          }}
                          className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-gray-600 cursor-pointer"
                        >
                          <EllipsisVertical className="h-4 w-4" />
                        </button>
                      )}
                      {openMenuId === conversation.id && (
                        <div
                          ref={menuRef}
                          className="
  absolute
  right-0
  top-8
  mr-3
  z-50
  w-36
  rounded-md
  border border-gray-200
  bg-white
  shadow-lg
  dark:border-gray-700
  dark:bg-[#1F1635]
"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Rename */}
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              setEditingId(conversation.id);
                              setEditTitle(conversation.title);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-[#F3E8FF] dark:text-gray-200 dark:hover:bg-[#2A1D4A] cursor-pointer"
                          >
                            <Pencil className="h-4 w-4 text-gray-500" />
                            Rename
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteConversation(conversation.id);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointeru"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                            Delete
                          </button>
                        </div>
                      )}


                    </div>
                  ))
                )}

                {/* Loading indicator for background session loading */}
                {isInitialLoading && (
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
          <div className="relative mt-auto p-2">
            <AnimatePresence>
              {showProfileMenu && !isTeamsInterface && (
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
                    className={`absolute bottom-full z-20 mb-2 ${isContentVisible ? "left-0 w-full" : "left-0 ml-2 w-64"} overflow-hidden rounded-xl border border-gray-100 bg-white p-2 shadow-2xl dark:border-[#313131] dark:bg-[#2F2F2F]`}
                  >
                    <div className="mb-2 flex items-center gap-3 border-b border-gray-100 p-2 dark:border-[#313131]">
                      <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-gray-200 dark:border-[#313131] dark:bg-[#2F2F2F]">

                        {/* Loader */}
                        {avatarLoading && !avatarError && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#7C3AED] border-t-transparent" />
                          </div>
                        )}


                        {/* Image */}
                        {!avatarError && (
                          <img
                            src="/assets/user-avatar.png"
                            alt="User"
                            className={`h-full w-full object-cover transition-opacity duration-200 ${avatarLoading ? "opacity-0" : "opacity-100"
                              }`}
                            onLoad={() => setAvatarLoading(false)}
                            onError={() => {
                              setAvatarLoading(false);
                              setAvatarError(true);
                            }}
                          />
                        )}

                        {/* Fallback initials */}
                        {avatarError && (
                          <div className="flex h-full w-full items-center justify-center bg-[#7C3AED] text-xs font-semibold text-white dark:bg-white dark:text-black">
                            {getInitials(resolvedName)}
                          </div>
                        )}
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
                      {!isTeamsInterface && (
                        <>
                          {/* <button
                            onClick={handleDashboardClick}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] text-gray-700 transition-colors hover:bg-[#F3E8FF] hover:text-[#6D28D9] dark:text-gray-200 dark:hover:bg-[#424242] dark:hover:text-white"
                          >
                            <LayoutGrid className="h-4 w-4" />
                            <span>Dashboard</span>
                          </button> */}

                          {/* <button
                            onClick={() => {
                              onNewConversation();
                              router.push("/chat");
                              handleLinkClick();
                            }}
                            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] text-gray-700 transition-colors hover:bg-[#F3E8FF] hover:text-[#6D28D9] dark:text-gray-200 dark:hover:bg-[#424242] dark:hover:text-white"
                          >
                            <Store className="h-4 w-4" />
                            <span>Home</span>
                          </button> */}

                          {/* <button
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
    text-left dark:hover:bg-[#424242] dark:hover:text-white
  "
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Start Chat</span>
                          </button> */}
                        </>
                      )}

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
    dark:hover:bg-[#424242] dark:hover:text-white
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
        border border-gray-200 dark:border-[#313131]
        bg-white dark:bg-[#181818]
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
                                  ? "bg-[#F3E8FF] text-[#6D28D9] hover:bg-[#EDE9FE]"
                                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#424242]"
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
                                  ? "bg-white text-black"
                                  : "bg-white text-[#6D28D9]"
                                }
        `}
                            >
                              <Moon className="h-4 w-4" />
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

                      {!isTeamsInterface && (
                        <button
                          onClick={() => {
                            deleteCookie("res-ai-session", {
                              path: "/",
                              domain: process.env.NEXT_PUBLIC_RES_AI_URL
                                ? `.${process.env.NEXT_PUBLIC_RES_AI_URL.split(
                                  "/"
                                )[2].split(":")[0]
                                }`
                                : "",
                            });

                            const domain = window.location.hostname === "localhost" ? "localhost" : "vithiit.com";
                            sessionStorage.removeItem("activeConversationId");
                            const cookiesToDelete = [
                              "rocSid",
                              "userId",
                              "userRole",
                              "userLogin",
                              "RegionCode",
                              "username",
                              "b2bFirstName",
                              "rocEmail",
                              "rocServ",
                            ];

                            cookiesToDelete.forEach((cookie) => {
                              deleteCookie(cookie, { path: "/", domain });
                              deleteCookie(cookie, { path: "/" });
                            });

                            toast.success("Logged out!");
                            router.replace("/");
                          }}
                          className="flex w-full cursor-pointer items-center space-x-2 px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-[#424242]"
                        >
                          <LogOut className="h-4 w-4 text-black dark:text-white" />
                          <span className="text-[14px] text-black dark:text-white">
                            Sign out
                          </span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <div
              onClick={() => {
                if (!showProfileMenu) {
                  setShowNewChatPopup(false);
                  setIsAdminOpen(false);
                }
                setShowProfileMenu(!showProfileMenu);
              }}
              className={`flex items-center ${isContentVisible ? "gap-3" : "justify-center"} cursor-pointer rounded-[12px] bg-[#F2ECFF] p-3 transition-colors hover:bg-[#EDE9FE] dark:bg-[#2F2F2F] dark:hover:bg-[#424242]`}
            >
              <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-gray-200 dark:border-[#313131] dark:bg-[#2F2F2F] flex items-center justify-center">
                {avatarLoading && !avatarError && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#7C3AED] border-t-transparent" />
                  </div>
                )}


                {!avatarError && (
                  <img
                    src="/assets/user-avatar.png"
                    alt="User"
                    className={`h-full w-full object-cover transition-opacity duration-200 ${avatarLoading ? "opacity-0" : "opacity-100"
                      }`}
                    onLoad={() => setAvatarLoading(false)}
                    onError={() => {
                      setAvatarLoading(false);
                      setAvatarError(true);
                    }}
                  />
                )}

                {/* Fallback initials */}
                {avatarError && (
                  <div className="flex h-full w-full items-center justify-center bg-[#7C3AED] text-xs font-semibold text-white dark:bg-white dark:text-black">
                    {getInitials(resolvedName)}
                  </div>
                )}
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
