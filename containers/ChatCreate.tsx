"use client";
import ChatForm from "@/components/ChatForm";
import { serverFetch } from "@/utils/action";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useLoading } from "@/hooks/useLoading";
import Loader from "@/components/Loader";

const ChatCreate = ({ edit = false, id }: { edit?: boolean, id?: string }) => {
  const router = useRouter();
  const { isLoading, withLoading } = useLoading();
  const [agents, setAgents] = useState([]);
  const [chatData, setChatData] = useState(null)

  useEffect(() => {
    (async () => {
      const repsonse = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "agentConfig",
              query: {},
            },
          ],
        },
        {
          cache: "no-store",
        },
      );

      setAgents(
        repsonse?.data[0].map((agent: any) => ({
          id: agent?._id?.["$oid"],
          name: agent?.name,
        })),
      );
    })();
  }, []);

  const handleSubmit = withLoading(edit ? "updateChat" : "createChat", async (data: any) => {
    if (edit && id) {
      try {
        const response = await serverFetch(
          "/update-record",
          {
            "collectionName": "chat",
            "recordId": id,
            "document": data
          },
          {
            cache: "no-store",
          },
        );
        console.log(response, "update chatbot ")
        if (response.data) {
          toast.success("Chatbot updated successfully");
          router.back()
        }
        else {
          toast.error("Something went wrong");
        }
      } catch (error) {
        toast.error("Failed to update tool");

      }
    } else {

      const response: any = await serverFetch(
        "/create-record",
        {
          collectionName: "chat",
          payload: data,
        },
        {
          cache: "no-store",
        },
      );
      if (!_.isEmpty(response.data)) {
        toast.success("Chatbot created successfully");
        router.push("/chatbots")
        // router.push(`/chatbots/${response.data._id.$oid}/session/create`);
      } else {
        toast.error("Something went wrong");
      }
    }
  });

  useEffect(() => {
    if (edit && id) {
      (async () => {

        const response = await serverFetch(
          "/get-record",
          {
            collectionName: "chat",
            recordId: id,
          },
          {
            cache: "no-store",
          },
        );
        if (response?.data) {
          setChatData(response?.data)
          console.log(response, "single agent")
        } else {
          toast.error("Something went wrong")
        }
      })()
    }
  }, [edit, id])

  return (
    <div className="min-h-screen">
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
      {isLoading("createChat") && (
        <Loader
          fullScreen
          variant="spinner"
          size="lg"
          text="Creating your assistant..."
        />
      )}
      {isLoading("updateChat") && (
        <Loader
          fullScreen
          variant="spinner"
          size="lg"
          text="Updating your assistant..."
        />
      )}
      <ChatForm availableAgents={agents} onSubmit={handleSubmit} chatData={chatData} isLoading={isLoading("createChat") || isLoading("updateChat")} />
    </div>
  );
};

export default ChatCreate;
