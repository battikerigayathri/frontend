"use client";
import Sidebar, { Conversation } from "@/components/Sidebar";
import { getCookie } from "cookies-next";
import { Suspense, useEffect, useState } from "react";
import { serverFetch } from "@/utils/action";
import { useRouter } from "next/navigation";
import MobileHeader from "@/components/MobileHeader";
import { authCheck } from "@/utils/functions";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const router = useRouter();

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const userId = getCookie("userId");
        if (!userId) {
          setIsInitialLoading(false);
          return;
        }


        const chats = await serverFetch(
          `/query-records`,
          {
            documentQueries: [
              {
                collectionName: "chat",
                query: {
                  slug: "general-assistant",
                },
              },
            ],
          },
          {
            cache: "no-store",
          },
        );

        const chatId = chats?.data?.[0][0]?.["_id"]?.["$oid"];

        if (chatId) {
          const response = await serverFetch(
            `/query-records`,
            {
              documentQueries: [
                {
                  collectionName: "session",
                  query: {
                    chatId,
                    userId,
                  },
                  options: {
                    sortBy: {
                      startedAt: "DESC",
                    },
                    limit: 20,
                  },
                },
              ],
            },
            {
              cache: "no-store",
            },
          );

          const fetchedConversations = await Promise.all(
            response?.data?.[0]?.map(async (session: any) => {
              return {
                id: session._id?.["$oid"],
                title: session?.title,
                description: session?.description,
                timestamp:
                  session?.startedAt.$date && new Date(session?.startedAt.$date),
                messageCount: 0,
              };
            }) || [],
          );
          setConversations(fetchedConversations);
        }
      } catch (error) {
        console.error("Failed to fetch conversations", error);
      } finally {
        setIsInitialLoading(false);
      }
    };



    const fetchUserRoles = async () => {
      try {
        const data = await authCheck();
        if (data?.data?.me?.roleAttribute) {
          const roles = data.data.me.roleAttribute
            .filter((r: any) => r.value?.type === "APPROVED")
            .map((r: any) => r.roleAttributeConfigId?.slug);
          setUserRoles(roles);
        }
      } catch (error) {
        console.error("Failed to fetch user roles", error);
      }
    };

    fetchUserRoles();
    fetchConversations();
  }, []);

  return (
    <Suspense>
      <div className="flex w-full h-screen overflow-hidden">

        <Sidebar
          isTeamsInterface={getCookie("userId") && getCookie("userId") != "undefined" ? false : true}
          darkMode={darkMode}
          isCollapsed={isCollapsed}
          setDarkMode={setDarkMode}
          toggleSidebar={toggleSidebar}
          isMobileOpen={isMobileOpen}
          toggleMobileSidebar={toggleMobileSidebar}
          conversations={conversations}
          isInitialLoading={isInitialLoading}
          onSelectConversation={(id) => router.push(`/chat?conversationId=${id}`)}
          onNewConversation={() => router.push("/chat")}
          userRoles={userRoles}
        />
        <div className="flex-1 h-full overflow-hidden flex flex-col relative">
          <MobileHeader onToggle={toggleMobileSidebar} />
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </Suspense>
  );
}