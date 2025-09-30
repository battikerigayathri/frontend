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
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    router.replace("/");
                  }}
                  className="inline-flex items-center rounded-lg border border-primary-medium/30 px-4 py-2 text-primary-dark transition-all duration-200 hover:border-primary-medium hover:bg-primary-medium/5"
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
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  Back to Home
                </button>
              </div>
            </div>
         
            <div className="flex flex-col items-center justify-center">
              <h1 className="mb-2 text-3xl font-bold text-primary-dark dark:text-white">
                Agents
              </h1>
              {/* <p className="text-primary-dark/70 dark:text-gray-300">
                Select a chat assistant to start interacting
              </p> */}
            </div>
            <div className="flex flex-row gap-2">

            <button
              onClick={() => router.push("/agent/create")}
              className="inline-flex cursor-pointer items-center rounded-lg bg-primary-medium px-6 py-3 text-base font-medium text-white transition-colors duration-200 hover:bg-primary-dark focus:ring-4 focus:ring-[#bab9ff] focus:outline-none"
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
              Create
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {agents.map((agent) => (
              <Bot
                key={agent._id["$oid"]}
                name={agent.name}
                description={agent.description}
                handleEdit={()=>handleEdit(agent._id["$oid"])}
                handleDelete={()=>handleDelete(agent._id["$oid"])}
managedBy={authCheckData?.roleAttribute?.some(
    (role: any) =>
      role?.roleAttributeConfigId?.slug === "RES_AI_SUPER_ADMIN" &&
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
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary-medium/30 bg-[#bab9ff]/30 dark:bg-primary-dark/30">
              <FaUser  className=' h-10 w-10 text-primary-medium dark:text-[#bab9ff]'/>
            </div>
            <h3 className="mb-2 text-xl font-semibold text-primary-dark dark:text-white">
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