"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GridItem } from "./acertinityComponents/border-animation-card";
import { BiSearch } from "react-icons/bi";
import Link from "next/link";
import { set } from "lodash";

type Agent = {
  id: string;
  name: string;
  slug: string;
  image: string;
};

export default function AddAgentPopup({
  isOpen,
  setIsOpen,
  listAgents = [],
  selectedAgents,
  setSelectedAgents,
  conversationId,
  loading,
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  listAgents?: Agent[];
  selectedAgents?: Agent[];
  setSelectedAgents?: any;
  conversationId?: any;
  loading?: boolean;
}) {
  const [viewType, setViewType] = useState<"tab" | "card">("card");
  const previousConversationIdRef = useRef<string | null>(null);
  const agentBeforeRef = useRef<Agent[] | null>([]);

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
      console.log("Hydrating from storage for:", conversationId, saved);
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

  const isAgentSelected = (agent: Agent) =>
    selectedAgents?.some((a) => a.id === agent.id);

  const handleAgentToggle = (agent: Agent) => {
    setSelectedAgents((prev: Agent[]) =>
      isAgentSelected(agent)
        ? prev.filter((a) => a.id !== agent.id)
        : [...prev, agent],
    );
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto bg-black/70">
          <div className="relative max-h-full w-full max-w-2xl p-4">
            <GridItem
              area="md:[grid-area:3/1/4/13] xl:[grid-area:2/8/3/13]"
              children={
                <div className="relative rounded-2xl bg-white shadow-sm dark:bg-gray-700">
                  {/* Header */}
                  <div className="flex flex-row items-center justify-between gap-3 rounded-t border-b border-gray-200 px-4 py-2 md:px-5 md:py-2 dark:border-gray-600">
                    <h3 className="text-primary-dark text-lg font-semibold dark:text-white">
                      Select Agents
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

                          <div className="peer relative h-4 w-7 rounded-full bg-gray-200 peer-checked:bg-[#bcabff] peer-focus:ring-blue-300 peer-focus:outline-none after:absolute after:start-[2px] after:top-[2px] after:h-3 after:w-3 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full dark:border-gray-600 dark:bg-gray-700 dark:peer-focus:ring-blue-800"></div>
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
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-sm text-gray-400 hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-600 dark:hover:text-white"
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

                  {/* Body */}
                  {viewType == "tab" && (
                    <div className="max-h-60 space-y-2 overflow-y-auto px-4 py-2 md:px-5 md:py-2">
                      {loading
                        ? [...Array(5)].map((_, idx) => (
                            <div
                              key={idx}
                              className="flex animate-pulse items-center space-x-3 rounded-md bg-[#F6F5FF] px-3 py-2"
                            >
                              <div className="h-[35px] w-[35px] rounded-full bg-gray-300 dark:bg-gray-700" />
                              <div className="h-4 w-2/3 rounded bg-gray-300 dark:bg-gray-700" />
                            </div>
                          ))
                        : listAgents.map((agent) => (
                            <label
                              key={agent.id}
                              className={`flex cursor-pointer items-center space-x-3 rounded-md px-3 py-2 transition ${selectedAgents?.find((singleAgent) => singleAgent?.id == agent?.id) && "bg-[#ECEBFF] dark:bg-[#B9B9FF]"} hover:bg-[#F6F5FF] dark:text-black dark:hover:bg-[#e3e3fc]`}
                            >
                              <input
                                type="checkbox"
                                checked={isAgentSelected(agent)}
                                onChange={() => handleAgentToggle(agent)}
                                className="hidden h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-gray-500 dark:bg-gray-600"
                              />
                              <div className="flex flex-row items-center gap-3 text-center">
                                <div className="relative h-[35px] w-[35px] rounded-full">
                                  <img
                                    src={agent.image}
                                    alt={agent.name}
                                    className="h-full w-full rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
                                  />
                                  {selectedAgents?.find(
                                    (singleAgent) =>
                                      singleAgent?.id == agent?.id,
                                  ) && (
                                    <div className="absolute right-0 bottom-0 rounded-full bg-green-500 p-[2px]">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className={`h-[10px] w-[10px] transform text-white transition-all duration-300 ease-out ${
                                          selectedAgents?.find(
                                            (singleAgent) =>
                                              singleAgent?.id === agent?.id,
                                          )
                                            ? "scale-100 opacity-100"
                                            : "scale-0 opacity-0"
                                        }`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    </div>
                                  )}
                                </div>

                                <span className="text-sm text-gray-700 dark:text-white">
                                  {agent.name}
                                </span>
                              </div>
                            </label>
                          ))}
                    </div>
                  )}
                  {/* grid */}
                  {viewType == "card" && (
                    <div className="grid max-h-60 grid-cols-2 gap-4 overflow-y-auto px-4 py-2 sm:grid-cols-3 md:grid-cols-4 md:px-5 md:py-2">
                      {loading
                        ? [...Array(6)].map((_, idx) => (
                            <div
                              key={idx}
                              className="flex animate-pulse flex-col items-center rounded-lg bg-[#F6F5FF] px-4 py-4 text-center"
                            >
                              <div className="mb-2 h-[45px] w-[45px] rounded-full bg-gray-300 dark:bg-gray-700" />
                              <div className="h-4 w-2/3 rounded bg-gray-300 dark:bg-gray-700" />
                            </div>
                          ))
                        : listAgents.map((agent) => {
                            const isSelected = selectedAgents?.some(
                              (a) => a?.id === agent?.id,
                            );
                            return (
                              <label
                                key={agent.id}
                                className={`relative flex cursor-pointer flex-col items-center rounded-lg border border-[#F6F5FF] px-4 py-4 text-center transition ${
                                  isSelected && "bg-[#ECEBFF] dark:bg-[#B9B9FF]"
                                } shadow hover:bg-[#F6F5FF] dark:hover:bg-[#e3e3fc]`}
                              >
                                {/* Check Icon */}
                                {isSelected && (
                                  <div className="absolute top-2 right-2 rounded-full bg-green-500 p-[3px]">
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-[12px] w-[12px] transform text-white transition-all duration-300 ease-out"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth="3"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  </div>
                                )}

                                {/* Hidden checkbox */}
                                <input
                                  type="checkbox"
                                  checked={isAgentSelected(agent)}
                                  onChange={() => handleAgentToggle(agent)}
                                  className="hidden"
                                />

                                {/* Avatar */}
                                <div className="mb-2 h-[45px] w-[45px] rounded-full">
                                  <img
                                    src={agent.image}
                                    alt={agent.name}
                                    className="h-full w-full rounded-full border-2 border-white object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
                                  />
                                </div>

                                {/* Name */}
                                <span className="text-sm text-gray-700 dark:text-white">
                                  {agent.name}
                                </span>
                              </label>
                            );
                          })}
                    </div>
                  )}

                  {listAgents?.length <= 0 && !loading && (
                    <div className="flex flex-row justify-center pb-2 text-sm text-gray-600 dark:text-gray-300">
                      No agents found
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between rounded-b border-t border-gray-200 px-4 py-2 md:px-5 md:py-2 dark:border-gray-600">
                    <div>
                      {/* 
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  Selected: {selectedAgents.length || 'None'}
                </div> */}
                      <Link
                        href="/market-place"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View Market Place
                      </Link>
                    </div>

                    <button
                      onClick={() => setIsOpen(false)}
                      className="bg-primary-dark rounded-lg px-3 py-2 text-sm font-medium text-white hover:bg-[#BCABFF] focus:ring-4 focus:ring-blue-300 focus:outline-none dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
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
