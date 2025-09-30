"use client";
import AgentForm from "@/components/AgentForm";
import Loader from "@/components/Loader";
import { useLoading } from "@/hooks/useLoading";
import { serverFetch } from "@/utils/action";
import _ from "lodash";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const AgentCreate = ({edit=false,id}:{edit?:boolean,id?:string}) => {
  const [tools, setTools] = useState([]);
  const router =useRouter()
  const { isLoading, withLoading } = useLoading();
  const [agentData,setAgentData]=useState(null)
  useEffect(() => {
    const fetchTools = withLoading("tools", async () => {
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "skillConfig",
              query: {},
            },
          ],
        },
        {
          cache: "no-store",
        },
      );

      setTools(
        response?.data[0]?.map((tool: any) => ({
          id: tool?._id?.["$oid"],
          name: tool?.name,
        })) || [],
      );
    });

    fetchTools();
  }, [withLoading]);
useEffect(()=>{
if(edit&&id){
  (async()=>{

    const response = await serverFetch(
    "/get-record",
        {
          collectionName: "agentConfig",
          recordId:id,
        },
    {
      cache: "no-store",
    },
  );
  if(response?.data){
    setAgentData(response?.data)
    console.log(response,"single agent")
  }else {
    toast.error("Something went wrong")
  }
  })()
}
},[edit,id])
  const handleSubmit = withLoading(edit?"updateAgent":"createAgent", async (data: any) => {
    if(edit &&id){
try{
  console.log(data,"data")
  const response = await serverFetch(
        "/update-record",
      {
    "collectionName": "agentConfig",
    "recordId": id,
    "document": data
},
        {
          cache: "no-store",
        },
      );
      console.log(response,"update skill ")
      if(response.data){
                  toast.success("Agent updated successfully");
router.back()
      }
      else {
          toast.error("Something went wrong");
        }
}catch(error){
        toast.error("Failed to update agent");

}
    }else{

      try {
        const response: any = await serverFetch("/agent/create", data, {
          cache: "no-store",
        });
        if (!_.isEmpty(response.data)) {
          toast.success("Agent created successfully");
          // Optional: redirect after successful creation
          // router.push("/chatbots/create");
        } else {
          toast.error("Something went wrong");
        }
      } catch (error) {
        toast.error("Failed to create agent");
      }
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#bab9ff]/10 to-primary-medium/20 py-8 dark:from-primary-dark/20 dark:to-gray-900">
      <Toaster
        toastOptions={{
          style: {
            background: "#7a58ff",
            color: "#fff",
          },
          success: {
            style: {
              background: "#7a58ff",
              color: "#fff",
            },
          },
          error: {
            style: {
              background: "#4800b6",
              color: "#fff",
            },
          },
        }}
      />
      {isLoading("createAgent") && (
        <Loader
          fullScreen
          variant="spinner"
          size="lg"
          text="Creating your agent..."
        />
      )}
      <AgentForm
        availableTools={tools}
        onSubmit={handleSubmit}
        isLoading={isLoading("createAgent")}
        isLoadingTools={isLoading("tools")}
        agentData={agentData}
      />
    </div>
  );
};

export default AgentCreate;
