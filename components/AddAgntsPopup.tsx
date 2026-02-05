"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { GridItem } from "./acertinityComponents/border-animation-card";
import { BiSearch } from "react-icons/bi";
import Link from "next/link";
import { set } from "lodash";
import { serverFetch } from "@/utils/action";
import toast from "react-hot-toast";

type Agent = {
  id: string;
  name: string;
  slug: string;
  image: string;
  is_public?: boolean;
  _id?: any;
};

const getAgentId = (agent: any) => {
  if (!agent) return null;
  return agent.id || agent._id?.$oid || agent._id || null;
};

export default function AddAgentPopup({
  isOpen,
  setIsOpen,
  listAgents = [],
  selectedAgents,
  setSelectedAgents,
  conversationId,
  loading,
  authCheckData,
  chatConfig,
  setChatConfig,
  chatAssistants: passedChatAssistants,
  setConversationCreated,
  setConversations,
  setCurrentConversationId,
  setMessages,
  creatingDummyConversation
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  listAgents?: Agent[];
  selectedAgents?: Agent[];
  setSelectedAgents?: any;
  conversationId?: any;
  loading?: boolean;
  authCheckData?: any;
  chatConfig?: any;
  setChatConfig?: any;
  chatAssistants?: Agent[];
  setConversationCreated?: (value: boolean) => void;
  setConversations?: React.Dispatch<React.SetStateAction<any[]>>;
  setCurrentConversationId?: (value: string | null) => void;
  setMessages?: (value: any[]) => void;
  creatingDummyConversation?: (assistant: any) => void;
}) {
  const [viewType, setViewType] = useState<"tab" | "card">("card");
  const previousConversationIdRef = useRef<string | null>(null);
  const agentBeforeRef = useRef<Agent[] | null>([]);
  const [chatAssistants, setChatAssistants] = useState<Agent[]>([]);
  // console.log("chatAssistants", chatAssistants);
  const [loadingChatAssistants, setLoadingChatAssistants] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");


  const approvedAuthRoleSlugs = useMemo(() => {
    return (
      authCheckData?.roleAttribute
        ?.filter((r: any) => r.value?.type === "APPROVED")
        ?.map((r: any) => r.roleAttributeConfigId?.slug)
        ?.filter(Boolean) || []
    );
  }, [authCheckData]);

  const toVgenAiRoleSlug = (slug?: string) => {
    if (!slug) return "";
    return `VGEN_AI_${slug.toUpperCase().replaceAll("-", "_")}`;
  };


  const allowedChatAssistants: Agent[] = useMemo(() => {
    if (!chatAssistants.length) return [];

    return chatAssistants.filter((assistant: any) => {
      if (assistant.is_public) return true;

      const roleSlug = toVgenAiRoleSlug(assistant.slug);
      return approvedAuthRoleSlugs.includes(roleSlug);
    });
  }, [chatAssistants, approvedAuthRoleSlugs]);


  const fetchChatAssistants = async () => {
    try {
      setLoadingChatAssistants(true);
      const response = await serverFetch(
        "/query-records",
        {
          documentQueries: [
            {
              collectionName: "chat",
              query: {},
              options: {
                populate: [
                  {
                    path: "agents",
                    from: "agentConfig",
                  },
                ],
              },
            },
          ],
        },
        { cache: "no-store" },
      );

      const fetchedAgents = response?.data?.[0] || [];
      const mappedAgents = fetchedAgents.map((agent: any) => ({
        ...agent,
        id: getAgentId(agent),
      }));

      setChatAssistants(mappedAgents);
    } catch (err) {
      toast.error("Failed to load chat assistants");
    } finally {
      setLoadingChatAssistants(false);
    }
  };


  useEffect(() => {
    if (isOpen) {
      if (passedChatAssistants && passedChatAssistants.length > 0) {
        setChatAssistants(passedChatAssistants);
      } else {
        fetchChatAssistants();
      }
    }
  }, [isOpen, passedChatAssistants]);


  // const combinedAgents: Agent[] = useMemo(() => {
  //   return [...listAgents, ...allowedChatAssistants];
  // }, [listAgents, allowedChatAssistants]);

  // const filteredAgents = useMemo(() => {
  //   if (!searchTerm) return combinedAgents;
  //   return combinedAgents.filter((agent) =>
  //     agent.name.toLowerCase().includes(searchTerm.toLowerCase()),
  //   );
  // }, [combinedAgents, searchTerm]);

  const filteredAssistants = useMemo(() => {
    if (!searchTerm) return allowedChatAssistants;

    return allowedChatAssistants.filter((assistant) =>
      assistant.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [allowedChatAssistants, searchTerm]);


  //  useEffect(() => {
  //     console.log('Selected Agents:', selectedAgents);
  //     localStorage.setItem(conversationId, JSON.stringify(selectedAgents));
  //   }, [selectedAgents]);

  //     useEffect(() => {
  //     if (conversationId) {
  //       const saved = localStorage.getItem(conversationId);
  //       if (saved) {
  //         setSelectedAgents(JSON.parse(saved));
  //       } else {
  //         setSelectedAgents([]);
  //       }
  //     }
  //   }, [conversationId]);

  // Load from localStorage when conversationId changes (or on first load)
  // Load from localStorage when conversationId changes
  const [hydratedConversationId, setHydratedConversationId] = useState<
    string | null
  >(null);

  // Load selectedAgents on first load of each conversation
  useEffect(() => {
    if (conversationId && conversationId !== hydratedConversationId) {
      const saved = localStorage.getItem(conversationId);
      // console.log("Hydrating from storage for:", conversationId, saved);
      if (saved) {
        try {
          setSelectedAgents(JSON.parse(saved));
        } catch (e) {
          // console.error("Error parsing agents from storage", e);
          setSelectedAgents([]);
        }
      } else {
        setSelectedAgents([]);
      }
      setHydratedConversationId(conversationId); // Mark this conversation as hydrated
    }
  }, [conversationId, hydratedConversationId]);

  // Save selectedAgents ONLY after hydration and when they change
  useEffect(() => {
    if (conversationId && hydratedConversationId === conversationId) {
      const existing = localStorage.getItem(conversationId);
      const current = JSON.stringify(selectedAgents);

      if (existing !== current) {
        localStorage.setItem(conversationId, current);
        // console.log("Saved to localStorage for:", conversationId, selectedAgents);
      }
    }
  }, [selectedAgents, conversationId, hydratedConversationId]);

  // const isAgentSelected = (agent: Agent) => {
  //   const agentId = getAgentId(agent);
  //   const chatConfigId = getAgentId(chatConfig);

  //   return (
  //     selectedAgents?.some((a) => getAgentId(a) === agentId) ||
  //     (chatConfigId === agentId) ||
  //     (chatConfig?.slug === agent?.slug)
  //   );
  // };

  const isAssistantSelected = (assistant: Agent) => {
    return (
      chatConfig?.slug === assistant.slug ||
      getAgentId(chatConfig) === getAgentId(assistant)
    );
  };

  const handleAssistantSelect = (assistant: Agent) => {
    if (setChatConfig) setChatConfig(assistant);
    if (setSelectedAgents) setSelectedAgents([]);

    if (setConversations) setConversations((prev: any[]) => prev.filter((c: any) => c.id !== "NEW"));
    if (setMessages) setMessages([]);
    if (creatingDummyConversation) creatingDummyConversation(assistant);

    setIsOpen(false);
  };


  const handleAgentToggle = (agent: Agent) => {
    // Check if the selected item is an Assistant
    const isAssistant = allowedChatAssistants.some((a) => getAgentId(a) === getAgentId(agent));

    if (isAssistant) {
      // If selecting an assistant, set it as chat config and clear agents
      if (setChatConfig) setChatConfig(agent);
      if (setSelectedAgents) setSelectedAgents([]);

      if (setConversations) setConversations((prev: any[]) => prev.filter((c: any) => c.id !== "NEW"));
      if (setMessages) setMessages([]);
      if (creatingDummyConversation) creatingDummyConversation(agent);

      setIsOpen(false);
      return;
    }

    // If selecting an agent and current assistant is NOT General Assistant (e.g. HR Assistant), switch to General Assistant
    if (chatConfig?.slug !== "general-assistant" && !isAssistantSelected(agent)) {
      const generalAssistant = chatAssistants.find(
        (a) => a.slug === "general-assistant",
      );
      if (generalAssistant) {
        if (setChatConfig) setChatConfig(generalAssistant);
        if (setSelectedAgents) setSelectedAgents([agent]);
        return;
      }
    }

    // Normal Agent toggle
    setSelectedAgents((prev: Agent[]) => {
      const agentId = getAgentId(agent);
      return isAssistantSelected(agent)
        ? prev.filter((a) => getAgentId(a) !== agentId)
        : [...prev, agent];
    });
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto bg-black/70">
          <div className="relative max-h-full w-full max-w-3xl p-4">
            <GridItem
              area="md:[grid-area:3/1/4/13] xl:[grid-area:2/8/3/13]"
              children={
                <div className="relative rounded-2xl bg-white shadow-sm dark:bg-[#212121]">
                  {/* Header */}
                  <div className="flex flex-row items-center justify-between gap-3 rounded-t border-b border-gray-200 px-4 py-2 md:px-5 md:py-2 dark:border-[#353535]">
                    <h3 className="text-primary-dark text-lg font-semibold dark:text-white">
                      Select Assistants
                    </h3>

                    <div className="flex flex-row items-center justify-center gap-2">
                      <div className="flex flex-row items-center gap-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3 w-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 6h7v7H4V6zm9 0h7v7h-7V6zM4 15h7v7H4v-7zm9 0h7v7h-7v-7z"
                            color={viewType == "card" ? "#4800B6" : "#bcabff"}
                          />
                        </svg>

                        <label className="inline-flex cursor-pointer items-center">
                          <input
                            type="checkbox"
                            checked={viewType === "tab"}
                            onChange={(e) => {
                              const newView = e.target.checked ? "tab" : "card";
                              setViewType(newView);
                              // localStorage.setItem('agent-view', newView);
                            }}
                            className="peer sr-only"
                          />

                          <div className="peer relative h-4 w-7 rounded-full bg-gray-200 peer-checked:bg-[#bcabff] dark:peer-checked:bg-[#8e8989] peer-focus:ring-blue-300 peer-focus:outline-none after:absolute after:start-[2px] after:top-[2px] after:h-3 after:w-3 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full dark:border-[#353535] dark:bg-[#303030] dark:peer-focus:ring-blue-800"></div>
                        </label>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3 w-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 6h16M4 12h16M4 18h16"
                            color={viewType == "tab" ? "#4800B6" : "#bcabff"}
                          />
                        </svg>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-sm text-gray-400 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-[#454545] dark:hover:text-white"
                      >
                        <svg
                          className="h-3 w-3"
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 14 14"
                        >
                          <path
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                          />
                        </svg>
                        <span className="sr-only">Close modal</span>
                      </button>
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div className="px-4 py-2 md:px-5">
                    <div className="relative">
                      <BiSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search assistants..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pr-4 pl-9 text-sm outline-none focus:border-[#4800B6] focus:ring-1 focus:ring-[#4800B6] dark:focus:ring-gray-500 dark:focus:border-gray-500 dark:border-[#353535] dark:bg-[#303030] dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Body */}
                  {viewType === "tab" && (
                    <div className="max-h-60 space-y-2 overflow-y-auto px-4 py-2 md:px-5 md:py-2">
                      {loading || loadingChatAssistants ? (
                        [...Array(5)].map((_, idx) => (
                          <div
                            key={idx}
                            className="flex animate-pulse items-center space-x-3 rounded-md bg-[#F6F5FF] px-3 py-2"
                          >
                            <div className="h-[35px] w-[35px] rounded-full bg-gray-300 dark:bg-gray-700" />
                            <div className="h-4 w-2/3 rounded bg-gray-300 dark:bg-gray-700" />
                          </div>
                        ))
                      ) : filteredAssistants.length > 0 ? (
                        filteredAssistants.map((assistant) => (
                          <label
                            key={assistant.id}
                            className={`flex cursor-pointer items-center space-x-3 rounded-md px-3 py-2 transition
            ${isAssistantSelected(assistant)
                                ? "bg-[#ECEBFF] dark:bg-[#454545] dark:hover:bg-[#454545]"
                                : ""
                              }
            hover:bg-[#F6F5FF] dark:text-black dark:hover:bg-[#454545]
          `}
                          >
                            <input
                              type="checkbox"
                              checked={isAssistantSelected(assistant)}
                              onChange={() => handleAssistantSelect(assistant)}
                              className="hidden"
                            />

                            <div className="flex items-center gap-3">
                              <div className="relative h-[35px] w-[35px] rounded-full flex items-center justify-center bg-[#ECEBFF] text-[#4C2899] dark:bg-white dark:text-black font-semibold">
                                {assistant.image ? (
                                  <img
                                    src={assistant.image}
                                    alt={assistant.name}
                                    className="h-full w-full rounded-full border-2 border-white object-cover shadow-md"
                                  />
                                ) : (
                                  <span className="uppercase">
                                    {assistant.name?.charAt(0)}
                                  </span>
                                )}
                              </div>


                              <span className="text-sm text-gray-700 dark:text-white">
                                {assistant.name}
                              </span>
                            </div>
                          </label>
                        ))
                      ) : (
                        <div className="text-center text-sm text-gray-600 dark:text-gray-300">
                          No assistants found
                        </div>
                      )}
                    </div>
                  )}

                  {/* grid */}
                  {viewType === "card" && (
                    <div className="grid max-h-80 grid-cols-2 gap-4 overflow-y-auto px-4 py-2 sm:grid-cols-3 md:grid-cols-4 md:px-5 md:py-2">
                      {loading || loadingChatAssistants ? (
                        [...Array(6)].map((_, idx) => (
                          <div
                            key={idx}
                            className="flex animate-pulse flex-col items-center rounded-lg bg-[#F6F5FF] px-4 py-4"
                          >
                            <div className="mb-2 h-[45px] w-[45px] rounded-full bg-gray-300 dark:bg-[#303030]" />
                            <div className="h-4 w-2/3 rounded bg-gray-300 dark:bg-gray-700" />
                          </div>
                        ))
                      ) : filteredAssistants.length > 0 ? (
                        filteredAssistants.map((assistant) => {
                          const isSelected = isAssistantSelected(assistant);

                          return (
                            <label
                              key={assistant.id}
                              className={`relative flex cursor-pointer flex-col items-center rounded-lg border px-4 py-4 text-center transition
              ${isSelected
                                  ? "bg-[#ECEBFF] dark:bg-[#303030]"
                                  : "border-[#F6F5FF] dark:border-[#353535]"
                                }
              shadow hover:bg-[#F6F5FF] dark:hover:bg-[#454545]
            `}
                            >
                              {isSelected && (
                                <div className="absolute right-2 top-2 rounded-full bg-green-500 p-[3px]">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-[12px] w-[12px] text-white"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    fill="none"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                </div>
                              )}

                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleAgentToggle(assistant)}
                                className="hidden"
                              />

                              <div className="mb-2 h-[45px] w-[45px] rounded-full flex items-center justify-center bg-[#ECEBFF] text-[#4C2899] dark:bg-white dark:text-black font-semibold text-lg">
                                {assistant.image ? (
                                  <img
                                    src={assistant.image}
                                    alt={assistant.name}
                                    className="h-full w-full rounded-full border-2 border-white object-cover shadow-md"
                                  />
                                ) : (
                                  <span className="uppercase">
                                    {assistant.name?.charAt(0)}
                                  </span>
                                )}
                              </div>


                              <span className="text-sm text-gray-700 dark:text-white">
                                {assistant.name}
                              </span>
                            </label>
                          );
                        })
                      ) : (
                        <div className="col-span-full text-center text-sm text-gray-600 dark:text-gray-300">
                          No assistants found
                        </div>
                      )}
                    </div>
                  )}




                  {/* Footer */}
                  <div className="flex items-center justify-between rounded-b border-t border-gray-200 px-4 py-2 md:px-5 md:py-2 dark:border-[#353535]">
                    <div>
                      {/*
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  Selected: {selectedAgents.length || 'None'}
                </div> */}
                      {/* <Link
                        href="/agent-store"
                        className="text-sm text-black hover:underline"
                      >
                        View Market Place
                      </Link> */}
                    </div>

                    <button
                      onClick={() => setIsOpen(false)}
                      className="bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] rounded-lg px-3 py-2 text-sm font-medium text-white hover:shadow-lg focus:ring-4 focus:ring-blue-300 focus:outline-none dark:bg-[#303030] dark:hover:bg-[#454545] dark:focus:ring-[#454545] cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              }
            />
          </div>
        </div>
      )}
    </>
  );
}
