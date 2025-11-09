"use client";
import Bot from "@/components/Bot";
import ChatSessions from "@/components/ChatSessions";
import Loader, { SkeletonCard } from "@/components/Loader";
import { useLoading } from "@/hooks/useLoading";
import { serverFetch } from "@/utils/action";
import { authCheck } from "@/utils/functions";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MdAdd } from "react-icons/md";

const Chatbots = () => {
  const [chatBots, setChatBots] = useState<any[]>([]);
  const [currentChat, setCurrentChat] = useState<string>("");
  const [sessions, setSessions] = useState<any[]>([]);
  const { isLoading, withLoading } = useLoading();

  const router = useRouter();

  useEffect(() => {
    const fetchChatBots = withLoading("chatbots", async () => {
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
        {
          cache: "no-store",
        },
      );

      setChatBots(response?.data[0] || []);
    });

    fetchChatBots();
  }, [withLoading]);
  const [authCheckData, setAuthCheckData] = useState<any>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const authResponse = await authCheck();
      console.log(authResponse, "auth check");
      setAuthCheckData(authResponse?.data?.me);
    };
    checkAuth();
  }, []);
  useEffect(() => {
    if (!currentChat) return;

    const fetchSessions = withLoading("sessions", async () => {
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "session",
              query: {
                chatId: currentChat,
              },
            },
          ],
        },
        {
          cache: "no-store",
        },
      );

      setSessions(response?.data[0] || []);
    });

    fetchSessions();
  }, [currentChat, withLoading]);
  const handleDelete = async (id: string) => {
    try {
      const response = await serverFetch(
        "/delete-record",
        {
          collectionName: "chat",
          recordId: id,
        },
        {
          cache: "no-store",
        },
      );

      if (response.data) {
        setChatBots((prev) => prev.filter((c) => c._id["$oid"] !== id));
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to delete session");
    } finally {
      // setIsDeletingAgent(false);
    }
  };
  const handleEdit = (id: string) => {
    router.push(`/chatbots/${id}/edit`);
  };
  return (
    <div className="min-h-screen bg-gray-50 py-8 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    router.replace("/");
                  }}
                  className="hover:text-primary-dark/80 flex items-center text-[#000] transition-all duration-200"
                >
                  {/* Circular bordered icon */}
                  <span className="border-primary-medium/40 hover:border-primary-medium hover:bg-primary-medium/10 mr-2 flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200">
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
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </span>
                  <span className="text-sm font-medium">Back to Home</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <h1 className="mb-2 bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] bg-clip-text text-3xl font-bold text-transparent dark:bg-gray-700">
                Chat Assistant
              </h1>
              {/* <p className="text-primary-dark/70 dark:text-gray-300">
                Select a chat assistant to start interacting
              </p> */}
            </div>
            <div className="flex flex-row gap-2">
              {/* <button
              onClick={() => router.push("/agent")}
className="inline-flex items-center gap-2 cursor-pointer rounded-lg 
bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
px-4 py-3 text-base font-medium text-white 
transition-all duration-300 hover:opacity-90 
focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none"
            >
                <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width="20"
    height="20"
    className="mr-2"
  >
    <defs>
      <linearGradient id="skin" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#fddbb0" />
        <stop offset="100%" stopColor="#f4b183" />
      </linearGradient>
      <linearGradient id="shirt" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stopColor="#6c63ff" />
        <stop offset="100%" stopColor="#4b45c7" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="20" r="12" fill="url(#skin)" />
    
    <path
      d="M16 52c0-8.837 7.163-16 16-16s16 7.163 16 16v4H16v-4z"
      fill="url(#shirt)"
    />
    
    <ellipse cx="32" cy="58" rx="16" ry="3" fill="#ccc" opacity="0.5" />
  </svg>

              Agents
            </button> */}
              {/* <button
              onClick={() => router.push("/skill")}
className="inline-flex items-center gap-2 cursor-pointer rounded-lg 
bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
px-4 py-3 text-base font-medium text-white 
transition-all duration-300 hover:opacity-90 
focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none"
            >
             
              Tools
            </button> */}
              <button
                onClick={() => router.push("/chatbots/create")}
                className="focus:ring-opacity-20 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] px-4 py-3 text-base font-medium text-white transition-all duration-300 hover:opacity-90 focus:ring-2 focus:ring-[#bab9ff]/50 focus:outline-none"
              >
                <svg
                  className="mr-2 h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Create New
              </button>
            </div>
          </div>
        </div>

        {/* Chat Bots Grid */}
        {isLoading("chatbots") ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : chatBots && chatBots.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {chatBots.map((chatBot) => (
              <Bot
                key={chatBot._id["$oid"]}
                name={chatBot.name}
                description={chatBot.description}
                handleChatInterate={() => {
                  setCurrentChat(chatBot._id["$oid"]);
                }}
                managedBy={
                  authCheckData?.roleAttribute?.some(
                    (role: any) =>
                      role?.roleAttributeConfigId?.slug ===
                        "VGEN_AI_SUPER_ADMIN" &&
                      role?.value?.type === "APPROVED",
                  ) ||
                  chatBot?.managedBy?.some(
                    (item: any) => item?.$oid === getCookie("userId") || true,
                  )
                }
                agents={chatBot.agents}
                handleEdit={() => handleEdit(chatBot._id["$oid"])}
                handleDelete={() => handleDelete(chatBot._id["$oid"])}
                
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="flex h-[350px] w-[357px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(139,92,246,0.1)] dark:bg-gray-800">
              {/* Icon */}
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-[#8B5CF6]/10 via-[#A855F7]/10 to-[#D946EF]/10">
                <MdAdd className="text-3xl text-[#A855F7]" />
              </div>

              {/* Title & Description */}
              <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                No Assistants Yet
              </h3>
              <p className="mb-8 max-w-[260px] text-sm text-gray-600 dark:text-gray-300">
                You haven’t created any chat assistants yet. Start by creating
                your first AI assistant to help users with conversations and
                queries.
              </p>

              {/* Create Button */}
              <button
                onClick={() => router.push("/skill/create")}
                className="focus:ring-opacity-20 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] px-6 py-3 text-sm font-medium text-white shadow-md transition-all duration-300 hover:opacity-90 focus:ring-2 focus:ring-[#bab9ff]/50 focus:outline-none"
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
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Create New Assistant
              </button>
            </div>
          </div>
        )}

        {/* Chat Sessions Modal/Component */}
        {currentChat && (
          <ChatSessions
            chatId={currentChat}
            sessions={sessions}
            handleClose={() => setCurrentChat("")}
            isLoading={isLoading("sessions")}
          />
        )}
      </div>
    </div>
  );
};

export default Chatbots;
