"use client";
import ToolForm from "@/components/ToolForm";
import Loader from "@/components/Loader";
import { useLoading } from "@/hooks/useLoading";
import { serverFetch } from "@/utils/action";
import _ from "lodash";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { useEffect, useState } from "react";
export default function SkillCreate({ edit = false, id }: { edit?: boolean, id?: string }) {
  const router = useRouter();
  const { isLoading, withLoading } = useLoading();
  const [skillData, setSkillData] = useState(null)
  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");

  const handleSubmit = withLoading(edit ? "updateTool" : "createTool", async (data: any) => {
    if (edit && id) {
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
        console.log(response, "update skill ")
        if (response.data) {
          toast.success("Tool updated successfully");
          setTimeout(() => router.push("/skill"), 1000);
        }
        else {
          toast.error("Something went wrong");
        }
      } catch (error) {
        toast.error("Failed to update tool");

      }
    } else {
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

  useEffect(() => {
    if (edit && id) {
      (async () => {

        const response = await serverFetch(
          "/get-record",
          {
            collectionName: "skillConfig",
            recordId: id,
          },
          {
            cache: "no-store",
          },
        );
        if (response?.data) {
          setSkillData(response?.data)
          console.log(response, "single agent")
        } else {
          toast.error("Something went wrong")
        }
      })()
    }
  }, [edit, id])
  return (
    <div className="min-h-screen bg-[#FCFAFF] py-4 dark:bg-[#0B0B14]">
      <Toaster
        toastOptions={{
          style: {
            background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
            color: "white",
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
      <ToolForm onSubmit={handleSubmit} isLoading={isLoading("createTool") || isLoading("updateTool")} skillData={skillData} />
    </div>
  );
}
