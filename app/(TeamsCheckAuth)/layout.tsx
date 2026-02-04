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
  const [isTeams, setIsTeams] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };


  /* ---------------- THEME LOGIC ---------------- */
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode, isMounted]);
  /* --------------------------------------------- */

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const userId = localStorage.getItem("userId") || getCookie("userId");
        setIsTeams(getCookie("userId") && getCookie("userId") != "undefined" ? false : true);
        if (!userId || userId === "undefined") {
          setIsInitialLoading(false);
          router.replace("/");
        }


        const response = await serverFetch(
          `/query-records`,
          {
            documentQueries: [
              {
                collectionName: "session",
                query: {
                  userId,
                },
                options: {
                  sortBy: {
                    startedAt: "DESC",
                  },
                  limit: 20,
                  populate: [{ path: "chatId", from: "chat" }],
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
          onSelectConversation={(id) => isTeams ? router.push(`/teams?conversationId=${id}`) : router.push(`/chat?conversationId=${id}`)}
          onNewConversation={() => isTeams ? router.push(`/teams`) : router.push("/chat")}
          userRoles={userRoles}
        />
        <div className="flex-1 h-full overflow-hidden flex flex-col relative dark:bg-[#212121]">
          <MobileHeader onToggle={toggleMobileSidebar} />
          <div className="flex-1 overflow-y-auto dark:bg-[#212121]">
            {children}
          </div>
        </div>
      </div>
    </Suspense>
  );
}