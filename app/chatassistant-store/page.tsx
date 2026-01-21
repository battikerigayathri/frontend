"use client";
import AgentStoreContent from "@/components/AgentStoreContent";
import { serverFetch } from "@/utils/action";
import { getCookie } from "cookies-next";
import React, { useEffect, useState } from "react";

export default function ChatAssistantStore() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const userId = await getCookie("userId");
        const teamsUserId = localStorage.getItem("userId");
        const response = await serverFetch(
          `/get-marketplace-agents/ASSISTANT/${userId && userId != "undefined" ? userId : teamsUserId}`,
          {},
          {
            cache: "no-store",
          },
          "GET",
        );
        if (response.error) {
          console.error(response.error.message);
        }
        setAgents(response?.data?.agents[0] || []);
      } catch (error: any) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAccessRequest = async (slug: string) => {
    const userId = await getCookie("userId");
    const teamsUserId = localStorage.getItem("userId");

    return await serverFetch(
      `/create-agent-access-request`,
      {
        slug: slug,
        user: userId && userId != "undefined" ? userId : teamsUserId,
      },
      {
        cache: "no-store",
      },
    );
  };

  return (
    <AgentStoreContent
      basePath="/chatassistant-store"
      agents={agents}
      isLoading={loading}
      onAccessRequest={handleAccessRequest}
    />
  );
}
