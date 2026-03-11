"use client";
import React, { useState, useRef, useEffect } from "react";
import { redirect, useRouter, useSearchParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import Sidebar from "./Sidebar";
import MessageActions from "./MessageActions";
import MarkdownRenderer from "./MarkdownRenderer";
import FileUpload from "./FileUpload";
import Image from "next/image";
import resmedlogo from "../public/assets/resmed-logo1.png";
import { serverFetch } from "@/utils/action";
import { deleteCookie, getCookie } from "cookies-next";
import Loader from "./Loader";
import AddAgentPopup from "./AddAgntsPopup";
import { AnimatedTooltip } from "./SelectedAgents";
import { LoaderFive } from "./acertinityComponents/loader";
import { authCheck } from "@/utils/functions";
import _, { set } from "lodash";
import AdaptiveCardRenderer from "./AdaptiveCardRenderer";
import LOGO_DOT from "../public/assets/NewVithi-AI.png";
import {
  Zap,
  BarChart3,
  Lightbulb,
  TrendingUp,
  Send,
  Mic,
  LogOutIcon,
  CogIcon,
  Sun,
  Moon,
  Upload,
  PencilLine,
  Cloud,
  HardDriveDownload,
  Plus,
  Lock,
  LockOpen,
  ChevronUp,
  ChevronDown,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
  Info,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { chat } from "@microsoft/teams-js";
import DotLoader from "./DotLoader";
import Link from "next/link";
import PromptCard from "./PromptCard";
interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
  isTyping?: boolean;
  files?: File[];
  guardRailsReason?: string;
  functionsResults?: FunctionResult[];
  predictedNextQuestions?: string[];
  customeMessage?: string;
  feedback?: {
    type: "LIKE" | "DISLIKE";
    comment?: string;
  };
}

type FunctionResult = {
  result: any;
  skill_id: string;
  timestamp: string;
};

interface Conversation {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  messageCount: number;
  chat?: any;
  messages: Message[];
  isPrivate?: boolean;

  selectedAgents?: ListAgents[];
  _hasFetched?: boolean;
}
interface ListAgents {
  id: string;
  slug: string;
  name: string;
  image: string;
}
interface ChatInterfaceProps {
  chatTitle?: string;
  initialMessages?: Message[];
  isLoading?: boolean;
  placeholder?: string;
  chatSlug?: string;
  userId?: string;
  teamRoles?: any[];
  name?: string;
  isTeamsInterface?: boolean;
}
const promptCards = [
  {
    id: 1,
    title: "Market Analysis",
    description: "Analyze market trends and competition",
    iconDark: "/assets/chatcard1.png",
    iconLight: "/assets/chatinterfaceImg-1.png",
    gradient: "from-purple-600 to-purple-800",
  },
  {
    id: 2,
    title: "Business Plan",
    description: "Create a strategic business plan",
    iconDark: "/assets/chatcard2.png",
    iconLight: "/assets/chatinterfaceImg-2.png",
    gradient: "from-blue-600 to-purple-700",
  },
  {
    id: 3,
    title: "Strategy Ideas",
    description: "Generate innovative strategy ideas",
    iconDark: "/assets/chatcard3.png",
    iconLight: "/assets/chatinterfaceImg-3.png",
    gradient: "from-pink-600 to-purple-700",
  },
  {
    id: 4,
    title: "Data Insights",
    description: "Extract actionable data insights",
    iconDark: "/assets/chatcard4.png",
    iconLight: "/assets/chatinterfaceImg-4.png",
    gradient: "from-indigo-600 to-purple-800",
  },
];

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  chatTitle = "VgenAI Assistant",
  initialMessages = [],
  isLoading = false,
  placeholder = "Message VgenAI...",
  chatSlug = "general-assistant",
  userId,
  teamRoles = [],
  isTeamsInterface = false,
  name,
}) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  console.log(messages, "messages---");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [listAgents, setListAgents] = useState<ListAgents[]>([]);
  const [selectedAgents, setSelectedAgents] = useState<any[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingRes, setRecordingRes] = useState(false);
  const [isAdaptiveCard, setIsAdaptiveCard] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [showAutoMenu, setShowAutoMenu] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  const [converstioncreated, setConversationCreated] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState("");
  const [activeTypingConversations, setActiveTypingConversations] = useState<Set<string>>(new Set());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true); // Keep track of background loading
  const [isDeletingSession, setIsDeletingSession] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const currentConversationIdRef = useRef(currentConversationId);
  const newChatInstanceIdRef = useRef<number>(Date.now());
  const router = useRouter();
  const searchParams = useSearchParams();
  const [chatId, setChatId] = useState<string | null>(null);
  const [chatConfig, setChatConfig] = useState<any>({});
  const [isOpen, setIsOpen] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [authCheckData, setAuthCheckData] = useState<any>(null);
  console.log(authCheckData, "authCheckData");
  const [isLightMode, setIsLightMode] = React.useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  console.log(userRoles, "userRoles");
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedChatbotForNew, setSelectedChatbotForNew] = useState<any>(null);
  const [showAdaptiveCard, setShowAdaptiveCard] = useState<{ [key: string]: boolean }>({});
  const [chatAssistants, setChatAssistants] = useState<any[]>([]);
  const [loadingAssistants, setLoadingAssistants] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [messageFeedback, setMessageFeedback] = useState<{
    [messageId: string]: "like" | "dislike" | null;
  }>({});
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [activeFeedbackMessageId, setActiveFeedbackMessageId] = useState<string | null>(null);
  const [activeFeedbackType, setActiveFeedbackType] = useState<"LIKE" | "DISLIKE" | null>(null);
  const [feedbackText, setFeedbackText] = useState("");
  const [messageFeedbackText, setMessageFeedbackText] = useState<{
    [messageId: string]: string;
  }>({});



  // const isGeneralAssistant = chatConfig?.slug === "general-assistant" || chatConfig?.slug === "hr-assistant";

  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const welcomeText = chatConfig?.welcomeMessage || "How can I assist you today?";
  const descriptionText =
    chatConfig?.welcomeDescription ||
    "Choose a prompt below to get started, or type your own question";
  const parsePromptGrid = (description: string) => {
    const gridMatch = description.match(
      /<promptgrid[^>]*>([\s\S]*?)<\/promptgrid>/
    );

    if (!gridMatch) {
      return { text: description, cards: [] };
    }

    const cards: { title: string; description?: string }[] = [];

    const cardRegex = /<promptcard[^>]*>([\s\S]*?)<\/promptcard>/g;
    let match;

    while ((match = cardRegex.exec(gridMatch[1])) !== null) {
      const raw = match[1].trim();

      const [titleLine, descLine] = raw
        .replace(/<small>|<\/small>/g, "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      cards.push({
        title: titleLine,
        description: descLine,
      });
    }

    const cleanText = description.replace(gridMatch[0], "").trim();

    return { text: cleanText, cards };
  };
  const { text: cleanDescription, cards } = parsePromptGrid(descriptionText);

  const hasBackendCards = cards.length > 0;

  const cardsToRender = hasBackendCards
    ? cards.map((c) => ({
      title: c.title,
      description: c.description,
    }))
    : promptCards.map((c) => ({
      title: c.title,
      description: c.description,
    }));





  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    setShowScrollTop(scrollTop > 200);

    setShowScrollBottom(scrollTop + clientHeight < scrollHeight - 100);
  };

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const approvedAuthRoleSlugs = React.useMemo(() => {
    return (
      authCheckData?.roleAttribute
        ?.filter((r: any) => r.value?.type === "APPROVED")
        ?.map((r: any) => r.roleAttributeConfigId?.slug)
        ?.filter(Boolean) || []
    );
  }, [authCheckData]);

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
                populate: [{ path: "agents", from: "agentConfig" }],
              },
            },
          ],
        },
        { cache: "no-store" }
      );

      setChatAssistants(response?.data?.[0] || []);
    } catch {
      toast.error("Failed to load chat assistants");
    } finally {
      setLoadingAssistants(false);
    }
  };

  useEffect(() => {
    if (showAutoMenu && chatAssistants.length === 0) {
      fetchChatAssistants();
    }
  }, [showAutoMenu]);


  const toVgenAiRoleSlug = (slug?: string) => {
    if (!slug) return "";
    return `VGEN_AI_${slug.toUpperCase().replaceAll("-", "_")}`;
  };

  const allowedChatAssistants = React.useMemo(() => {
    if (!chatAssistants.length) return [];

    return chatAssistants.filter((assistant) => {

      if (assistant.is_public) return true;

      const roleSlug = toVgenAiRoleSlug(assistant.slug);
      return approvedAuthRoleSlugs.includes(roleSlug);
    });
  }, [chatAssistants, approvedAuthRoleSlugs]);
  const AUTO_ASSISTANT_LIMIT = 5;

  const visibleChatAssistants = allowedChatAssistants.slice(0, AUTO_ASSISTANT_LIMIT);
  const hasMoreChatAssistants = allowedChatAssistants.length > AUTO_ASSISTANT_LIMIT;

  const AUTO_AGENT_LIMIT = 3;
  const visibleAgents = listAgents.slice(0, AUTO_AGENT_LIMIT);
  const hasMoreAgents = listAgents.length > AUTO_AGENT_LIMIT;


  function MenuItem({
    icon,
    label,
  }: {
    icon?: React.ReactNode;
    label: string;
  }) {
    return (
      <button className="flex w-full items-center gap-3 px-4 py-2 text-[12px] text-gray-700 transition hover:bg-[#F3EDFF] dark:hover:bg-[#424242] dark:text-white">
        <span className="text-[#7D3AED] dark:text-white">{icon}</span>
        {label}
      </button>
    );
  }

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode, isMounted]);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Cleanup recording when component unmounts
  useEffect(() => {
    return () => {
      cleanupRecording();
    };
  }, []);

  // No longer needed - NEW conversation is created immediately in main useEffect

  const generateConversationTitle = (firstMessage: string) => {
    const words = firstMessage.split(" ").slice(0, 6);
    return words.join(" ") + (firstMessage.split(" ").length > 6 ? "..." : "");
  };
  const getAllAgents = async (data?: any) => {
    try {
      const roles = data?.data?.me?.roleAttribute
        ?.filter((role: any) => role?.value?.type === "APPROVED")
        ?.map((role: any) => role?.roleAttributeConfigId?.slug);

      if (teamRoles?.length) {
        setUserRoles(teamRoles);
      } else {
        setUserRoles(roles);
      }
      const publicResponse = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "agentConfig",
              query: {
                is_public: true,
              },

              options: {},
            },
          ],
        },
        {
          cache: "no-store",
        },
      );
      const privateResponse = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "agentConfig",
              query: {
                is_public: false,
                roles: { $in: teamRoles?.length ? teamRoles : roles },
              },
              options: {},
            },
          ],
        },
        {
          cache: "no-store",
        },
      );
      if (publicResponse.data || privateResponse.data) {
        const agents = publicResponse.data.map((item: any) => ({
          id: item?._id?.$oid,
          name: item?.name,
          slug: item?.slug,
        }));

        setListAgents([
          ...(publicResponse?.data[0]?.map((item: any) => ({
            id: item?._id?.$oid,
            name: item?.name,
            slug: item?.slug,
            image:
              item?.icon ||
              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s",
          })) || []),
          ...(privateResponse?.data[0]?.map((item: any) => ({
            id: item?._id?.$oid,
            name: item?.name,
            slug: item?.slug,
            image:
              item?.icon ||
              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s",
          })) || []),
        ]);
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to fetch agents");
    } finally {
    }
  };
  useEffect(() => {
    (async () => {
      try {
        if (!getCookie("userId") && !userId) {
          deleteCookie("rocSid");
          deleteCookie("res-ai-session");
          !isTeamsInterface && router.push("/");
        }

        const chats = await serverFetch(
          `/query-records`,
          {
            documentQueries: [
              {
                collectionName: "chat",
                query: {
                  slug: chatSlug,
                },
              },
            ],
          },
          {
            cache: "no-store",
          },
        );

        const chatId = chats?.data?.[0][0]?.["_id"]?.["$oid"];
        setChatId(chatId);
        setChatConfig(chats?.data?.[0][0]);
        const response = await serverFetch(
          `/query-records`,
          {
            documentQueries: [
              {
                collectionName: "session",
                query: {

                  userId: userId ? userId : getCookie("userId"),
                },
                options: {
                  sortBy: {
                    startedAt: "DESC",
                  },
                  limit: 1000,
                  populate: [{ path: "chatId", from: "chat" }, { path: "agents", from: "agentConfig" }],
                },
              },
            ],
          },
          {
            cache: "no-store",
          },
        );

        const allConversations = await Promise.all(
          response?.data?.[0]?.map(async (session: any) => {
            const messages: Message[] = [];

            return {
              id: session._id?.["$oid"],
              title: session?.title,
              description: session?.description,
              timestamp:
                session?.startedAt.$date && new Date(session?.startedAt.$date),
              messageCount: 2,
              messages,
              chat: session?.chatId,
              selectedAgents: session?.agents?.map((agent: any) => ({
                id: agent._id?.$oid,
                name: agent.name,
                slug: agent.slug,
                image: agent.icon,
              })) || [], // ✅ Extract agents
            };
          }) || [],
        );

        setConversations((prev) => {
          const existingIds = prev.map((conv) => conv.id);
          const newConversations = allConversations.filter(
            (conv) => !existingIds.includes(conv.id),
          );
          return [...prev, ...newConversations];
        });

        setIsInitialLoading(false);
        const authResponse = await authCheck();
        if (!authResponse?.data?.me?.id) {
          !isTeamsInterface && router.push("/");
          return;
        }
        console.log("AUTH CHECK RESPONSE", authResponse);
        setAuthCheckData(authResponse?.data?.me);
        await getAllAgents(authResponse);
      } catch (error: any) {
        console.error(error?.message);
      } finally {
        setIsInitialLoading(false);
        setAuthLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const newConversation: Conversation = {
      id: "NEW",
      title: "New Conversation",
      description: "New conversation started",
      timestamp: new Date(),
      messageCount: 0,
      messages: [],
      chat: chatConfig,
    };

    // setConversations([newConversation]);


    const urlConversationId = searchParams.get("conversationId");
    const storedConversationId = sessionStorage.getItem("activeConversationId");

    if (!urlConversationId) {
      if (storedConversationId) {

        setCurrentConversationId(storedConversationId);
        setConversationCreated(false);
      } else {
        newChatInstanceIdRef.current = Date.now();
        setCurrentConversationId("NEW");
        setMessages([]);
        setConversationCreated(true);
      }
    }
  }, []);

  useEffect(() => {
    console.log("Current Conversation ID changed:", currentConversationId);
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === "NEW" ? { ...conv, chat: chatConfig } : conv,
      ),
    );
  }, [chatConfig]);

  useEffect(() => {
    if (currentConversationId && currentConversationId !== "NEW") {
      const conv = conversations.find((c) => c.id === currentConversationId);
      if (conv?.chat && chatConfig?._id?.["$oid"] !== conv.chat._id?.["$oid"]) {
        setChatConfig(conv.chat);
      }
    }
  }, [currentConversationId, conversations]);

  useEffect(() => {
    if (currentConversationId) {
      if (currentConversationId === "NEW") {
        sessionStorage.removeItem("activeConversationId");
      } else {
        sessionStorage.setItem("activeConversationId", currentConversationId);
      }
    }
  }, [currentConversationId]);

  useEffect(() => {
    currentConversationIdRef.current = currentConversationId;
  }, [currentConversationId]);


  useEffect(() => {
    const conversationId = searchParams.get("conversationId");
    if (conversationId) {
      if (currentConversationId !== conversationId) {
        console.log(`conversation-----------: ${conversationId}`);
        setCurrentConversationId(conversationId);
        setConversationCreated(false);

        //Clear the conversationId from the URL after using it
        const newSearchParams = new URLSearchParams(searchParams.toString());
        newSearchParams.delete("conversationId");
        router.replace(`${window.location.pathname}?${newSearchParams.toString()}`, { scroll: false });

      }
    }
  }, [searchParams, currentConversationId, router]);

  const getSingleConversationMessages = async (sessionId: string) => {
    const conv = conversations.find((c) => c.id === sessionId);
    if (conv?._hasFetched || (conv?.messages?.length ?? 0) > 0) {
      const cachedMessages = conv?.messages || [];
      setMessages(cachedMessages);
      if (conv?.chat) {
        setChatConfig(conv.chat);
      }
      return;
    }

    setConversationLoading(true);
    const chat = conv?.chat;
    if (chat) {
      setChatConfig(chat);
    }
    setInputValue("Loading previous messages...");
    const interactions = await serverFetch(
      "/query-records",
      {
        documentQueries: [
          {
            collectionName: "agentInteractions",
            query: {
              session: sessionId,
            },
            options: {
              populate: [
                {
                  path: "feedbackId",
                  from: "llm_response_feedback",
                },
              ],
            },
          },
        ],
      },
      {
        cache: "no-store",
      }
    );

    const messages: Message[] = [];

    interactions.data[0]?.forEach((interaction: any, index: number) => {
      messages.push({
        id: interaction._id?.["$oid"] + "user",
        content: interaction.userMessage,
        role: "user",
        timestamp: interaction.timeStamp && new Date(interaction.timeStamp),
        customeMessage: index > 0 && interactions.data[0]?.[index - 1]?.functionsResults?.some((fr: any) => fr.skill_id?.endsWith("HITLConfig")) ? "Please proceed and submit the provided details." : undefined,
      });
      messages.push({
        id: interaction._id?.["$oid"] + "agent",
        content: interaction.agentResponse,
        role: "assistant",
        timestamp: interaction.timeStamp && new Date(interaction.timeStamp),
        guardRailsReason: interaction?.guardRailsReason,
        functionsResults: interaction?.functionsResults,
        predictedNextQuestions: interaction?.predictedNextQuestions,
        feedback: interaction.feedbackId
          ? {
            type: interaction.feedbackId.type,
            comment: interaction.feedbackId.comment,
          }
          : undefined,
        customeMessage: (() => {
          if (!index || index <= 1) return undefined;

          const targetMsg = interactions?.data?.[0]?.[index - 2];
          if (!targetMsg?.functionsResults) return undefined;

          // Check if HITLConfig exists
          const hasFetchHITL = targetMsg.functionsResults.some(
            (fr: any) => fr.skill_id?.endsWith("HITLConfig")
          );

          if (!hasFetchHITL) return undefined;

          try {
            // Get the matching HITL record
            const hitlResult = targetMsg.functionsResults.find(
              (fr: any) => fr.skill_id?.endsWith("HITLConfig")
            );

            const parsed = hitlResult?.result ? JSON.parse(hitlResult?.result) : null;

            // Return postMessage first, fallback to preMessage
            return parsed?.postMessage || undefined;
          } catch {
            return undefined;
          }
        })(),
      });
    });
    console.log("interaction.feedback", interactions.feedback);

    setMessages(messages);
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === sessionId) {
          return {
            ...conv,
            messages,
            description: messages[messages.length - 1]?.content || "",
            timestamp: messages[messages.length - 1]?.timestamp || new Date(),
            messageCount: messages.length,
            _hasFetched: true,
          };
        }
        return conv;
      }),
    );
    setConversationLoading(false);
    setInputValue("");
  };
  useEffect(() => {
    if (
      currentConversationId &&
      currentConversationId !== "NEW" &&
      !currentConversationId.startsWith("TMP_") &&
      !converstioncreated
    ) {
      const conv = conversations.find((c) => c.id === currentConversationId);
      if (conv?.selectedAgents) {
        setSelectedAgents(conv.selectedAgents);
      }
      getSingleConversationMessages(currentConversationId);
    }
  }, [currentConversationId, conversations]);
  const updateCurrentConversation = (
    newMessages: Message[],
    conversationId?: string | null,
  ) => {
    const targetConversationId = conversationId || currentConversationId;
    if (!targetConversationId) return;

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === targetConversationId) {
          const description = newMessages[newMessages.length - 1];
          return {
            ...conv,
            title:
              newMessages.length === 1
                ? generateConversationTitle(newMessages[0].content)
                : conv.title,
            description: description
              ? description?.content?.substring(0, 100)
              : conv?.description,
            timestamp: new Date(),
            messageCount: newMessages.length,
            messages: newMessages,
          };
        }
        return conv;
      }),
    );
  };
  const handleSend = async (messageContent?: string, isHITAL?: boolean) => {
    const contentToSend = messageContent || inputValue.trim();
    if ((!contentToSend && selectedFiles.length === 0) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content:
        contentToSend ||
        (selectedFiles.length > 0
          ? `[${selectedFiles.length} file(s) attached]`
          : ""),
      role: "user",
      timestamp: new Date(),
      customeMessage: isHITAL ? "Please proceed and submit the provided details." : undefined,
      files: selectedFiles.length > 0 ? [...selectedFiles] : undefined,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);

    const isOriginallyNew = currentConversationId === "NEW";
    let targetConversationId = currentConversationId;
    let tempId: string | undefined;

    if (isOriginallyNew) {
      tempId = `TMP_${Date.now()}`;
      targetConversationId = tempId;
      setConversations((prev) => prev.map(c => c.id === "NEW" ? { ...c, id: targetConversationId! } : c));
      setCurrentConversationId(targetConversationId!);
    }

    // Update the conversation state with the user message right away so it persists if the user switches chats
    updateCurrentConversation(newMessages, targetConversationId);

    // Add this conversation to the typing active set
    setActiveTypingConversations(prev => {
      const newSet = new Set(prev);
      newSet.add(targetConversationId!);
      return newSet;
    });

    const originalNewChatInstance = newChatInstanceIdRef.current;

    const inputContent = contentToSend;
    setInputValue("");
    setSelectedFiles([]);
    setShowFileUpload(false);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      let response: any =
        "I'm VgenAI, your intelligent assistant. How can I help you today?";

      if (onSendMessage) {
        response = await onSendMessage(inputContent, userMessage.files, targetConversationId);
        // Check if user is still on the same chat where this message was initiated
        const userIsStillOnSameChat =
          (isOriginallyNew
            ? currentConversationIdRef.current === targetConversationId || currentConversationIdRef.current === response._activeConversationId
            : currentConversationIdRef.current === targetConversationId);

        // Only redirect to the newly created session if user hasn't navigated away
        if (
          isOriginallyNew &&
          userIsStillOnSameChat &&
          response._activeConversationId
        ) {
          setCurrentConversationId(response._activeConversationId);
        }
      }
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response?.agentResponse,
        role: "assistant",
        timestamp: new Date(),
        guardRailsReason: response?.guardRailsReason,
        functionsResults: response?.functionsResults,
        predictedNextQuestions: response?.predictedNextQuestions,
        customeMessage: isHITAL ? (() => {
          const index = messages?.length > 1 ? messages.length - 2 : null;
          if (index === null) return undefined;

          const targetMsg = messages[index];
          if (!targetMsg?.functionsResults) return undefined;

          const hasFetchHITL = targetMsg.functionsResults.some(
            (fr: any) => fr.skill_id?.endsWith("HITLConfig")
          );

          if (!hasFetchHITL) return undefined;

          try {
            const hitlResult = targetMsg.functionsResults.find(
              (fr: any) => fr.skill_id?.endsWith("HITLConfig")
            );

            const parsed = hitlResult?.result ? JSON.parse(hitlResult?.result) : null;
            return parsed?.postMessage || undefined;
          } catch {
            return undefined;
          }
        })() : undefined,
      };
      if (
        response?.functionsResults?.length &&
        response?.functionsResults.some(
          (result: FunctionResult) => result.skill_id?.endsWith("FetchHITLConfig"),
        )
      ) {
        setIsAdaptiveCard(true);
        setShowAdaptiveCard((prev) => ({ ...prev, [response?.["_id"]["$oid"]]: true }));
      }
      const activeConvId = response?._activeConversationId || targetConversationId;

      const finalMessages = [...newMessages, assistantMessage];

      const userIsStillOnSameChat =
        (isOriginallyNew
          ? currentConversationIdRef.current === targetConversationId || currentConversationIdRef.current === activeConvId
          : currentConversationIdRef.current === targetConversationId);

      // Only update local messages array if the user is still looking at this chat
      if (userIsStillOnSameChat) {
        setMessages(finalMessages);
      }

      updateCurrentConversation(finalMessages, activeConvId);

      // Remove this conversation from the active typing set
      setActiveTypingConversations(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetConversationId!);
        if (targetConversationId !== activeConvId && activeConvId) {
          newSet.delete(activeConvId);
        }
        return newSet;
      });

      if (isOriginallyNew || converstioncreated) {
        setConversationCreated(false);
      }
    } catch (error) {
      setActiveTypingConversations(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetConversationId!);
        return newSet;
      });

      const errorText = error instanceof Error ? error.message : "Sorry, I encountered an error. Please try again.";
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: `${errorText}`,
        role: "assistant",
        timestamp: new Date(),
      };
      const finalMessages = [...newMessages, errorMessage];

      const userIsStillOnSameChat =
        (isOriginallyNew
          ? currentConversationIdRef.current === targetConversationId
          : currentConversationIdRef.current === targetConversationId);

      if (userIsStillOnSameChat) {
        setMessages(finalMessages);
      }
      updateCurrentConversation(finalMessages, targetConversationId);
      console.error("Chat error:", error);
    }
  };

  useEffect(() => {
    console.log(messages, "messages updated");
  }, [messages]);

  const onSendMessage = async (question: string, files?: File[], overrideId?: string | null) => {
    try {
      console.log(currentConversationId, "currentConversationId");
      let activeConversationId = overrideId || currentConversationId;

      if (activeConversationId === "NEW" || activeConversationId?.startsWith("TMP_")) {
        const newConversation = await handleNewConversation(question, activeConversationId);
        if (newConversation?.id) {
          activeConversationId = newConversation.id;
        } else {
          // stop if conversation creation failed
          throw new Error("Failed to create new conversation");
        }
      }
      const userMsg = await serverFetch(
        `/chat/${chatConfig?._id?.["$oid"]}/session/${activeConversationId}/${chatConfig?.slug == "general-assistant" ? "general-chat" : "ask"}`,
        {
          question,
          agents: selectedAgents?.map((item) => item?.id),
        },
        {
          cache: "no-store",
        },
      );

      if (!userMsg?.data) {
        throw new Error("No response received from the server");
      }

      if (overrideId?.startsWith("TMP_") || currentConversationId === "NEW") {
        const updatedTitle = generateConversationTitle(question);
        const updatedDescription =
          userMsg?.data?.agentResponse?.substring(0, 100) || "Chat conversation";
        setConversations((prev) =>
          prev.map((item) =>
            item.id === activeConversationId
              ? {
                ...item,
                title: updatedTitle,
                description: updatedDescription,
              }
              : item,
          ),
        );

        // Update in database
        serverFetch(
          `/update-record`,
          {
            collectionName: "session",
            recordId: activeConversationId,
            document: {
              title: updatedTitle,
              description: updatedDescription,
            },
          },
          {
            cache: "no-store",
          },
        );
      }
      return { ...userMsg?.data, _activeConversationId: activeConversationId };
    } catch (error) {
      console.error("onSendMessage error:", error);
      throw error;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);

    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = "auto";
    const newHeight = Math.min(textarea.scrollHeight, 120);
    textarea.style.height = `${newHeight}px`;
  };

  const handleNewConversation = async (question: string, tempIdToReplace: string) => {
    setIsCreatingSession(true);
    try {
      const response = await serverFetch(
        "/create-record",
        {
          collectionName: "session",
          payload: {
            chatId: chatConfig?._id?.["$oid"],
            user: {
              name: getCookie("username"),
              email: getCookie("rocEmail"),
            },
            userId: userId ? userId : getCookie("userId"),
            startedAt: {
              $date: new Date().toISOString(),
            },
            endedAt: null,
            status: "active",
            sessionMetadata: {
              device: "web",
              location: "Hyderabad, India",
              ipAddress: "203.0.113.42",
            },
            title: question,
            description: "New Chat Conversation",
            isPrivate: isActive, // Add private flag
            agents: selectedAgents.map(agent => agent.id),
          },
        },
        {
          cache: "no-store",
        },
      );

      // Don't create userMessage here - it should be handled by handleSend
      const newConversation: Conversation = {
        id: response.data["_id"]?.["$oid"],
        title: question,
        description: "New Chat Conversation", // Match the check condition
        timestamp: new Date(),
        messageCount: 0, // Start with 0, handleSend will update this
        messages: [], // Start empty, handleSend will add messages
        chat: chatConfig,
        selectedAgents: selectedAgents,
      };

      // setConversations((prev) =>
      //   prev.map((item) => (item.id === "NEW" ? newConversation : item)),
      // );
      const conversationId = response.data["_id"]?.["$oid"];

      setConversations((prev) => {
        const hasTarget = prev.some((item) => item.id === tempIdToReplace);
        console.log(hasTarget, "hasTarget");

        if (hasTarget) {
          // Check and update localStorage key
          const newData = localStorage.getItem("NEW");
          if (newData && tempIdToReplace === "NEW") {
            localStorage.setItem(conversationId, newData);
            localStorage.removeItem("NEW");
          }
          // Replace the target conversation in state
          return prev.map((item) =>
            item.id === tempIdToReplace
              ? {
                ...item,
                id: conversationId,
                title: question,
                description: "New Chat Conversation",
                timestamp: new Date(),
                // DO NOT overwrite messageCount and messages to preserve optimistic state
                chat: chatConfig,
                selectedAgents: selectedAgents,
              }
              : item,
          );
        }

        // If target not found, prepend the new conversation
        return [{
          id: conversationId,
          title: question,
          description: "New Chat Conversation",
          timestamp: new Date(),
          messageCount: 0,
          messages: [],
          chat: chatConfig,
          selectedAgents: selectedAgents,
        }, ...prev];
      });

      // Transfer typing state from temp ID to new distinct DB ID
      setActiveTypingConversations(prev => {
        const newSet = new Set(prev);
        if (newSet.has(tempIdToReplace)) {
          newSet.delete(tempIdToReplace);
          newSet.add(conversationId);
        }
        return newSet;
      });

      if (currentConversationIdRef.current === tempIdToReplace) {
        const newSearchParams = new URLSearchParams(searchParams.toString());
        newSearchParams.set("conversationId", conversationId);
        router.replace(`${window.location.pathname}?${newSearchParams.toString()}`, { scroll: false });
      }

      // setCurrentConversationId(newConversation.id);
      setIsSidebarOpen(false);
      setConversationCreated(false); // Reset the flag
      return newConversation;
    } catch (error) {
      toast.error("Failed to create new session");
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleSelectConversation = (id: string) => {
    if (id === "NEW") {
      const newSearchParams = new URLSearchParams(searchParams.toString());
      newSearchParams.delete("conversationId");
      router.replace(`${window.location.pathname}?${newSearchParams.toString()}`, { scroll: false });

      newChatInstanceIdRef.current = Date.now();
      setCurrentConversationId("NEW");
      setMessages([]);
      setConversationCreated(true);
      setChatConfig(chatConfig || {});
    } else if (id.startsWith("TMP_")) {
      const newSearchParams = new URLSearchParams(searchParams.toString());
      newSearchParams.delete("conversationId");
      router.replace(`${window.location.pathname}?${newSearchParams.toString()}`, { scroll: false });

      setCurrentConversationId(id);
      setConversationCreated(false);
    } else {
      const newSearchParams = new URLSearchParams(searchParams.toString());
      newSearchParams.set("conversationId", id);
      router.replace(`${window.location.pathname}?${newSearchParams.toString()}`, { scroll: false });
    }
    setIsSidebarOpen(false);
  };

  const handleDeleteConversation = async (id: string) => {
    if (id === "NEW") return;
    setIsDeletingSession(true);
    try {
      const response = await serverFetch(
        "/delete-record",
        {
          collectionName: "session",
          recordId: id,
        },
        {
          cache: "no-store",
        },
      );
      if (response.data) {
        setConversations((prev) => prev.filter((c) => c.id !== id));
        if (currentConversationId === id) {
          const remaining = conversations.filter((c) => c.id !== id);
          const nonNewConversations = remaining.filter((c) => c.id !== "NEW");

          if (nonNewConversations.length > 0) {
            handleSelectConversation(nonNewConversations[0].id);
          } else {
            // If only NEW conversation remains or no conversations, select NEW
            const newConv = remaining.find((c) => c.id === "NEW");
            if (newConv) {
              newChatInstanceIdRef.current = Date.now();
              setCurrentConversationId("NEW");
              setMessages([]);
            } else {
              creatingDummyConversation();
            }
          }
        }
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to delete session");
    } finally {
      setIsDeletingSession(false);
    }
  };

  const handleRenameConversation = async (id: string, title: string) => {
    if (!id || id === "NEW") return;

    try {
      await serverFetch(
        "/update-record",
        {
          collectionName: "session",
          recordId: id,
          document: {
            title: title,
          },
        },
        {
          cache: "no-store",
        }
      );
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === id
            ? {
              ...conv,
              title,
            }
            : conv
        )
      );

      toast.success("Conversation renamed");
    } catch (error) {
      toast.error("Failed to rename conversation");
    }
  };


  const handleCopyMessage = (messageId: string) => {
    // Copy logic handled in MessageActions component
  };

  const handleDeleteMessage = (messageId: string) => {
    const newMessages = messages.filter((m) => m.id !== messageId);
    setMessages(newMessages);
    updateCurrentConversation(newMessages);
    toast.success("Message deleted");
  };

  const handleEditMessage = (messageId: string, newContent: string) => {
    const newMessages = messages.map((m) =>
      m.id === messageId ? { ...m, content: newContent } : m,
    );
    setMessages(newMessages);
    updateCurrentConversation(newMessages);
  };

  const handleRegenerateMessage = async (messageId: string) => {
    const messageIndex = messages.findIndex((m) => m.id === messageId);
    if (messageIndex === -1) return;

    const previousUserMessage = messages[messageIndex - 1];
    if (!previousUserMessage || previousUserMessage.role !== "user") return;

    setActiveTypingConversations(prev => {
      const newSet = new Set(prev);
      if (currentConversationId) newSet.add(currentConversationId);
      return newSet;
    });

    try {
      let response =
        "I'm VgenAI, your intelligent assistant. How can I help you today?";

      if (onSendMessage) {
        response = await onSendMessage(
          previousUserMessage.content,
          previousUserMessage.files,
        );
      }

      setTimeout(() => {
        const newMessages = messages.map((m) =>
          m.id === messageId
            ? { ...m, content: response, timestamp: new Date() }
            : m,
        );
        setMessages(newMessages);
        updateCurrentConversation(newMessages);
        setActiveTypingConversations(prev => {
          const newSet = new Set(prev);
          if (currentConversationId) newSet.delete(currentConversationId);
          return newSet;
        });
      }, 1000);
    } catch (error) {
      setActiveTypingConversations(prev => {
        const newSet = new Set(prev);
        if (currentConversationId) newSet.delete(currentConversationId);
        return newSet;
      });
      const errorText = error instanceof Error ? error.message : "Failed to regenerate response";
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        content: `${errorText}asdf`,
        role: "assistant",
        timestamp: new Date(),
      };
      const finalMessages = [...messages, errorMessage];
      setMessages(finalMessages);
      updateCurrentConversation(finalMessages);
      console.error("Regenerate error:", error);
    }
  };

  const handleExportChat = () => {
    const currentConversation = conversations.find(
      (c) => c.id === currentConversationId,
    );
    if (!currentConversation) return;

    const exportData = {
      title: currentConversation.title,
      timestamp: currentConversation.timestamp,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
      })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentConversation.title.replace(/[^a-z0-9]/gi, "_")}_chat.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("Chat exported successfully!");
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
  useEffect(() => {
    console.log(listAgents, "list agents");
  }, [listAgents]);

  const handleStartRecording = async (inputValue: string) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        const base64Audio = await convertToBase64(audioBlob);
        const audioText = await sendAudioToAPI(base64Audio);
        setInputValue(`${inputValue} ${audioText}`);

        // Clean up after task is done
        cleanupRecording();
      };

      mediaRecorder.start();
      setIsRecording(true);
      setInputValue("Recording....");
    } catch (err) {
      setInputValue("");
      console.error("Microphone access denied or not supported", err);
    }
  };
  useEffect(() => {
    if (
      textareaRef.current &&
      (currentConversationId ? !activeTypingConversations.has(currentConversationId) : true) &&
      !isRecording &&
      !recordingRes &&
      !conversationLoading
    ) {
      textareaRef.current.focus();
    }
  }, [
    currentConversationId,
    activeTypingConversations,
    isRecording,
    recordingRes,
    conversationLoading,
  ]);
  const cleanupRecording = () => {
    // Stop all audio tracks to release microphone
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      audioStreamRef.current = null;
    }

    // Clean up MediaRecorder
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current = null;
    }

    // Reset state
    setIsRecording(false);
    audioChunksRef.current = [];
  };

  const handleStopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    }
    setInputValue("Loading...");
  };

  const convertToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  };
  const sendAudioToAPI = async (audiobase64: string) => {
    setRecordingRes(true);

    const audioMsg = await serverFetch(
      `/voice-text`,
      {
        audio: audiobase64,
      },
      {
        cache: "no-store",
      },
    );
    console.log(audioMsg, "hbb");
    if (audioMsg?.data) {
      setRecordingRes(false);

      return audioMsg?.data?.transcription?.text;
    } else {
      setRecordingRes(false);

      setInputValue("");
    }
  };
  const creatingDummyConversation = (
    chatOverride?: any,
    initialAgents?: any[],
  ) => {
    const activeChat = chatOverride || chatConfig;
    if (chatOverride) {
      setChatConfig(chatOverride);
    }
    // Always set selected agents if provided, or default to empty
    const agents = initialAgents || [];
    setSelectedAgents(agents);

    // Seed localStorage so AddAgntsPopup hydrates correctly
    if (agents.length > 0) {
      localStorage.setItem("NEW", JSON.stringify(agents));
    } else {
      localStorage.removeItem("NEW");
    }

    const newConversation: Conversation = {
      id: "NEW",
      title: "New Conversation",
      description: "New conversation started",
      timestamp: new Date(),
      messageCount: 0,
      messages: [],
      chat: activeChat,
      selectedAgents: agents,
    };

    setConversations((prev) => {
      // Remove existing NEW if any, and prepend the fresh one
      const others = prev.filter((c) => c.id !== "NEW");
      return [newConversation, ...others];
    });

    setMessages([]);
    newChatInstanceIdRef.current = Date.now();
    setCurrentConversationId("NEW");
    setConversationCreated(true);

  };
  const TypingIndicator = () => (
    // <div className="flex items-center space-x-2 text-primary-medium">
    //   <span className="text-sm text-primary-dark/70">Hold on... ResAI is working its magic</span>

    //   <div className="flex space-x-1">
    //     <div
    //       className="h-2 w-2 animate-bounce rounded-full bg-primary-medium"
    //       style={{ animationDelay: "0ms" }}
    //     />
    //     <div
    //       className="h-2 w-2 animate-bounce rounded-full bg-primary-medium"
    //       style={{ animationDelay: "150ms" }}
    //     />
    //     <div
    //       className="h-2 w-2 animate-bounce rounded-full bg-primary-medium"
    //       style={{ animationDelay: "300ms" }}
    //     />
    //   </div>
    // </div>
    <LoaderFive text="Please wait... VgenAI is working..." />
  );
  // console.log(isRecording ,recordingRes,"dekjhbfubw")
  // if (isInitialLoading)
  //   return (
  //     <Loader
  //       fullScreen={true}
  //       variant={"spinner"}
  //       size="lg"
  //       text="Rewiring your previous thoughts..."
  //     />
  //   );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const ToggleButton = () => (
    <div
      onClick={() => setDarkMode(!darkMode)}
      className="flex cursor-pointer items-center justify-center rounded-md border border-gray-200 bg-transparent p-2 transition-all duration-300 dark:border-[#313131]"
    >
      {darkMode ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 rotate-0 transform text-[#181818] transition-all duration-300"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 rotate-0 transform text-[#482086] transition-all duration-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m8.485-8.485h-1M4.515 12h-1m15.364-4.95l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z"
          />
        </svg>
      )}
    </div>
  );
  const handleAutoAgentSelect = (agent: ListAgents) => {
    // Check if we are currently in General Assistant mode
    const isGeneralAssistantMode = chatConfig?.slug === "general-assistant";

    if (!isGeneralAssistantMode) {
      // CASE 1: Switching FROM a specialized assistant (e.g. HR) TO an agent
      // We must RESET to General Assistant + New Chat + Single Selection (or just this agent)
      const generalAssistant = chatAssistants.find(
        (a) => a.slug === "general-assistant",
      );

      if (generalAssistant) {
        setChatConfig(generalAssistant);
        const newSelectedAgents = [
          {
            id: agent.id,
            name: agent.name,
            slug: agent.slug,
            image: agent.image,
          },
        ];
        setSelectedAgents(newSelectedAgents);

        // Reset conversation state
        setConversationCreated(true);
        setConversations((prev) => prev.filter((c) => c.id !== "NEW"));
        newChatInstanceIdRef.current = Date.now();
        setCurrentConversationId("NEW");
        setMessages([]);

        // Initialize new conversation with general assistant and selected agent
        creatingDummyConversation(generalAssistant, newSelectedAgents);
        setShowAutoMenu(false); // Close menu on mode switch
        return;
      }
    }

    // CASE 2: Already in General Assistant mode
    // Standard Toggle behavior (Multi-select) - match popup behavior
    setSelectedAgents((prev) => {
      const exists = prev.some((a) => a.id === agent.id);

      if (exists) {
        return prev.filter((a) => a.id !== agent.id);
      }

      return [
        ...prev,
        {
          id: agent.id,
          name: agent.name,
          slug: agent.slug,
          image: agent.image,
        },
      ];
    });
    // Do NOT close menu to allow multiple selections
  };

  if (isInitialLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-[#0B0B14]">
        <img
          src="/assets/VGen Logo.gif"
          alt="VGen AI Logo Animation"
          className="mb-6 h-32 w-32 object-contain"
        />

        <p className="px-4 text-center text-lg font-medium text-gray-700 dark:text-white">
          Smart agents on the way...
        </p>
      </div>
    );
  }
  const submitFeedback = async ({
    messageId,
    feedbackType,
    feedback,
  }: {
    messageId: string;
    feedbackType: "LIKE" | "DISLIKE";
    feedback: string;
  }) => {
    await serverFetch(
      "/response-feedback",
      {
        userId: getCookie("userId") as string,
        email: getCookie("rocEmail") as string,
        responseId: messageId.match(/^[a-f0-9]{24}/)?.[0] || messageId,
        type: feedbackType,
        comment: feedback || "",
      },
      { cache: "no-store" }
    );
  };
  const isActiveTyping = currentConversationId ? activeTypingConversations.has(currentConversationId) : false;

  const isResponseGenerating = isActiveTyping || conversationLoading;

  return (
    <div className="to-primary-medium/10 flex h-screen overflow-hidden bg-gradient-to-br from-[#bab9ff]/5 dark:from-gray-900 dark:to-gray-800">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
            color: "white",
          },
        }}
      />

      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        conversations={conversations}
        currentConversationId={currentConversationId || undefined}
        onSelectConversation={handleSelectConversation}
        onNewConversation={creatingDummyConversation}
        onDeleteConversation={handleDeleteConversation}
        isCreatingSession={isCreatingSession}
        isDeletingSession={isDeletingSession}
        name={name}
        isInitialLoading={isInitialLoading}
        isDesktopOpen={isDesktopSidebarOpen}
        onToggleDesktop={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
        userRoles={userRoles}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        authLoading={authLoading}
        isTeamsInterface={teamRoles?.length > 0}
        authCheckData={authCheckData}
        setChatConfig={setChatConfig}
        setSelectedChatbotForNew={setSelectedChatbotForNew}
        onRenameConversation={handleRenameConversation}
      />

      {/* Main Chat Area */}
      <div className="relative flex flex-1 flex-col transition-all duration-300 ease-in-out">
        {/* Header */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-white backdrop-blur-sm lg:static">
          <div className="flex items-center justify-between bg-white px-4 py-3 dark:bg-[#212121]">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  if (window.innerWidth >= 1024) {
                    setIsDesktopSidebarOpen(true);
                  } else {
                    setIsSidebarOpen(true);
                  }
                }}
                className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>

              <div className="flex items-center space-x-3">
                {/* Green status dot */}
                <div className="h-3 w-3 rounded-full bg-green-500" />

                <div>
                  <h1 className="flex items-center gap-2 text-[12px] font-semibold text-gray-800 lg:text-[14px] dark:text-white">
                    {selectedAgents?.length > 0
                      ? selectedAgents.length > 2
                        ? `${selectedAgents[0].name}, ${selectedAgents[1].name} +${selectedAgents.length - 2}`
                        : selectedAgents.map((item) => item.name).join(", ")
                      : chatConfig?.name || "VGen AI General Assistant"}

                    {(isResponseGenerating || isInitialLoading) && (
                      <DotLoader />
                    )}
                  </h1>
                  <p className="text-[10px] text-gray-600 lg:text-[12px] dark:text-gray-300">
                    Online • {messages?.length} messages
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Dark/Light Mode Toggle */}
              {/* <div className="flex items-center space-x-2">
                <ToggleButton />
              </div> */}
              {/* <div
                onClick={() => {
                  const newState = !isActive;
                  setIsActive(newState);
                  // Reset to new conversation when toggling mode
                  setMessages([]);
                  setCurrentConversationId("NEW");
                  setConverstionCreated(false);

                  // Reset textarea height
                  if (textareaRef.current) {
                    textareaRef.current.style.height = 'auto';
                  }
                }}
                className={`
        flex items-center gap-3 cursor-pointer rounded-md px-4 py-2 transition-all
        ${isActive
                    ? "bg-red-100 text-red-700"
                    : "bg-green-100 text-green-700"
                  }
      `}
              >
                <div className="h-8 w-8 rounded-full flex items-center justify-center bg-white">
                  {isActive ? (
                    <Lock className="h-4 w-4" />
                  ) : (
                    <LockOpen className="h-4 w-4" />
                  )}
                </div>

                <span className="font-medium">
                  {isActive ? "Private" : "Public"}
                </span>
              </div> */}
              {/* {chatSlug == "general-assistant" &&
                selectedAgents?.length > 0 && (
                  <AnimatedTooltip
                    setIsOpen={setIsOpen}
                    items={selectedAgents}
                  />
                )} */}

              {/* Add Agent button */}
              {/* {chatSlug == "general-assistant" && !selectedAgents?.length && (
                <button
                  className=" flex cursor-pointer items-center justify-center text-sm dark:bg-gradient-to-r dark:from-[#482087] dark:to-[#311360] dark:hover:from-[#6b21a8] dark:hover:to-[#a78bfa] text-white px-3 py-1.5 rounded-md shadow-md hover:scale-105 transition-transform bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] hover:from-[#6b21a8] hover:to-[#a78bfa]"
                  onClick={() => setIsOpen(!isOpen)}
                >
                  Add Agent
                </button>
              )} */}

              {/* User Avatar / Menu */}
              {/* <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu((v) => !v)}
                  className="flex h-10 w-10 items-center justify-center rounded-full dark:bg-gradient-to-r dark:from-[#44248D] dark:to-[#6234C8] bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] hover:scale-105 transition-transform"
                >
                  <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-40 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-[#313131] dark:bg-[#303030] z-20">
                    <div className="py-1 text-sm text-gray-800 dark:text-white">
                      <button
                        onClick={() => {
                          if (userRoles?.includes("VGEN_AI_SUPER_ADMIN") || userRoles?.includes("VGEN_AI_ADMIN")) {
                            router.push(`${process.env.NEXT_PUBLIC_RES_AI_URL}/agent`);
                          }
                          else {
                            toast.error("You do not have access to Dashboard");
                          }
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <CogIcon className="h-4 w-4" />
                        <span>Dashboard</span>
                      </button>

                      <button
                        onClick={() => {
                          deleteCookie("res-ai-session", {
                            domain: process.env.NEXT_PUBLIC_RES_AI_URL?.split("/")[2].split(":")[0] || "",
                          });
                          toast.success("Logged out!");
                          router.replace('/');
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <LogOutIcon className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div> */}
            </div>
          </div>
        </div>

        {/* Messages Area - Updated with proper dark mode */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden bg-white px-4 py-10 pb-46 lg:pb-0 dark:bg-[#212121]"
        >
          <div className="mx-auto max-w-6xl space-y-4 mt-6 sm:mt-0 md:mt-6 lg:mt-0">
            {messages?.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center mt-6">
                <div className="mb-4 flex justify-center">
                  <Image
                    src={darkMode ? "/assets/Vlogo.png" : "/assets/WVlogo.png"}
                    alt="Vlogo"
                    width={60}
                    height={60}
                    className="object-contain transition-all duration-300"
                  />
                </div>

                <h1 className="mb-2 text-[20px] leading-[0.9] font-medium md:text-[30px] lg:text-[40px] dark:drop-shadow-[2px_4px_6px_rgba(0,0,0,0.8)]">
                  <span className="font-funnel bg-[#4C2899] bg-clip-text text-transparent dark:bg-[#AFAFAF]">
                    {welcomeText}
                  </span>
                </h1>
                <MarkdownRenderer
                  content={cleanDescription}
                  className=" max-w-lg text-[12px]"
                />



                {/* Prompt Cards Section - Updated for dark mode */}
                {cardsToRender.length > 0 && (
                  <div className="grid w-full max-w-xl gap-4 grid-cols-1 sm:grid-cols-2">
                    {cardsToRender.map((card, index) => (
                      <PromptCard
                        key={index}
                        title={card.title}
                        description={card.description}
                        onClick={() => handleSend(card.title)}
                      />
                    ))}
                  </div>
                )}


              </div>
            ) : (
              // Your existing messages rendering code...
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`group flex items-start space-x-3 ${message.role === "user"
                    ? "flex-row-reverse space-x-reverse"
                    : ""
                    }`}
                  onMouseEnter={() => setHoveredMessageId(message.id)}
                  onMouseLeave={() => setHoveredMessageId(null)}
                >
                  {/* Avatar */}
                  <div
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${message.role === "user"
                      ? "bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-gray-500 dark:to-gray-500"
                      : ""
                      }`}
                  >
                    {message.role === "user" ? (
                      <svg
                        className="h-4 w-4 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <Image
                        src={LOGO_DOT}
                        // width={90}
                        // height={50}
                        alt="logo"
                      // className="rounded-full"
                      />
                    )}
                  </div>

                  {/* Message */}
                  <div
                    className={`max-w-[85vw] sm:max-w-2xl min-w-0 ${message.role === "user" ? "text-right" : ""}`}
                  >
                    <div
                      className={`relative rounded-2xl px-4 py-3
    max-h-[520px] overflow-y-auto no-scrollbar ${message.role === "user"
                          ? "bg-[#7E43FF] dark:bg-[#303030] text-white text-sm md:text-base"
                          : (() => {
                            const hasFetchHITL = message.functionsResults?.some(
                              (result: FunctionResult) => result.skill_id?.endsWith("HITLConfig")
                            );
                            if (hasFetchHITL && isAdaptiveCard) {
                              try {
                                const functionResult = message.functionsResults?.find(
                                  (result: FunctionResult) => result.skill_id?.endsWith("HITLConfig")
                                );
                                const parsedResult = functionResult?.result ? JSON.parse(functionResult?.result) : null;
                                const hasPreOrPost = !!(parsedResult?.preMessage || parsedResult?.postMessage);
                                return hasPreOrPost ? "max-w-full" : "max-w-full border border-[#bab9ff]/30 bg-white dark:border-[#313131] dark:bg-[#303030]";
                              } catch (e) {
                                return "max-w-full border border-[#bab9ff]/30 bg-white dark:border-[#313131] dark:bg-[#303030]";
                              }
                            }
                            return "max-w-full border border-[#bab9ff]/30 bg-white dark:border-[#313131] dark:bg-[#303030]";
                          })()
                        }`}
                    >
                      {message.role === "assistant" &&
                        message?.guardRailsReason && (
                          <div
                            className="group absolute top-0 right-0 cursor-pointer"
                            title={message.guardRailsReason}
                          >
                            {/* Shield Icon */}
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="text-[#753EED]"><path d="M19 5a2 2 0 0 0-2 2v11" /><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /><path d="M7 13h10" /><path d="M7 9h10" /><path d="M9 5a2 2 0 0 0-2 2v11" /></svg>
                          </div>
                        )}
                      {message.role === "assistant" ? (
                        message.functionsResults?.some(
                          (result: FunctionResult) =>
                            result.skill_id?.endsWith("HITLConfig"),
                        ) ? (
                          isAdaptiveCard ? (
                            (() => {
                              try {
                                const functionResult = message.functionsResults?.find(
                                  (result: FunctionResult) =>
                                    result.skill_id?.endsWith("HITLConfig"),
                                );

                                const parsedResult = functionResult?.result ? JSON.parse(functionResult?.result) : null;
                                const preMessage = parsedResult?.preMessage;
                                const postMessage = parsedResult?.postMessage;
                                const hasPreOrPost = preMessage || postMessage;

                                const allHITLMessages = messages.filter(msg =>
                                  msg.role === "assistant" &&
                                  msg.functionsResults?.some((fr: any) => fr.skill_id?.endsWith("HITLConfig"))
                                );

                                const isLastHITL = allHITLMessages.length > 0 &&
                                  allHITLMessages[allHITLMessages.length - 1].id === message.id;
                                let loadingState = showAdaptiveCard[message.id] === undefined;
                                if (!showAdaptiveCard[message.id] && isLastHITL) {
                                  setTimeout(() => {
                                    const newState: { [key: string]: boolean } = {};
                                    allHITLMessages.forEach(msg => {
                                      newState[msg.id] = msg.id === message.id;
                                    });
                                    setShowAdaptiveCard(newState);
                                    loadingState = false
                                  }, 1000);
                                }
                                return (
                                  <div className="space-y-3">
                                    {preMessage && showAdaptiveCard[message.id] ? (
                                      <div className="rounded-2xl px-4 pt-3  max-w-full border border-[#bab9ff]/30 bg-white dark:border-[#313131] dark:bg-[#303030]">
                                        <MarkdownRenderer
                                          content={preMessage}
                                          className="text-sm text-[#4800b6] dark:text-gray-200 mb-0"
                                        />
                                      </div>
                                    ) : (
                                      <div className="rounded-2xl px-4 pt-3  max-w-full border border-[#bab9ff]/30 bg-white dark:border-[#313131] dark:bg-[#303030]">
                                        <MarkdownRenderer
                                          content={postMessage}
                                          className="text-sm text-[#4800b6] dark:text-gray-200 mb-0"
                                        />
                                      </div>
                                    )}

                                    {showAdaptiveCard[message.id] ? (
                                      <div className="rounded-2xl border border-[#7a58ff]/30 bg-white p-4 shadow-sm dark:border-[#7a58ff]/40 dark:bg-[#303030]">
                                        <AdaptiveCardRenderer
                                          config={(() => {
                                            try {
                                              const hitlFunctionResult = message.functionsResults?.find(
                                                (result: FunctionResult) => result.skill_id?.endsWith("HITLConfig")
                                              );

                                              if (!hitlFunctionResult?.result) {
                                                return {};
                                              }

                                              const parsedResult =
                                                hitlFunctionResult.result ? JSON.parse(hitlFunctionResult.result) : null;
                                              console.log("parsedResult", parsedResult?.config, parsedResult);
                                              if (!parsedResult?.config) {
                                                return {};
                                              }

                                              return JSON.parse(parsedResult.config);
                                            } catch (error) {
                                              console.error(
                                                "Error parsing adaptive card config:",
                                                error,
                                              );
                                              return {};
                                            }
                                          })()}
                                          setIsAdaptiveCard={setIsAdaptiveCard}
                                          handleSend={handleSend}
                                          setInputValue={setInputValue}
                                          messageId={message.id}
                                          setShowAdaptiveCard={setShowAdaptiveCard}
                                        />
                                      </div>
                                    ) : (!showAdaptiveCard[message.id] && !loadingState) ? null : (
                                      <div className="flex items-center space-x-1 py-2">
                                        <span className="text-sm text-[#4800b6]/70 dark:text-gray-400">Loading</span>
                                        <span className="flex space-x-1">
                                          <span className="animate-bounce text-[#4800b6]/70 dark:text-gray-400" style={{ animationDelay: "0ms" }}>.</span>
                                          <span className="animate-bounce text-[#4800b6]/70 dark:text-gray-400" style={{ animationDelay: "150ms" }}>.</span>
                                          <span className="animate-bounce text-[#4800b6]/70 dark:text-gray-400" style={{ animationDelay: "300ms" }}>.</span>
                                        </span>
                                      </div>
                                    )}


                                  </div>
                                );
                              } catch (error) {
                                return null;
                              }
                            })()
                          ) : (
                            (() => {
                              try {
                                const functionResult = message.functionsResults?.find(
                                  (result: FunctionResult) =>
                                    result.skill_id?.endsWith("HITLConfig"),
                                );
                                const parsedResult = functionResult?.result ? JSON.parse(functionResult?.result) : null;
                                const preMessage = parsedResult?.preMessage;
                                const postMessage = parsedResult?.postMessage;


                                return (
                                  <MarkdownRenderer
                                    content={postMessage || "Captured the input data, thank you for filling out the form."}
                                    className="text-[#4800b6] dark:text-gray-200"
                                  />
                                );
                              } catch (error) {
                                return (
                                  <MarkdownRenderer
                                    content="Captured the input data, thank you for filling out the form."
                                    className="text-[#4800b6] dark:text-gray-200"
                                  />
                                );
                              }
                            })()
                          )
                        ) : (
                          <MarkdownRenderer
                            content={message?.customeMessage || message.content}

                            className="text-gray-800 dark:text-gray-200 break-words whitespace-normal"
                          />
                        )
                      ) : (
                        <p className="w-full text-start break-words whitespace-pre-wrap text-sm md:text-base">
                          {message?.customeMessage || message.content}
                        </p>
                      )}
                      {message.files && message.files.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {message.files.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center space-x-2 rounded-lg bg-black p-2"
                            >
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                                />
                              </svg>
                              <span className="text-sm">{file.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-1 flex items-center justify-between">
                      {/* Time */}
                      <div
                        className={`text-primary-dark/50 text-xs dark:text-gray-400 ${message.role === "user" ? "text-right" : ""
                          }`}
                      >
                        {formatTime(message.timestamp)}
                      </div>

                      <div className="flex items-center gap-2">
                        {message.role === "assistant" && hoveredMessageId === message.id && !isResponseGenerating && (
                          <div className="flex items-center gap-3 text-gray-400">
                            {/* Like */}
                            <button
                              onClick={() => {
                                setActiveFeedbackMessageId(message.id);
                                setActiveFeedbackType("LIKE");
                                setShowFeedbackModal(true);
                              }}
                              className={`transition cursor-pointer hover:text-[#7D3AED] ${message.feedback?.type === "LIKE" ? "text-[#7D3AED]" : ""
                                }`}
                            >
                              <ThumbsUp size={14} />
                            </button>

                            {/* Dislike */}
                            <button
                              onClick={() => {
                                setActiveFeedbackMessageId(message.id);
                                setActiveFeedbackType("DISLIKE");
                                setShowFeedbackModal(true);
                              }}
                              className={`transition cursor-pointer hover:text-red-500 ${message.feedback?.type === "DISLIKE" ? "text-red-500" : ""
                                }`}
                            >
                              <ThumbsDown size={14} />
                            </button>

                            {showFeedbackModal && (
                              <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40">
                                <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-[#212121]">
                                  <h2 className="mb-2 text-lg font-semibold text-[#7D3AED] dark:text-white">
                                    Feedback
                                  </h2>

                                  <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
                                    {activeFeedbackType === "LIKE"
                                      ? "What was satisfying about this response?"
                                      : "What could be improved about this response?"}
                                  </p>

                                  <textarea
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                    placeholder="Optional feedback..."
                                    className="w-full text-black rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-[#7D3AED] dark:border-gray-700 dark:bg-[#2F2F2F] dark:text-white dark:focus:ring-gray-500"
                                    rows={4}
                                  />

                                  <div className="mt-4 flex justify-end gap-3">
                                    <button
                                      onClick={() => {
                                        setShowFeedbackModal(false);
                                        setFeedbackText("");
                                        setActiveFeedbackMessageId(null);
                                        setActiveFeedbackType(null);
                                      }}
                                      className="rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#2A2A2A]"
                                    >
                                      Cancel
                                    </button>

                                    <button
                                      onClick={async () => {
                                        if (!activeFeedbackMessageId || !activeFeedbackType) return;

                                        await submitFeedback({
                                          messageId: activeFeedbackMessageId,
                                          feedbackType: activeFeedbackType,
                                          feedback: feedbackText,
                                        });

                                        setMessages((prevMessages) =>
                                          prevMessages.map((msg) =>
                                            msg.id === activeFeedbackMessageId
                                              ? {
                                                ...msg,
                                                feedback: {
                                                  type: activeFeedbackType,
                                                  comment: feedbackText,
                                                },
                                              }
                                              : msg
                                          )
                                        );

                                        toast.success(("Thanks for your feedback"), {
                                          style: {
                                            background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
                                            color: "white",
                                          },
                                        });

                                        setShowFeedbackModal(false);
                                        setFeedbackText("");
                                        setActiveFeedbackMessageId(null);
                                        setActiveFeedbackType(null);
                                      }}
                                      className="rounded-md bg-[#7D3AED] px-4 py-2 text-sm text-white hover:bg-[#6a2fca] dark:bg-[#EDEDED] dark:text-black dark:hover:bg-[#D6D6D6]"
                                    >
                                      Submit
                                    </button>



                                  </div>
                                </div>
                              </div>
                            )}


                            {/* Feedback */}
                            {/* <button
          onClick={() => toast("Feedback coming soon 🚀")}
          className="transition hover:text-gray-600"
          title="Give feedback"
        >
          <MessageSquare size={14} />
        </button> */}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <MessageActions
                            messageId={message.id}
                            content={message.content}
                            onCopy={() => handleCopyMessage(message.id)}
                            onDelete={handleDeleteMessage}
                            onEdit={handleEditMessage}
                            onRegenerate={handleRegenerateMessage}
                            isAssistant={message.role === "assistant"}
                            isVisible={hoveredMessageId === message.id}
                          />

                          {message.feedback?.comment && (
                            <div className="relative flex flex-col items-center">
                              <span className="peer cursor-pointer text-gray-400 hover:text-[#7D3AED] text-xs">
                                <Info size={16} />
                              </span>

                              {/* Tooltip */}
                              <div
                                className="
        pointer-events-none absolute bottom-full mb-2
        w-max max-w-xs rounded-md
        bg-gray-900 px-3 py-1.5 text-xs text-white
        opacity-0 transition-opacity duration-200
        peer-hover:opacity-100
        dark:bg-gray-700 z-50 shadow-lg
      "
                              >
                                {message.feedback.comment}
                                <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900 dark:bg-gray-700"></div>
                              </div>
                            </div>
                          )}

                        </div>

                      </div>
                    </div>


                  </div>
                </div>
              ))
            )}

            {/* Typing Indicator */}
            {isActiveTyping && (
              <div className="flex items-start space-x-3">
                <div className="">
                  <img
                    src="/assets/VGen Logo.gif"
                    alt="VGen AI"
                    className="h-13 w-13 object-contain"
                  />
                </div>
                <div className="max-w-2xl">
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-[#313131] dark:bg-[#303030]">
                    <TypingIndicator />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
          <div className="sticky bottom-4 w-full flex justify-center z-50">
            {showScrollBottom && (
              <button
                onClick={scrollToBottom}
                className="group flex h-8 w-8 items-center justify-center rounded-full bg-white/80  backdrop-blur-sm transition-all hover:bg-white hover:scale-110 border border-gray-200 dark:bg-gray-800/80 dark:border-gray-700 dark:hover:bg-gray-800"
                title="Scroll to Bottom"
              >
                <ChevronDown className="h-5 w-5 text-gray-600 dark:text-gray-300" />
              </button>
            )}
          </div>

        </div>
        {showFileUpload && (
          <div className="dark:border-[#313131] border-t border-[#28065F] bg-black p-4 backdrop-blur-sm dark:bg-[#303030]/80">
            <div className="mx-auto max-w-4xl">
              <FileUpload
                onFileSelect={setSelectedFiles}
                maxFiles={3}
                maxSize={10}
              />
            </div>
          </div>
        )}

        <div className="absolute bottom-28 left-1/2 z-50 flex flex-row -translate-x-1/2 flex-col gap-2">
          {/* {showScrollTop && (
            <button
              onClick={scrollToTop}
              className="group flex h-8 w-8 items-center justify-center rounded-full bg-white/80 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110 border border-gray-200 dark:bg-[#303030]/80 dark:border-gray-700 dark:hover:bg-gray-800"
              title="Scroll to Top"
            >
              <ChevronUp className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>
          )} */}
          {/* {showScrollBottom && (
            <button
              onClick={scrollToBottom}
              className="group flex h-8 w-8 items-center justify-center rounded-full bg-white/80  backdrop-blur-sm transition-all hover:bg-white hover:scale-110 border border-gray-200 dark:bg-[#303030]/80 dark:border-gray-700 dark:hover:bg-gray-800"
              title="Scroll to Bottom"
            >
              <ChevronDown className="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>
          )} */}
        </div>

        {/* Input Area - Updated for dark mode */}
        <div className="fixed right-0 bottom-0 left-0 z-30 bg-white p-4 lg:static lg:z-auto dark:bg-[#212121]">
          <div className="bottom-4 mx-auto max-w-4xl">
            <div className="relative">
              {(() => {
                const lastMessage = messages[messages.length - 1];
                if (
                  lastMessage?.role === "assistant" &&
                  lastMessage?.predictedNextQuestions &&
                  lastMessage.predictedNextQuestions.length > 0
                ) {
                  return (
                    <div className="mb-2 flex w-full space-x-2 overflow-x-auto no-scrollbar pb-1">
                      {lastMessage.predictedNextQuestions
                        .slice(0, 3)
                        .map((question, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSend(question)}
                            className="whitespace-nowrap cursor-pointer rounded-full border border-[#7D3AED] bg-white/50 px-3 py-1 text-xs text-[#7D3AED] hover:bg-[#F3E8FF] backdrop-blur-sm transition hover:bg-primary/10 dark:bg-[#2F2F2F] dark:text-gray-200 dark:hover:bg-[#424242] dark:border-[#313131]"
                          >
                            {question}
                          </button>
                        ))}
                    </div>
                  );
                }
                return null;
              })()}
              {/* Left Attachment Button */}
              {/* <button
                onClick={() => setShowFileUpload(!showFileUpload)}
                className={`absolute left-3 top-[42%] -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 ${
                  showFileUpload || selectedFiles.length > 0
                    ? "bg-gradient-to-r from-[#482087] to-[#311360] text-white"
                    : "bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                }`}
                title="Attach files"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                  />
                </svg>
                {selectedFiles.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                    {selectedFiles.length}
                  </span>
                )}
              </button> */}

              {/* Textarea input */}
              <div className="relative">
                {/* Glowing Background */}
                <div className="" />

                <div className=" relative z-10 flex min-h-[56px] h-auto w-full items-center gap-3 rounded-3xl border border-[#ECE3FF] bg-white px-4 py-2 shadow-sm focus-within:border-[#7D3AED] focus-within:ring-2 focus-within:ring-[#bab9ff]/50 dark:bg-[#303030] dark:focus-within:ring-none dark:focus-within:border-gray-600 dark:border-[#313131]">
                  {/* Plus Button */}
                  <button
                    onClick={() => setShowPlusMenu((v) => !v)}
                    className=" flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EDFF] text-lg font-medium text-[#7D3AED] dark:text-white dark:bg-[#212121] transition hover:bg-[#E6DAFF] dark:hover:bg-white dark:hover:text-black"
                  >
                    +
                  </button>
                  <AnimatePresence>
                    {showPlusMenu && (
                      <>
                        {/* Click outside */}
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowPlusMenu(false)}
                        />

                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.15, ease: "easeOut" }}
                          className="absolute bottom-16 left-0 z-20 w-64 rounded-xl border border-[#ECE3FF] bg-white dark:border-[#313131] dark:bg-[#303030] py-2 shadow-xl"
                        >
                          <MenuItem
                            icon={<Upload size={14} />}
                            label="Upload a file"
                          />
                          <MenuItem
                            icon={<PencilLine size={14} />}
                            label="Add text content"
                          />
                          <MenuItem
                            icon={<HardDriveDownload size={14} />}
                            label="Connect Google Drive"
                          />
                          <MenuItem
                            icon={<Cloud size={14} />}
                            label="Connect Microsoft OneDrive"
                          />
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>

                  {/* Textarea */}
                  <textarea
                    ref={textareaRef}
                    value={inputValue}
                    autoFocus
                    onChange={handleInputChange}
                    onKeyDown={handleKeyPress}
                    placeholder="Ask anything about your business..."
                    disabled={
                      isLoading ||
                      isActiveTyping ||
                      isRecording ||
                      recordingRes ||
                      conversationLoading
                    }
                    rows={1}
                    className="no-scrollbar flex-1 resize-none bg-transparent text-[14px] leading-[22px] text-gray-800 outline-none placeholder:text-gray-400 dark:placeholder:text-[#A6A6A6] dark:text-white break-all"
                  />
                  {/* {conversations.find((c) => c.id === currentConversationId)?.chat?.slug === "general-assistant" && */}
                  <div className="relative">
                    <button
                      onClick={() => setShowAutoMenu((v) => !v)}
                      className="flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-[#7D3AED] dark:text-white transition"
                    >
                      <Zap size={14} /> Auto
                      <svg
                        className={`h-4 w-4 transition-transform ${showAutoMenu ? "rotate-180" : ""
                          }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                    <AnimatePresence>
                      {showAutoMenu && (
                        <>
                          {/* Click outside overlay */}
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setShowAutoMenu(false)}
                          />

                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                            className="absolute right-0 bottom-12 z-20 w-64 max-h-[450px] rounded-xl border border-[#ECE3FF] dark:border-[#313131] bg-white py-2 shadow-xl dark:bg-[#303030]"
                          >
                            <div className="px-4 py-1 text-[10px] font-semibold uppercase text-gray-600 dark:text-white">
                              Chat Assistants
                            </div>
                            {/* ================= CHAT ASSISTANTS ================= */}
                            <div className="max-h-[200px] overflow-y-auto no-scrollbar">

                              {loadingAssistants ? (
                                <div className="px-4 py-2 text-xs text-gray-500">Loading...</div>
                              ) : (
                                <>
                                  {/* ===== GENERAL ASSISTANT ===== */}


                                  {/* <div className="my-1 h-px bg-[#ECE3FF]" /> */}

                                  {/* ===== OTHER CHAT ASSISTANTS ===== */}
                                  {visibleChatAssistants.length === 0 ? (
                                    <div className="px-4 py-2 text-xs text-gray-500">
                                      No chat assistants available
                                    </div>
                                  ) : (
                                    visibleChatAssistants
                                      .map((assistant) => {
                                        const isSelected =
                                          chatConfig?._id?.["$oid"] === assistant._id?.["$oid"] ||
                                          chatConfig?.slug === assistant.slug;

                                        return (
                                          <button
                                            key={assistant._id?.["$oid"]}
                                            onClick={() => {
                                              setChatConfig(assistant);
                                              setSelectedAgents([]);
                                              setConversationCreated(true);

                                              // Force reset "NEW" conversation
                                              setConversations((prev) => prev.filter(c => c.id !== "NEW"));
                                              setCurrentConversationId("NEW");
                                              setMessages([]);

                                              creatingDummyConversation(assistant);
                                              setShowAutoMenu(false);
                                            }}
                                            className={`flex w-full items-center gap-3 px-4 py-2 text-[12px] transition ${isSelected
                                              ? "bg-[#F5F3FF] text-black dark:bg-white"
                                              : "text-gray-700 hover:bg-[#F5F3FF] dark:text-white dark:hover:text-black dark:hover:bg-white"
                                              }`}
                                          >
                                            <Zap size={14} />
                                            <span className="flex-1 text-left">
                                              {assistant.name}
                                            </span>

                                            {isSelected && (
                                              <svg
                                                className="h-4 w-4 text-black"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth="2"
                                                  d="M5 13l4 4L19 7"
                                                />
                                              </svg>
                                            )}
                                          </button>
                                        );
                                      })
                                  )}
                                  {hasMoreChatAssistants && (
                                    <button
                                      onClick={() => {
                                        setShowAutoMenu(false);
                                        setIsOpen(true); // reuse existing popup state
                                      }}
                                      className="flex w-full items-center gap-3 px-4 py-2 text-[12px] font-medium text-[#7D3AED] hover:bg-[#F5F3FF] dark:hover:bg-white dark:hover:text-black dark:text-white"
                                    >
                                      More
                                    </button>
                                  )}

                                </>
                              )}
                            </div>
                            <div className="my-2 h-px bg-[#ECE3FF]" />


                            {/* ================= AGENTS ================= */}

                            {/* <>
                              <div className="px-4 py-1 text-[10px] font-semibold uppercase text-gray-600">
                                Agents
                              </div>

                              {listAgents.length === 0 ? (
                                <div className="px-4 py-2 text-xs text-gray-500">
                                  No agents available
                                </div>
                              ) : (
                                <>
                                  {visibleAgents.map((agent) => {
                                    const isSelected = selectedAgents.some(
                                      (item) => item.id === agent.id
                                    );
                                    return (
                                      <button
                                        key={agent.id}
                                        onClick={() => handleAutoAgentSelect(agent)}
                                        className={`flex w-full items-start gap-3 px-4 py-2 text-[12px] transition ${isSelected
                                          ? "bg-gray-200 text-black"
                                          : "text-gray-700 hover:bg-gray-100"
                                          }`}
                                      >
                                        <img
                                          src={agent.image}
                                          alt={agent.name}
                                          className="h-4 w-4 rounded"
                                        />
                                        <span className="flex-1 text-left">{agent.name}</span>

                                        {isSelected && (
                                          <svg
                                            className="mt-0.5 h-4 w-4 text-black"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              strokeWidth="2"
                                              d="M5 13l4 4L19 7"
                                            />
                                          </svg>
                                        )}
                                      </button>
                                    );
                                  })}

                                  {hasMoreAgents && (
                                    <button
                                      onClick={() => {
                                        setShowAutoMenu(false);
                                        setIsOpen(true);
                                      }}
                                      className="flex w-full items-center gap-3 px-4 py-2 text-[12px] text-[#000] hover:bg-[#F5F6F7]"
                                    >
                                      <span>More</span>
                                    </button>
                                  )}
                                </>
                              )}
                            </> */}

                            {/* <div className="my-1 h-px bg-[#ECE3FF]" /> */}

                            {/* ================= FOOTER ACTIONS ================= */}
                            {/* <button
                              onClick={() => {
                                setShowAutoMenu(false);
                                router.push("/agent/create");
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2 text-[12px] text-[#768692] hover:bg-[#F5F3FF]"
                            >
                              <Plus size={14} /> Create a new agent
                            </button> */}

                            <button
                              onClick={() => {
                                setShowAutoMenu(false);
                                router.push("/agent-store");
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2 text-[12px] text-gray-700 hover:bg-[#F5F3FF] dark:hover:bg-white dark:hover:text-black dark:text-white"
                            >
                              🛒 <span>View Assistant Store</span>
                            </button>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Mic */}
                  <button
                    disabled={recordingRes}
                    onClick={() =>
                      isRecording
                        ? handleStopRecording()
                        : handleStartRecording(inputValue)
                    }
                    className={`flex cursor-pointer items-center justify-center rounded-full transition ${isRecording
                      ? "bg-red-100 text-red-500"
                      : "text-[#7D3AED] hover:bg-[#F3EDFF] dark:text-white dark:hover:bg-white dark:hover:text-[#212121]"
                      } `}
                  >
                    <Mic size={20} />
                  </button>

                  {/* Send */}
                  <button
                    onClick={() => handleSend()}
                    disabled={
                      (!inputValue.trim() && selectedFiles.length === 0) ||
                      isLoading ||
                      isRecording ||
                      recordingRes ||
                      conversationLoading ||
                      isActiveTyping
                    }
                    className="flex cursor-pointer items-center justify-center rounded-[12px] bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] p-2 text-white transition hover:bg-gradient-to-b hover:from-[#D7C5FF] hover:to-[#6930d3] disabled:opacity-50 dark:from-[#212121] dark:to-[#212121] dark:hover:bg-white dark:hover:text-black"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Helper text */}
            <div className="mt-2 flex items-center justify-between text-xs">
              {/* <div className="text-gray-600 dark:text-gray-400">
                Press Enter to send, Shift + Enter for new line
              </div> */}
              {selectedFiles.length > 0 && (
                <div className="text-[#7D3AED]">
                  {selectedFiles.length} file
                  {selectedFiles.length > 1 ? "s" : ""} selected
                </div>
              )}
            </div>

            {/* Terms & Privacy */}

            {showFileUpload && (
              <div className="mt-2 flex flex-col space-y-2 rounded-lg border border-[#bab9ff]/30 bg-gray-900 p-3 text-white">
                {/* Example: You can replace with actual file input */}
                <input
                  type="file"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) {
                      setSelectedFiles([
                        ...selectedFiles,
                        ...Array.from(e.target.files),
                      ]);
                    }
                  }}
                  className="text-sm text-white"
                />
                <div className="flex flex-wrap gap-2">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="rounded bg-[#311360] px-2 py-1 text-xs"
                    >
                      {file.name}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-row items-center justify-between mt-4">
            <div className="mt-3 text-center flex-1 text-[11px] text-gray-500 opacity-80 dark:text-gray-400">
              By messaging{" "}
              <span className="font-medium text-[#7D3AED]">VGen AI</span>, you
              agree to our{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="underline transition-colors hover:text-gray-700 dark:hover:text-gray-300"
              >
                Terms & Conditions
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline transition-colors hover:text-gray-700 dark:hover:text-gray-300"
              >
                Privacy Policy
              </a>
              .
            </div>
            <div className="text-[11px] text-gray-500 opacity-80 dark:text-gray-400 whitespace-nowrap ml-4">
              Powered by <Link href="https://vgen.vithiit.com/" target="_blank" className="dark:text-white text-sm font-semibold text-[#6D28D9] cursor-pointer hover:underline font-funnel">VGen</Link>.
            </div>
          </div>
        </div>
      </div>

      <AddAgentPopup
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        listAgents={listAgents}
        selectedAgents={selectedAgents}
        setSelectedAgents={setSelectedAgents}
        conversationId={currentConversationId}
        loading={isInitialLoading}
        authCheckData={authCheckData}
        chatConfig={chatConfig}
        setChatConfig={setChatConfig}
        chatAssistants={allowedChatAssistants}
        setConversationCreated={setConversationCreated}
        setConversations={setConversations}
        setCurrentConversationId={setCurrentConversationId}
        setMessages={setMessages}
        creatingDummyConversation={creatingDummyConversation}
      />
    </div>
  );
};

export default ChatInterface;
