"use client";
import AgentDetailsContent from "@/components/AgentDetailsContent";
import { serverFetch } from "@/utils/action";
import { getCookie } from "cookies-next";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { use } from "react";

export default function AgentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [agent, setAgent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
const searchParams=useSearchParams();
const type=searchParams.get("type")
console.log(type,"type")
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const userId = await getCookie("userId");
        const teamsUserId = localStorage.getItem("userId");
        const response = await serverFetch(
          `/get-agent-details/${type=="chat-assistants"?"assistant":"agent"}/${id}/${userId && userId != "undefined" ? userId : teamsUserId}`,
          {},
          {
            cache: "no-store",
          },
          "GET",
        );
        if (response.error) {
          console.error(response.error.message);
        }
        setAgent(response?.data?.agents[0][0] || null);
      } catch (error: any) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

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
    <AgentDetailsContent
      id={id}
      agent={agent}
      isLoading={loading}
      onAccessRequest={handleAccessRequest}
    />
  );
}
