"use client"
import Bot from '@/components/Bot';
import { SkeletonCard } from '@/components/Loader';
import useLoading from '@/hooks/useLoading';
import { serverFetch } from '@/utils/action';
import { authCheck } from '@/utils/functions';
import { getCookie } from 'cookies-next';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { FaTools } from "react-icons/fa";
import { FaUser } from "react-icons/fa";
function AgentsContainer() {
      const { isLoading, withLoading } = useLoading();
        const [agents, setAgents] = useState<any[]>([]);
        const [deletingAgent,setIsDeletingAgent]=useState(false)
          const [authCheckData, setAuthCheckData] = useState<any>(null);
        
      const router =useRouter()
    useEffect(() => {
        const fetchAgents = withLoading("agents", async () => {
          const response = await serverFetch(
            "/query-records",
            {
              documentQueries: [
                {
                  collectionName: "agentConfig",
                  query: {},
                  options: {

                  },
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
          console.log(authResponse,"auth check")
          setAuthCheckData(authResponse?.data?.me);
        };
        checkAuth();
      }, []);
      console.log("agents",agents)

      const handleDelete=async(id:string)=>{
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
 
      }
          const handleEdit=(id:string)=>{
router.push(`/agent/${id}/edit`)
 
      }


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
    className="flex items-center text-[#000] transition-all duration-200 hover:text-primary-dark/80"
  >
    {/* Circular bordered icon */}
    <span
      className="mr-2 flex h-8 w-8 items-center justify-center rounded-full border border-primary-medium/40 
                 transition-all duration-200 hover:border-primary-medium hover:bg-primary-medium/10"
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
          d="M15 19l-7-7 7-7"
        />
      </svg>
    </span>
    <span className="text-sm font-medium">Back to Home</span>
  </button>
</div>

            </div>
         
            <div className="flex flex-col items-center justify-center">
<h1
  className="mb-2 text-3xl font-bold bg-clip-text text-transparent 
             bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
             dark:bg-gray-700"
>
  Agents
</h1>

              {/* <p className="text-primary-dark/70 dark:text-gray-300">
                Select a chat assistant to start interacting
              </p> */}
            </div>
<div className="flex flex-row gap-2">
  <button
    onClick={() => router.push("/agent/create")}
    className="inline-flex cursor-pointer items-center rounded-lg 
               bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
               px-6 py-3 text-base font-medium text-white 
               transition-all duration-300 
               hover:opacity-90 hover:shadow-lg 
               focus:outline-none focus:ring-4 focus:ring-[#D946EF]/30"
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
        ) : agents && agents.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 text-sm">
            {agents.map((agent) => (
              <Bot
                key={agent._id["$oid"]}
                name={agent.name}
                role={agent.roles}
                description={agent.description}
                handleEdit={()=>handleEdit(agent._id["$oid"])}
                handleDelete={()=>handleDelete(agent._id["$oid"])}
managedBy={authCheckData?.roleAttribute?.some(
    (role: any) =>
      role?.roleAttributeConfigId?.slug === "VGEN_AI_SUPER_ADMIN" &&
      role?.value?.type === "APPROVED"
  ) ||
  agent?.managedBy?.some(
    (item: any) => item?.$oid === getCookie("userId") || true
  )}
               icon={  <img
    src={agent?.icon??"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"}
    alt={"agent"}
    className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
  />}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="py-12 text-center">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#D55AF1] bg-[#bab9ff]/30 dark:bg-primary-dark/30">
              <FaUser  className=' h-10 w-10 text-[#D55AF1] dark:text-[#bab9ff]'/>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-[#D55AF1] dark:text-white">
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
    </div>  )
}

export default AgentsContainer



{/* Empty State */}
<div className="flex min-h-[400px] items-center justify-center">
  <div className="w-[357px] h-[428px] rounded-2xl bg-white dark:bg-gray-800 shadow-[0_10px_30px_rgba(139,92,246,0.1)] p-8 flex flex-col items-center justify-center text-center">
    {/* Plus Icon */}
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-[#8B5CF6]/10 via-[#A855F7]/10 to-[#D946EF]/10 mb-6">
      <svg
        className="h-8 w-8 text-primary-medium dark:text-[#bab9ff]"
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
    <p className="mb-8 text-sm text-gray-600 dark:text-gray-300 max-w-[260px]">
      Start by creating your first intelligent agent. Once created, you can
      configure tools, publish to the marketplace, and interact via chat.
    </p>

    {/* Button */}
    <button
      onClick={() => router.push("/agent")}
      className="inline-flex items-center justify-center gap-2 rounded-lg
      bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF]
      px-6 py-3 text-sm font-medium text-white
      transition-all duration-300 hover:opacity-90
      focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none shadow-md"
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
</div>
