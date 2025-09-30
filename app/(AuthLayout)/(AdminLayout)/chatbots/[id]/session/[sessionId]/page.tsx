"use client";
import { serverFetch } from "@/utils/action";
import Box from "@/components/atoms/box";
import Puppy from "@/components/molecules/input";
import { useEffect, useState } from "react";

import { Text } from "@/components/atoms/text";
import FileList from "@/components/FileList";
import { useParams } from "next/navigation";
import Chatbots from "@/containers/Chatbots";
import Link from "next/link";
export default function Home() {
  const params = useParams();
  const [chatInfo, setChatInfo] = useState<any>({});
  const [messages, setMessages] = useState([
    {
      text: "Hi there! 👋 I'm your virtual assistant, here to help you with any questions or tasks you may have. How can I assist you today?",
      type: "agent",
    },
  ]);
  const handleSendMessage = async (message: string, documentId?: string) => {
    try {
      const response = await serverFetch(
        `/chat/${params.id}/session/${params.sessionId}/ask`,
        {
          question: message,
        },
        {
          cache: "no-store",
        },
      );
      if (response.error) {
        throw new Error(response.error.message);
      }

      return response;
    } catch (error: any) {
      throw new Error(error.message);
    }
  };
  useEffect(() => {
    console.log(messages, "messages");
  }, [messages]);

  useEffect(() => {
    (async () => {
      try {
        const response = await serverFetch(
          `/get-record`,
          {
            collectionName: "chat",
            recordId: params?.id,
          },
          {
            cache: "no-store",
          },
        );
        if (response.error) {
          throw new Error(response.error.message);
        }

        setChatInfo(response?.data);
      } catch (error: any) {
        throw new Error(error.message);
      }
    })();

    (async () => {
      try {
        const response = await serverFetch(
          `/query-records`,
          {
            documentQueries: [
              {
                collectionName: "agentInteractions",
                query: {
                  session: params.sessionId,
                },
              },
            ],
          },
          {
            cache: "no-store",
          },
        );
        if (response.error) {
          throw new Error(response.error.message);
        }
        const userInteractions: {
          text: string;
          type: string;
        }[] = [];
        response?.data?.[0]?.forEach((item: any) => {
          userInteractions.push({
            text: item?.userMessage,
            type: "user",
          });
          userInteractions.push({
            text: item?.agentResponse,
            type: "agent",
          });
        });
        setMessages([...messages, ...userInteractions]);
        console.log(response?.data, "response from wuery recordsd");
      } catch (error: any) {
        throw new Error(error.message);
      }
    })();
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#bab9ff]/10 to-primary-medium/20 py-8 dark:from-primary-dark/20 dark:to-gray-900">
      <div className="mx-auto max-w-7xl px-6">
        <Puppy
          key={messages.length}
          messages={messages}
          onSendMessage={handleSendMessage}
          windowName={chatInfo?.name}
        />

        <div className="mt-8 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg bg-primary-medium px-6 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-primary-dark hover:shadow-primary-medium/25"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Go To Home
          </Link>
        </div>
      </div>
    </div>
  );
}
