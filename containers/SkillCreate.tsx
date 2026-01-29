"use client";
import ToolForm from "@/components/ToolForm";
import Loader from "@/components/Loader";
import { useLoading } from "@/hooks/useLoading";
import { serverFetch } from "@/utils/action";
import _ from "lodash";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { useEffect, useState } from "react";
export default function SkillCreate({edit=false,id}:{edit?:boolean,id?:string}) {
  const router = useRouter();
  const { isLoading, withLoading } = useLoading();
const [skillData,setSkillData]=useState(null)
  const handleSubmit = withLoading(edit?"updateTool":"createTool", async (data: any) => {
    if(edit&&id){
try {
    const response = await serverFetch(
        "/update-record",
      {
    "collectionName": "skillConfig",
    "recordId": id,
    "document": data
},
        {
          cache: "no-store",
        },
      );
      console.log(response,"update skill ")
      if(response.data){
                  toast.success("Tool updated successfully");
setTimeout(() => router.push("/skill"), 1000);
      }
      else {
          toast.error("Something went wrong");
        }
} catch (error) {
      toast.error("Failed to update tool");
  
}
    }else{
    try {
      const response: any = await serverFetch("/tool/create", data, {
        cache: "no-store",
      });
      if (!_.isEmpty(response.data)) {
        toast.success("Tool created successfully");
        // Optional: redirect after successful creation
        // router.push("/agent/create");
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to create tool");
    }
  }
  });

  useEffect(()=>{
if(edit&&id){
  (async()=>{

    const response = await serverFetch(
    "/get-record",
        {
          collectionName: "skillConfig",
          recordId:id,
        },
    {
      cache: "no-store",
    },
  );
  if(response?.data){
    setSkillData(response?.data)
    console.log(response,"single agent")
  }else {
    toast.error("Something went wrong")
  }
  })()
}
},[edit,id])
  return (
    <div className="min-h-screen bg-[#FCFAFF] py-4 dark:from-primary-dark/20 dark:to-gray-900">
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
      {/* {isLoading("createTool") && (
        <Loader
          fullScreen
          variant="spinner"
          size="lg"
          text="Creating your tool..."
        />
      )} */}
      <ToolForm onSubmit={handleSubmit} isLoading={isLoading("createTool") || isLoading("updateTool")} skillData={skillData}/>
    </div>
  );
}
