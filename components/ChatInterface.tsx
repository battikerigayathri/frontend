"use client";
import React, { useState, useRef, useEffect } from "react";
import { redirect, useRouter } from "next/navigation";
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
import LOGO_DOT from "../public/assets/NewVithi-AI.png"
import { Zap, BarChart3, Lightbulb, TrendingUp, Send, Mic, LogOutIcon, CogIcon, Sun, Moon } from "lucide-react";
interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
  isTyping?: boolean;
  files?: File[];
  guardRailsReason?: string;
  functionsResults?: FunctionResult[];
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
  messages: Message[];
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
}
const promptCards = [
  {
    id: 1,
    title: "Market Analysis",
    description: "Analyze market trends and competition",
    iconDark: "/assets/chatcard1.png",
    iconLight: "/assets/chatcard1-light.png",
    gradient: "from-purple-600 to-purple-800",
  },
  {
    id: 2,
    title: "Business Plan",
    description: "Create a strategic business plan",
    iconDark: "/assets/chatcard2.png",
    iconLight: "/assets/chatcard2-light.png",
    gradient: "from-blue-600 to-purple-700",
  },
  {
    id: 3,
    title: "Strategy Ideas",
    description: "Generate innovative strategy ideas",
    iconDark: "/assets/chatcard3.png",
    iconLight: "/assets/chatcard3-light.png",
    gradient: "from-pink-600 to-purple-700",
  },
  {
    id: 4,
    title: "Data Insights",
    description: "Extract actionable data insights",
    iconDark: "/assets/chatcard4.png",
    iconLight: "/assets/chatcard4-light.png",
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
  name,
}) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [listAgents, setListAgents] = useState<ListAgents[]>([]);
  const [selectedAgents, setSelectedAgents] = useState<any[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingRes, setRecordingRes] = useState(false);
  const [isAdaptiveCard, setIsAdaptiveCard] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [currentConversationId, setCurrentConversationId] = useState<
    string | null
  >(null);
  const [converstioncreated, setConversationCreated] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true); // Keep track of background loading
  const [isDeletingSession, setIsDeletingSession] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const [chatId, setChatId] = useState<string | null>(null);
  const [chatConfig, setChatConfig] = useState<any>({});
  const [isOpen, setIsOpen] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [authCheckData, setAuthCheckData] = useState<any>(null);
  const [isLightMode, setIsLightMode] = React.useState(true);
 const [darkMode, setDarkMode] = useState(false);
 const [userRoles, setUserRoles] = useState<string[]>([]);
 

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView();
    // messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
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

      if(teamRoles?.length){
        setUserRoles(teamRoles);
      }
      else{
        setUserRoles(roles);
      }
      const publicResponse = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "agentConfig",
              query: { 
                is_public: true 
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
          // router.push("/");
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
                  chatId,
                  userId: userId ? userId : getCookie("userId"),
                },
                options: {
                  sortBy: {
                    startedAt: "DESC",
                  },
                  limit: 20,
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
        setAuthCheckData(authResponse?.data?.me);
        await getAllAgents(authResponse);
      } catch (error: any) {
        console.error(error?.message);
      } finally {
        setIsInitialLoading(false);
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
    };

    setConversations([newConversation]);
    setCurrentConversationId("NEW");
    setMessages([]);
    setConversationCreated(true);
  }, []);
  const getSingleConversationMessages = async (sessionId: string) => {
    if (
      (conversations.find((c) => c.id === sessionId)?.messages?.length ?? 0) > 2
    )
      return;

    setConversationLoading(true);
    setInputValue("Loading previous messages...");
    const interactions = await serverFetch(
      `/query-records`,
      {
        documentQueries: [
          {
            collectionName: "agentInteractions",
            query: {
              session: sessionId,
            },
          },
        ],
      },
      {
        cache: "no-store",
      },
    );
    const messages: Message[] = [];

    interactions.data[0]?.forEach((interaction: any) => {
      messages.push({
        id: interaction._id?.["$oid"] + "user",
        content: interaction.userMessage,
        role: "user",
        timestamp: interaction.timeStamp && new Date(interaction.timeStamp),
      });
      messages.push({
        id: interaction._id?.["$oid"] + "agent",
        content: interaction.agentResponse,
        role: "assistant",
        timestamp: interaction.timeStamp && new Date(interaction.timeStamp),
        guardRailsReason: interaction?.guardRailsReason,
        functionsResults: interaction?.functionsResults,
      });
    });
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
      !converstioncreated
    ) {
      getSingleConversationMessages(currentConversationId);
    }
  }, [currentConversationId]);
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

  const handleSend = async () => {
    if ((!inputValue.trim() && selectedFiles.length === 0) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content:
        inputValue.trim() ||
        (selectedFiles.length > 0
          ? `[${selectedFiles.length} file(s) attached]`
          : ""),
      role: "user",
      timestamp: new Date(),
      files: selectedFiles.length > 0 ? [...selectedFiles] : undefined,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);

    // Store the original conversation ID before potential change
    const originalConversationId = currentConversationId;

    const inputContent = inputValue.trim();
    setInputValue("");
    setSelectedFiles([]);
    setShowFileUpload(false);
    setIsTyping(true);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      let response: any =
        "I'm VgenAI, your intelligent assistant. How can I help you today?";

      if (onSendMessage) {
        response = await onSendMessage(inputContent, userMessage.files);
      }
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response?.agentResponse,
        role: "assistant",
        timestamp: new Date(),
        guardRailsReason: response?.guardRailsReason,
        functionsResults: response?.functionsResults,
      };
      if (
        response?.functionsResults?.length &&
        response?.functionsResults.some(
          (result: FunctionResult) => result.skill_id === "FetchHITLConfig",
        )
      ) {
        setIsAdaptiveCard(true);
      }
      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      updateCurrentConversation(finalMessages, currentConversationId);
      setIsTyping(false);

      if (originalConversationId === "NEW" || converstioncreated) {
        setConversationCreated(false);
      }
    } catch (error) {
      setIsTyping(false);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I encountered an error. Please try again.",
        role: "assistant",
        timestamp: new Date(),
      };
      const finalMessages = [...newMessages, errorMessage];
      setMessages(finalMessages);
      updateCurrentConversation(finalMessages, currentConversationId);
    }
  };

  useEffect(() => {
    console.log(messages, "messages updated");
  }, [messages]);

  const onSendMessage = async (question: string, files?: File[]) => {
    console.log(currentConversationId, "currentConversationId");
    let activeConversationId = currentConversationId;

    if (currentConversationId === "NEW") {
      const newConversation = await handleNewConversation(question);
      if (newConversation?.id) {
        activeConversationId = newConversation.id;
      } else {
        // stop if conversation creation failed
        return;
      }
    }
    const userMsg = await serverFetch(
      `/chat/${chatId}/session/${activeConversationId}/${chatSlug == "general-assistant" ? "general-chat" : "ask"}`,
      {
        question,
        agents: selectedAgents?.map((item) => item?.id),
      },
      {
        cache: "no-store",
      },
    );

    if (currentConversationId === "NEW") {
      const updatedTitle = generateConversationTitle(question);
      const updatedDescription =
        userMsg?.data?.agentResponse?.substring(0, 100) || "Chat conversation";
      setCurrentConversationId(activeConversationId);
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
    return userMsg?.data;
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

const handleNewConversation = async (question: string) => {
    setIsCreatingSession(true);
    try {
      const response = await serverFetch(
        "/create-record",
        {
          collectionName: "session",
          payload: {
            chatId: chatId,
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
      };

      // setConversations((prev) =>
      //   prev.map((item) => (item.id === "NEW" ? newConversation : item)),
      // );
      const conversationId = response.data["_id"]?.["$oid"];

setConversations((prev) => {
  // Check if any conversation has id === "NEW"
  const hasNew = prev.some((item) => item.id === "NEW");
console.log(hasNew, "hasNew");
  if (hasNew) {
    // Check and update localStorage key
    const newData = localStorage.getItem("NEW");
    if (newData) {
      localStorage.setItem(conversationId, newData);
      localStorage.removeItem("NEW");
    }
  }

  // Replace the "NEW" conversation in state
  return prev.map((item) =>
    item.id === "NEW"
      ? {
          ...item,
          id: conversationId,
          title: question,
          description: "New Chat Conversation",
          timestamp: new Date(),
          messageCount: 0,
          messages: [],
        }
      : item
  );
});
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
    const conversation = conversations.find((c) => c.id === id);
    if (conversation) {
      setCurrentConversationId(id);
      setMessages(conversation.messages);
      setIsSidebarOpen(false);

      // Set conversationCreated flag based on whether it's a NEW conversation
      if (id === "NEW") {
        setConversationCreated(true);
      } else {
        setConversationCreated(false);
      }
    }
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

    setIsTyping(true);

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
        setIsTyping(false);
      }, 1000);
    } catch (error) {
      setIsTyping(false);
      toast.error("Failed to regenerate response");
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
  const creatingDummyConversation = () => {
    // Check if NEW conversation already exists
    const hasNewConversation = conversations.some((conv) => conv.id === "NEW");
    if (hasNewConversation) {
      // If NEW conversation exists, just select it
      setCurrentConversationId("NEW");
      setMessages([]);
      setConversationCreated(true);
      return;
    }

    setConversationCreated(true);
    const newConversation: Conversation = {
      id: "NEW",
      title: "New Conversation",
      description: "New conversation started",
      timestamp: new Date(),
      messageCount: 0,
      messages: [],
    };

    setConversations((prev) => [newConversation, ...prev]);
    setMessages([]);
    setCurrentConversationId("NEW");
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
  className="flex items-center justify-center p-2  border border-gray-200 dark:border-[#2D007B] bg-transparent rounded-md cursor-pointer transition-all duration-300"
>
  {darkMode ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4 text-[#2D007B] transition-all duration-300 transform rotate-0"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4 text-[#482086] transition-all duration-300 transform rotate-0"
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

  return (
 <div className="flex h-screen bg-gradient-to-br from-[#bab9ff]/5 to-primary-medium/10 dark:from-gray-900 dark:to-gray-800">
      <Toaster position="top-center" />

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
      />

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {/* Header - Updated with proper dark mode colors */}
        <div className="border-b border-gray-200 bg-white backdrop-blur-sm dark:border-[#2D007B] ">
          <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gradient-to-r from-[#110821] to-[#0B0515]">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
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
                  <h1 className="lg:text-lg text-[12px] font-semibold text-gray-800 dark:text-white">
                    {selectedAgents?.length > 0
                      ? selectedAgents.length > 2
                        ? `${selectedAgents[0].name}, ${selectedAgents[1].name} +${selectedAgents.length - 2}`
                        : selectedAgents.map((item) => item.name).join(", ")
                      : chatConfig?.name}
                  </h1>
                  <p className="lg:text-sm text-[10px] text-gray-600 dark:text-gray-300">
                    Online • {messages?.length} messages
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Dark/Light Mode Toggle */}
              <div className="flex items-center space-x-2">
                <ToggleButton />
              </div>
 {chatSlug == "general-assistant" &&
                selectedAgents?.length > 0 && (
                  <AnimatedTooltip
                    setIsOpen={setIsOpen}
                    items={selectedAgents}
                  />
                )}

              {/* Add Agent button */}
               {chatSlug == "general-assistant" && !selectedAgents?.length && (
                <button
                  className=" flex cursor-pointer items-center justify-center text-sm dark:bg-gradient-to-r dark:from-[#482087] dark:to-[#311360] dark:hover:from-[#6b21a8] dark:hover:to-[#a78bfa] text-white px-3 py-1.5 rounded-md shadow-md hover:scale-105 transition-transform bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] hover:from-[#6b21a8] hover:to-[#a78bfa]"
                  onClick={() => setIsOpen(!isOpen)}
                >
                  Add Agent
                </button>
              )}


              {/* User Avatar / Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu((v) => !v)}
                  className="flex h-10 w-10 items-center justify-center rounded-full dark:bg-gradient-to-r dark:from-[#44248D] dark:to-[#6234C8] bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] hover:scale-105 transition-transform"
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
                  <div className="absolute right-0 mt-2 w-40 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-gray-800 z-20">
                    <div className="py-1 text-sm text-gray-800 dark:text-white">
                      <button
                        onClick={() => {
                          if(userRoles?.includes("VGEN_AI_SUPER_ADMIN") || userRoles?.includes("VGEN_AI_ADMIN")){
                            router.push(`${process.env.NEXT_PUBLIC_RES_AI_URL}/agent`);
                          }
                          else{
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
                          window.location.reload();
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <LogOutIcon className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area - Updated with proper dark mode */}
        <div className="flex-1 overflow-y-auto px-4 py-16 bg-white dark:bg-black no-scrollbar">
          <div className="mx-auto max-w-6xl space-y-4">
            {messages?.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center">
                <div className="flex justify-center mb-4">
                  <Image
  src={darkMode ? "/assets/Vlogo.png" : "/assets/WVlogo.png"}
  alt="Vlogo"
  width={60}
  height={60}
  className="object-contain transition-all duration-300"
/>

                </div>

                <h1 className="text-[20px] md:text-[30px] lg:text-[36px] leading-[0.9] font-extrabold dark:drop-shadow-[2px_4px_6px_rgba(0,0,0,0.8)] mb-4 sm:mb-6">
                  <span className="text-transparent  bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#CAACFF] dark:from-[#7C3AED]  dark:to-[#CAACFF] font-funnel">
                    How can I assist your <br className="hidden sm:block" />
                    <span className="text-gray-800 dark:text-white">business today?</span>
                  </span>
                </h1>

                <p className="max-w-lg text-[12px] text-gray-600 dark:text-[#7F39ED] mb-4">
                  Choose a prompt below to get started, or type your own question
                </p>

                {/* Prompt Cards Section - Updated for dark mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3 max-w-4xl w-full">
                  {promptCards.map((card) => (
                    <div
                      key={card.id}
                      className="group relative flex items-center gap-3 rounded-lg p-3 cursor-pointer bg-white dark:bg-gray-800 shadow-md hover:scale-[1.02] transition-transform duration-300 border border-gray-200 dark:border-gray-600"
                    >
<div className="flex items-center justify-center h-10 w-10 flex-shrink-0 overflow-hidden">
  <Image
    src={darkMode ? card.iconDark : card.iconLight}
    alt={card.title}
    width={36}
    height={36}
    className="object-cover rounded-md transition-all duration-300"
  />
</div>

                      <div className="flex flex-col text-left">
                        <h3 className="text-base text-[12px] font-semibold text-gray-800 dark:text-white mb-0.5">
                          {card.title}
                        </h3>
                        <p className="text-xs text-gray-600 text-[10px] dark:text-gray-300 opacity-90">
                          {card.description}
                        </p>
                      </div>
                      <div className="absolute inset-0 rounded-lg bg-gray-200 dark:bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              // Your existing messages rendering code...
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`group flex items-start space-x-3 ${
                    message.role === "user" ? "flex-row-reverse space-x-reverse" : ""
                  }`}
                  onMouseEnter={() => setHoveredMessageId(message.id)}
                  onMouseLeave={() => setHoveredMessageId(null)}
                >
                  {/* Avatar */}
                  <div
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                      message.role === "user" 
                        ? "bg-gradient-to-r from-[#482087] to-[#311360]" 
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
                    className={`max-w-2xl ${message.role === "user" ? "text-right" : ""}`}
                  >
                    <div
                      className={`relative rounded-2xl px-4 py-3 ${
                        message.role === "user"
                          ? "bg-gradient-to-r from-[#482087] to-[#311360] text-white"
                          : "border border-gray-200 bg-gray-50 dark:border-gray-600 dark:bg-gray-800 text-gray-800 dark:text-gray-200"
                      }`}
                    >
                      {message.role === "assistant" &&
                        message?.guardRailsReason && (
                          <div
                            className="group absolute -top-0.5 -right-0.5 cursor-pointer"
                            title={message.guardRailsReason}
                          >
                            {/* Shield Icon */}
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3 w-3 text-[#E6004A]"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M12 1l9 4v6c0 5.25-3.4 10.74-9 12-5.6-1.26-9-6.75-9-12V5l9-4z" />
                            </svg>
                          </div>
                        )}
                      {message.role === "assistant" ? (
                        message.functionsResults?.some(
                          (result: FunctionResult) =>
                            result.skill_id === "FetchHITLConfig",
                        ) ? (
                          isAdaptiveCard ? (
                            <AdaptiveCardRenderer
                              config={(() => {
                                try {
                                  const functionResult =
                                    message.functionsResults?.find(
                                      (result: FunctionResult) =>
                                        result.skill_id === "FetchHITLConfig",
                                    );

                                  if (!functionResult?.result) {
                                    return {};
                                  }

                                  const parsedResult = JSON.parse(
                                    functionResult.result,
                                  );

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
                            />
                          ) : (
                            <MarkdownRenderer
                              content={
                                "Form submitted!! Proceed with your next query."
                              }
                              className="text-primary-dark dark:text-gray-200"
                            />
                          )
                        ) : (
                      
                        <MarkdownRenderer
                          content={message.content}
                          className="text-gray-800 dark:text-gray-200"
                        />
                        )
                      ) : (
                        <p className="w-full text-start break-words whitespace-pre-wrap">
                          {message.content}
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
                      <div
                        className={`text-xs text-primary-dark/50 dark:text-gray-400 ${message.role === "user" ? "text-right" : ""
                          }`}
                      >
                        {formatTime(message.timestamp)}
                      </div>

                      {/* Message Actions */}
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
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start space-x-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                  <Image
                    src={LOGO_DOT}
                    width={90}
                    height={50}
                    alt="logo"
                    className="rounded-full"
                  />
                </div>
                <div className="max-w-2xl">
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-600 dark:bg-gray-800">
                     <TypingIndicator />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
 {showFileUpload && (
          <div className="border-t border-[#28065F] bg-black p-4 backdrop-blur-sm dark:border-primary-dark/30 dark:bg-gray-800/80">
            <div className="mx-auto max-w-4xl">
              <FileUpload
                onFileSelect={setSelectedFiles}
                maxFiles={3}
                maxSize={10}
              />
            </div>
          </div>
        )}
        {/* Input Area - Updated for dark mode */}
        <div className="bg-white dark:bg-black p-4">
          <div className="mx-auto max-w-4xl bottom-4">
            <div className="relative">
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
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                placeholder={placeholder}
                disabled={isLoading || isTyping || isRecording || recordingRes || conversationLoading}
                className="w-full pl-4 pr-20 resize-none rounded-2xl border border-gray-300  bg-white py-3  text-gray-800 placeholder-gray-500 transition-colors focus:border-[#7D3AED] focus:ring-2 focus:ring-[#bab9ff]/50 focus:outline-none dark:border-[#352551] dark:bg-transparent dark:text-white dark:placeholder-gray-400 no-scrollbar placeholder:text-[14px]"
                style={{
                  height: "54px",
                  minHeight: "48px",
                  maxHeight: "120px",
                }}
              />

              {/* Right buttons (Audio + Send) */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-2">
                {/* Audio button */}
                <button
                  disabled={recordingRes}
                  onClick={() => {
                    isRecording
                      ? handleStopRecording()
                      : handleStartRecording(inputValue);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 hover:scale-105 disabled:cursor-not-allowed ${
                    isRecording
                      ? "text-red-500 bg-red-100 dark:bg-red-900/20"
                      : "text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                  title={isRecording ? "Stop Recording" : "Start Recording"}
                >
                  {isRecording ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                    >
                      <path d="M6 6h12v12H6z" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 14 0h-2Zm-5 8a7.001 7.001 0 0 0 6.938-6H18a5.001 5.001 0 0 1-9.9 0H5.062A7.001 7.001 0 0 0 12 20Z" />
                    </svg>
                  )}
                </button>

                {/* Send Button */}
                <button
                  onClick={handleSend}
                  disabled={
                    (!inputValue.trim() && selectedFiles.length === 0) ||
                    isLoading ||
                    isRecording ||
                    recordingRes ||
                    conversationLoading
                  }
                  className="flex h-8 w-8 items-center justify-center text-center rounded-md bg-gradient-to-b from-[#400E96] to-[#200056] text-white transition-all duration-200 hover:scale-105 hover:from-[#3f186f] hover:to-[#5a2aa3] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isLoading ? (
                    <svg
                      className="h-4 w-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  ) : (
                    <div className="rotate-45">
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
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                        />
                      </svg>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Helper text */}
            <div className="mt-2 flex items-center justify-between text-xs">
              <div className="text-gray-600 dark:text-gray-400">
                Press Enter to send, Shift + Enter for new line
              </div>
              {selectedFiles.length > 0 && (
                <div className="text-[#7D3AED]">
                  {selectedFiles.length} file
                  {selectedFiles.length > 1 ? "s" : ""} selected
                </div>
              )}
            </div>

            {/* Terms & Privacy */}
            <div className="mt-3 text-center text-[11px] text-gray-500 dark:text-gray-400 opacity-80">
              By messaging <span className="text-[#7D3AED] font-medium">VGen AI</span>, you agree to our{" "}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                Terms & Conditions
              </a>{" "}
              and{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                Privacy Policy
              </a>.
            </div>{showFileUpload && (
      <div className="mt-2 flex flex-col space-y-2 border border-[#bab9ff]/30 rounded-lg p-3 bg-gray-900 text-white">
        {/* Example: You can replace with actual file input */}
        <input
          type="file"
          multiple
          onChange={(e) => {
            if (e.target.files) {
              setSelectedFiles([...selectedFiles, ...Array.from(e.target.files)]);
            }
          }}
          className="text-sm text-white"
        />
        <div className="flex flex-wrap gap-2">
          {selectedFiles.map((file, index) => (
            <div key={index} className="bg-[#311360] px-2 py-1 rounded text-xs">
              {file.name}
            </div>
          ))}
        </div>
      </div>
    )}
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
      />
    </div>
  );
};

export default ChatInterface;
