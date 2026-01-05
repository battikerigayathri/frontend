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
function ToolsContainer() {
  const { isLoading, withLoading } = useLoading();
  const [tools, setTools] = useState<any[]>([]);
  const [deletingTool, setIsDeletingTool] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const fetchAgents = withLoading("agents", async () => {
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "skillConfig",
              query: {},
              options: {},
            },
          ],
        },
        {
          cache: "no-store",
        },
      );

      setTools(response?.data[0] || []);
    });

    fetchAgents();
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
  const handleDelete = async (id: string) => {
    try {
      const response = await serverFetch(
        "/delete-record",
        {
          collectionName: "skillConfig",
          recordId: id,
        },
        {
          cache: "no-store",
        },
      );

      if (response.data) {
        setTools((prev) => prev.filter((c) => c._id["$oid"] !== id));
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to delete tool");
    } finally {
      setIsDeletingTool(false);
    }
  };
  const handleEdit = (id: string) => {
    router.push(`/skill/${id}/edit`);
  };
  return (
    <div className="min-h-screen bg-[#FCFAFF] px-4 pb-8 sm:px-6 lg:px-10 dark:bg-gray-900">
      <div className="py-4 text-left sm:py-6">
        <button
          onClick={() => {
            router.replace("/");
          }}
          className="hover:text-primary-dark/80 flex items-center gap-1 text-[#000] transition-all duration-200"
        >
          {/* Circular bordered icon */}

          <FiArrowLeft className="h-5 w-5 text-[#AB85FF]" />

          <span className="text-sm font-medium text-[#AB85FF]">My Agents</span>
        </button>
      </div>
      <div className="mx-auto max-w-7xl rounded-xl border border-[#F2ECFF] bg-[#FFFFFF] pb-4 shadow-[0px_10px_20px_-4px_#7E43FF0F] sm:rounded-2xl">
        {/* Header */}
        <div className="mb-8 border-b border-[#F2ECFF] px-6 py-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <h1 className="mb-2 text-xl font-normal text-[#4C2899] sm:text-2xl lg:text-3xl">
                Tools
              </h1>
              <p className="text-sm text-[#A894D1] sm:text-base dark:text-gray-300">
                Develop enterprise-ready tools that combine internal knowledge,
                business rules, and advanced capabilities.
              </p>
            </div>
            <div className="flex w-full flex-row sm:w-auto">
              <button
                onClick={() => router.push("/skill/create")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] px-4 py-2.5 text-sm font-medium text-white shadow-[0px_4px_6px_-4px_#7E43FF66,_0px_10px_15px_-3px_#7E43FF66] transition-all duration-300 hover:opacity-90 hover:shadow-lg focus:ring-4 focus:ring-[#D946EF]/30 focus:outline-none active:scale-[0.98] sm:w-auto sm:px-6 sm:py-3 sm:text-base"
              >
                <svg
                  className="h-4 w-4 sm:h-5 sm:w-5"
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

                <span className="whitespace-nowrap">Create Tool</span>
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
        ) : tools && tools.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 px-6 md:grid-cols-2 lg:grid-cols-3">
            {tools.map((tools) => (
              <Bot
                key={tools._id["$oid"]}
                name={tools.name}
                description={tools.description}
                handleEdit={() => handleEdit(tools._id["$oid"])}
                handleDelete={() => handleDelete(tools._id["$oid"])}
                managedBy={
                  authCheckData?.roleAttribute?.some(
                    (role: any) =>
                      role?.roleAttributeConfigId?.slug ===
                        "VGEN_AI_SUPER_ADMIN" &&
                      role?.value?.type === "APPROVED",
                  ) ||
                  tools?.managedBy?.some(
                    (item: any) => item?.$oid === getCookie("userId") || true,
                  )
                }
                icon={
                  <div className="rounded-xl border border-gray-400 p-3">
                    <FaTools className="text-primary-medium h-6 w-6 dark:text-[#bab9ff]" />
                  </div>
                }
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="py-12 text-center">
            <div className="dark:bg-primary-dark/30 mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#D55AF1] bg-[#bab9ff]/30">
              <FaTools className="h-10 w-10 text-[#D55AF1] dark:text-[#bab9ff]" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-[#D55AF1] dark:text-white">
              No Tools Yet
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

export default ToolsContainer;
