"use client";
import ChatSessions from "@/components/ChatSessions";
import { SkeletonCard } from "@/components/Loader";
import { useLoading } from "@/hooks/useLoading";
import { serverFetch } from "@/utils/action";
import { authCheck } from "@/utils/functions";
import { getCookie } from "cookies-next";
import {
  Bot as BotIcon,
  ExternalLink,
  MessageSquare,
  User,
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ConfirmationModal from "@/components/deleteConfirmationPopup";
import { FiArrowLeft } from "react-icons/fi";
import { MdDelete, MdEdit } from "react-icons/md";

const Chatbots = () => {
  const [chatBots, setChatBots] = useState<any[] | null>(null);
  const [currentChat, setCurrentChat] = useState<string>("");
  const [sessions, setSessions] = useState<any[]>([]);
  const { isLoading, withLoading } = useLoading();
  const [deleteId, setDeleteId] = useState<string | null>(null);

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
        toast.success("Assistant deleted successfully");
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to delete session");
    } finally {
      setDeleteId(null);
    }
  };

  const handleEdit = (id: string) => {
    router.push(`/chatbots/${id}/edit`);
  };

  const handleAgentClick = (slug: string) => {
    const url = `${process.env.NEXT_PUBLIC_RES_AI_BACKEND_URL}/agent/${slug}/agent.json`;
    window.open(url, "_blank");
  };

  const isManagedBy = (chatBot: any) => {
    return (
      authCheckData?.roleAttribute?.some(
        (role: any) =>
          role?.roleAttributeConfigId?.slug === "VGEN_AI_SUPER_ADMIN" &&
          role?.value?.type === "APPROVED",
      ) ||
      chatBot?.managedBy?.some(
        (item: any) => item?.$oid === getCookie("userId") || true,
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] px-4 py-3 dark:bg-[#0B0B14]">
 
        {/* <div className="py-4 text-center sm:text-left ">
          <button
            onClick={() => {
              router.replace("/");
            }}
            className="group flex items-center gap-2 text-gray-600 transition-colors hover:text-[#7C3AED]"
          >
            <FiArrowLeft className="h-4 w-4 text-[#AB85FF] sm:h-5 sm:w-5" />
            <span className="text-sm font-medium text-[#AB85FF]">My Agents</span>
          </button>
        </div> */}
        {/* container */}
        <div className="rounded-lg
  border border-[#F2ECFF]
  bg-white
  
  dark:border-[#2A2A3A]
  dark:bg-[#212121] py-4">
                {/* Header */}
        <div className="mb-8 border-b border-[#F2ECFF] px-6 py-4 dark:border-[#2A2A3A]
">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <h1 className="mb-2 text-xl font-normal text-[#4C2899] dark:text-[#AFAFAF]
">
               Chat Assistant
              </h1>
            </div>
            <div className="flex flex-row gap-2">
              <button
                onClick={() => router.push("/chatbots/create")}
                className="inline-flex w-full items-center justify-center rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-[#373838] dark:to-[#373838] dark:shadow-black px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 sm:w-auto sm:px-6 sm:py-3 sm:text-base cursor-pointer shadow-[0px_4px_6px_-4px_#7E43FF66,0px_10px_15px_-3px_#7E43FF66]
"
              >
                <svg
                  className="mr-2 h-4 w-4"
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
                Create Chat Assistant
              </button>
            </div>
          </div>
        </div>
            {/* Chat Bots Grid */}
            {isLoading("chatbots") || chatBots === null ? (
              <div className="grid grid-cols-1 gap-4 px-4 sm:gap-6 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : chatBots && chatBots.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 px-6 text-sm md:grid-cols-2 lg:grid-cols-3">
                {chatBots.map((chatBot) => {
                  const managed = isManagedBy(chatBot);
                  return (
                    <div
                      key={chatBot._id["$oid"]}
                      className="group relative flex flex-col justify-between rounded-[20px] border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md dark:border-gray-700 dark:bg-[#373838] pb-14"
                    >
{managed && (
  <div className="absolute bottom-4 right-4 flex gap-2">
    {/* Edit */}
    <div className="h-7 w-7 items-center rounded-full bg-transparent border border-[#bab9ff] dark:border-[#313131] p-1 text-center sm:h-[27px] sm:w-[27px] dark:bg-[#212121]">
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleEdit(chatBot._id["$oid"]);
        }}
        title="Edit"
        className="hover:text-primary-medium cursor-pointer text-gray-500 transition-colors dark:bg-[#212121]
 dark:hover:text-[#bab9ff]"
      >
        <MdEdit className="text-primary-medium h-4 w-4 dark:text-gray-300" />
      </button>
    </div>

    {/* Delete */}
    <div className="h-[27px] w-[27px] items-center rounded-full bg-transparent border border-[#bab9ff] dark:border-[#313131] p-1 text-center dark:bg-[#212121]">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setDeleteId(chatBot._id["$oid"]);
        }}
        title="Delete"
        className="cursor-pointer text-gray-500 transition-colors hover:text-red-500 dark:bg-[#212121]"
      >
        <MdDelete className="h-4 w-4 text-red-600 dark:text-red-500" />
      </button>
    </div>
  </div>
)}


                      <div>
                        <div className="mb-4 flex items-start justify-between gap-2">
                          <div className="flex flex-col gap-2 min-w-0">
                            <h3 className="line-clamp-2 pr-12 text-[16px] font-semibold text-gray-900 dark:text-[#AFAFAF]">
                              {chatBot.name}
                            </h3>
                            <p className="mb-6 line-clamp-3 text-[12px] leading-relaxed text-[#A894D1] dark:text-white">
                              {chatBot.description}
                            </p>
                          </div>
                          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-[#F2ECFF] bg-[#F8F5FF] dark:bg-white text-[#7C3AED]">
                            <MessageSquare className="h-6 w-6 dark:text-black" />
                          </div>
                        </div>

                        <div className="mb-3 flex items-center gap-2">
                          <User className="h-4 w-4 text-[#7E43FF] dark:text-[#AFAFAF]" />
                          <span className="text-[12px] font-semibold text-[#7E43FF] dark:text-[#AFAFAF]">
                            Available Agents (
                            {chatBot.agents ? chatBot.agents.length : 0})
                          </span>
                        </div>

                        <div className="flex flex-col gap-2">
                          {chatBot.agents &&
                            chatBot.agents.slice(0, 1).map((agent: any) => (
                              <div
                                key={agent._id?.["$oid"] || agent.id}
                                onClick={() => handleAgentClick(agent.slug)}
                                className="flex cursor-pointer items-center justify-between rounded-xl border border-[#D7C5FF] dark:border-[#313131] bg-[#F8F5FF] dark:bg-[#2A2B2E] p-2 transition-colors hover:border-[#7C3AED]/30 dark:hover:border-none"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center justify-center rounded-lg bg-white p-2 text-[#7C3AED] dark:text-black">
                                    <BotIcon className="h-4 w-4" />
                                  </div>
                                  <span className="text-[12px] font-medium text-gray-700 dark:text-white">
                                    {agent.name}
                                  </span>
                                </div>
                                <ExternalLink className="h-4 w-4 text-gray-400" />
                              </div>
                            ))}
                          {/* Fallback if no agents */}
                          {(!chatBot.agents || chatBot.agents.length === 0) && (
                            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-3 text-center text-sm text-gray-400">
                              No agents linked
                            </div>
                          )}
                        </div>
                      </div>

                      {/* <button
                        onClick={() => setCurrentChat(chatBot._id["$oid"])}
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-[#7E43FF] py-3 text-sm font-semibold text-[#7E43FF] transition-colors hover:bg-[#F3E8FF] focus:ring-2 focus:ring-[#7C3AED] focus:ring-offset-2 focus:outline-none"
                      >
                        <MessageSquare className="h-5 w-5" />
                        Start Chat
                      </button> */}
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Empty State */
              <div className="flex min-h-[400px] items-center justify-center">
                <div className="flex h-[350px] w-[357px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(139,92,246,0.1)] dark:bg-gray-800">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E8FF]">
                    <BotIcon className="h-8 w-8 text-[#7C3AED]" />
                  </div>

                  <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                    No Assistants Yet
                  </h3>
                  <p className="mb-8 max-w-[260px] text-sm text-gray-600 dark:text-gray-300">
                    You haven’t created any chat assistants yet. Start by
                    creating your first AI assistant.
                  </p>

                  <button
                    onClick={() => router.push("/chatbots/create")}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-6 py-3 text-sm font-medium text-white shadow-md transition-all hover:bg-[#6D28D9]"
                  >
                    <Plus className="h-4 w-4" />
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

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
              open={!!deleteId}
              onClose={() => setDeleteId(null)}
              onConfirm={() => deleteId && handleDelete(deleteId)}
              title="Delete Assistant"
              message="Are you sure you want to delete this assistant? This action cannot be undone."
            />
          </div>
        </div>
  );
};

export default Chatbots;
