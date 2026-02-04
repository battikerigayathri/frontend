"use client";
import SessionForm from "@/components/SessionForm";
import { serverFetch } from "@/utils/action";
import _ from "lodash";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";

const SessionCreate = () => {
  const [chat, setChat] = useState<any>({});
  const router = useRouter();
  const { id } = useParams();
  useEffect(() => {
    (async () => {
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "chat",
              query: {
                _id: id,
              },
            },
          ],
        },
        {
          cache: "no-store",
        },
      );

      setChat({ id, name: response?.data[0]?.[0].name });
    })();
  }, []);

  const handleSubmit = async (data: any) => {
    const response: any = await serverFetch(
      "/create-record",
      {
        collectionName: "session",
        payload: {
          user: data.user,
          chatId: id,
          startedAt: {
            $date: new Date().toISOString(),
          },
        },
      },
      {
        cache: "no-store",
      },
    );
    if (!_.isEmpty(response.data)) {
      toast.success("Session created successfully");
      window.location.href = `/chatbots/${id}/session/${response.data._id.$oid}`;
    } else {
      toast.error("Something went wrong");
    }
  };
  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#bab9ff]/10 to-primary-medium/20 py-8 dark:from-primary-dark/20 dark:to-gray-900">
      <Toaster
        toastOptions={{
          style: {
            background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
            color: "white",
          },
        }}
      />
      <SessionForm chat={chat} onSubmit={handleSubmit} />
    </div>
  );
};

export default SessionCreate;
