"use client";
import Bot from "@/components/Bot";
import { SkeletonCard } from "@/components/Loader";
import useLoading from "@/hooks/useLoading";
import { serverFetch } from "@/utils/action";
import { authCheck } from "@/utils/functions";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaTools } from "react-icons/fa";
import { FaUser } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
function AgentsContainer() {
  const { isLoading, withLoading } = useLoading();
  const [agents, setAgents] = useState<any[] | null>(null);
  const [deletingAgent, setIsDeletingAgent] = useState(false);
  const [authCheckData, setAuthCheckData] = useState<any>(null);

  const router = useRouter();
  useEffect(() => {
    const fetchAgents = withLoading("agents", async () => {
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "agentConfig",
              query: {},
              options: {},
            },
          ],
        },
        {
          cache: "no-store",
        },
      );

      setAgents(response?.data[0] || []);
    });

    fetchAgents();
  }, [withLoading]);
  useEffect(() => {
    const checkAuth = async () => {
      const authResponse = await authCheck();
      console.log(authResponse, "auth check");
      setAuthCheckData(authResponse?.data?.me);
    };
    checkAuth();
  }, []);
  console.log("agents", agents);

  const handleDelete = async (id: string) => {
    try {
      const response = await serverFetch(
        "/delete-record",
        {
          collectionName: "agentConfig",
          recordId: id,
        },
        {
          cache: "no-store",
        },
      );

      if (response.data) {
        setAgents((prev) => prev.filter((c) => c._id["$oid"] !== id));
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to delete session");
    } finally {
      setIsDeletingAgent(false);
    }
  };
  const handleEdit = (id: string) => {
    router.push(`/agent/${id}/edit`);
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] px-4 py-3 dark:bg-[#0B0B14]
">
      {/* <div className="mb-4 flex items-center gap-2 sm:mb-8">
        <button
          onClick={() => {
            router.replace("/");
          }}
          className="hover:text-primary-dark/80 flex items-center text-[#000] transition-all duration-200"
        >
          
          <FiArrowLeft className="h-4 w-4 text-[#AB85FF] sm:h-5 sm:w-5" />
          <p className="text-[#AB85FF]">My Agents</p>
        </button>
      </div> */}
      <div className="
  rounded-lg
  border border-[#F2ECFF]
  bg-white
  
  dark:border-[#2A2A3A]
  dark:bg-[#111827]
  px-4 py-3
">

        {/* Header */}
        <div className="mb-8 border-b border-[#F2ECFF] px-6 py-3 dark:border-[#2A2A3A]
">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <h1 className="mb-2 text-xl font-normal text-[#4C2899] sm:text-2xl md:text-3xl dark:text-[#E5D9FF]
">
                My Agents
              </h1>

              <p className="max-w-2xl text-sm text-[#A894D1] sm:text-base dark:text-[#9CA3AF]
">
                Discover and develop customized AI agents tailored for
                enterprise environments - combining organizational policies and
                specialized operational capabilities.
              </p>
            </div>
            <div className="flex flex-row gap-2">
              <button
                onClick={() => router.push("/agent/create")}
                className="inline-flex w-full items-center justify-center rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 sm:w-auto sm:px-6 sm:py-3 sm:text-base cursor-pointer shadow-[0px_4px_6px_-4px_#7E43FF66,0px_10px_15px_-3px_#7E43FF66]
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
                Create New Agent
              </button>
            </div>
          </div>
        </div>

        {/* Chat Bots Grid */}
        {isLoading("agents") || agents === null ? (
          <div className="grid grid-cols-1 gap-4 px-4 sm:gap-6 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : agents && agents.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 px-6 text-sm md:grid-cols-2 lg:grid-cols-4">
            {agents.map((agent) => (
              <Bot
                key={agent._id["$oid"]}
                name={agent.name}
                role={agent.roles}
                description={agent.description}
                handleEdit={() => handleEdit(agent._id["$oid"])}
                handleDelete={() => handleDelete(agent._id["$oid"])}
                managedBy={
                  authCheckData?.roleAttribute?.some(
                    (role: any) =>
                      role?.roleAttributeConfigId?.slug ===
                      "VGEN_AI_SUPER_ADMIN" &&
                      role?.value?.type === "APPROVED",
                  ) ||
                  agent?.managedBy?.some(
                    (item: any) => item?.$oid === getCookie("userId") || true,
                  )
                }
                icon={
                  <img
                    src={
                      agent?.icon ??
                      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"
                    }
                    alt={"agent"}
                    className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
                  />
                }
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="px-4 py-8 text-center sm:px-6 sm:py-12">
            <div className="dark:bg-primary-dark/30 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D55AF1] bg-[#bab9ff]/30 sm:mb-6 sm:h-20 sm:w-20 md:h-24 md:w-24">
              <FaUser className="h-6 w-6 text-[#D55AF1] sm:h-8 sm:w-8 md:h-10 md:w-10 dark:text-[#bab9ff]" />
            </div>

            <h3 className="mb-2 text-base font-semibold text-[#D55AF1] sm:text-lg md:text-xl dark:text-white">
              No Agents Yet
            </h3>
          </div>
        )}

        {/* Chat Sessions Modal/Component */}
        {/* {currentChat && (
          <ChatSessions
            chatId={currentChat}
            sessions={sessions}
            handleClose={() => setCurrentChat("")}
            isLoading={isLoading("sessions")}
          />
        )} */}
      </div>
    </div>
  );
}

export default AgentsContainer;

{
  /* Empty State */
}
<div className="flex min-h-[400px] items-center justify-center">
  <div className="flex h-[428px] w-[357px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(139,92,246,0.1)] dark:bg-gray-800">
    {/* Plus Icon */}
    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-[#8B5CF6]/10 via-[#A855F7]/10 to-[#D946EF]/10">
      <svg
        className="text-primary-medium h-8 w-8 dark:text-[#bab9ff]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 6v12m6-6H6"
        />
      </svg>
    </div>

    {/* Text */}
    <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
      No Agents Yet
    </h3>
    <p className="mb-8 max-w-[260px] text-sm text-gray-600 dark:text-gray-300">
      Start by creating your first intelligent agent. Once created, you can
      configure tools, publish to the marketplace, and interact via chat.
    </p>

    {/* Button */}
    <button
      onClick={() => router.push("/agent/create")}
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
      Create New Agent
    </button>
  </div>
</div>;
