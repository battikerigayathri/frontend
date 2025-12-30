"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";

interface Conversation {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  messageCount: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  isCreatingSession?: boolean;
  isDeletingSession?: boolean;
  name?: string;
  isInitialLoading?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isCreatingSession = false,
  isDeletingSession = false,
  name,
  isInitialLoading,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - date?.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date?.toLocaleDateString();
  };

  const truncateText = (text: string, maxLength: number) => {
    return text?.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 z-50 h-full w-70 transform bg-white backdrop-blur-md transition-transform duration-300 dark:bg-[#110821] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:translate-x-0`}
      >
        <div className="dark:border-primary-dark/30 flex h-full flex-col border-r border-gray-200">
          {/* Header */}
          <div className="dark:border-primary-dark/30 flex items-center justify-between p-4">
            <div className="flex items-center space-x-3">
              <div className="flex justify-center">
                <img
                  src="/assets/Vlogo.png"
                  alt="Vlogo"
                  className="h-auto w-[32px] rounded-md border border-[#8E5BFF] object-contain"
                />
              </div>
              <a href="/">
                <h2 className="text-lg font-semibold text-[#9133EA] dark:text-white">
                  VGen AI
                  {isInitialLoading && (
                    <span className="border-primary-medium ml-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-t-transparent"></span>
                  )}
                </h2>
              </a>
            </div>
            {/* 
            <div className="flex flex-row gap-3">
              <button
                onClick={() => router.push("/")}
                className="rounded-lg border border-[#28065F] p-2 text-primary-medium transition-colors hover:bg-[#28065F]/10 dark:border-primary-dark/30"
                title="Home"
              >
                <svg
                  className="h-8 w-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
              </button>
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-primary-medium transition-colors hover:bg-[#bab9ff]/10 lg:hidden"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div> */}
          </div>

          {/* New Chat Button */}
          <div className="border-b border-[#7F39ED40] p-2">
            <button
              onClick={onNewConversation}
              disabled={isCreatingSession}
              className="hover:to-primary-medium/20 dark:border-primary-dark/30 flex w-full items-center justify-center space-x-3 rounded-xl border border-gray-200 bg-gray-50 p-2 text-black transition-all duration-200 hover:scale-[1.02] hover:from-[#bab9ff]/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 dark:bg-[#46008F] dark:text-white"
            >
              {isCreatingSession ? (
                <svg
                  className="h-5 w-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              )}
              <span className="font-medium">
                {isCreatingSession ? "Creating..." : "New Chat"}
              </span>
            </button>
          </div>

          <div className="border-b border-gray-200 p-4 dark:border-b dark:border-[#28065F]">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full rounded-xl border border-gray-200 bg-transparent p-3 pl-10 text-sm text-black placeholder:text-black focus:border-[#9133EA] focus:ring-2 focus:ring-[#9133EA] focus:outline-none dark:border dark:border-[#28065F] dark:bg-[#0B0515] dark:text-white dark:placeholder:text-white"
              />
              {/* Search icon */}
              <div className="absolute top-1/2 left-3 -translate-y-1/2 text-black dark:text-white">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-4.35-4.35M5 11a6 6 0 1112 0 6 6 0 01-12 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Conversations List */}
          <div className="no-scrollbar mt-4 flex-1 overflow-y-auto px-4 pb-4">
            <div className="space-y-2">
              {conversations.length === 0 && !isInitialLoading ? (
                <div className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#bab9ff]/20">
                    <svg
                      className="h-6 w-6 text-[#28065F]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm text-white dark:text-gray-400">
                    No conversations yet.
                    <br />
                    Start a new chat to begin!
                  </p>
                </div>
              ) : (
                // Show actual conversations
                conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`group relative rounded-xl border transition-all duration-200 hover:scale-[1.02] ${
                      currentConversationId === conversation.id
                        ? "to-primary-medium/20 bg-gradient-to-r from-[#bab9ff]/20 shadow-lg"
                        : "hover:border-primary-medium/30 dark:border-primary-dark/20 border-gray-200 bg-white/50 text-black hover:bg-[#28065F]/10 dark:bg-gray-800/50"
                    }`}
                    onMouseEnter={() => setHoveredId(conversation.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <button
                      onClick={() => onSelectConversation(conversation.id)}
                      className="w-full p-3 text-left"
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <h3
                            className={`truncate text-sm font-medium ${
                              currentConversationId === conversation.id
                                ? "text-black dark:text-white"
                                : "text-primary-dark/80 dark:text-gray-200"
                            }`}
                          >
                            {truncateText(conversation.title, 30)}
                          </h3>
                          <p
                            className={`mt-1 truncate text-xs ${
                              currentConversationId === conversation.id
                                ? "text-black dark:text-gray-300"
                                : "text-primary-medium/50 dark:text-gray-400"
                            }`}
                          >
                            {truncateText(conversation.description, 40)}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <span
                              className={`text-xs ${
                                currentConversationId === conversation.id
                                  ? "text-black dark:text-[#bab9ff]"
                                  : "text-primary-dark/40 dark:text-gray-500"
                              }`}
                            >
                              {formatRelativeTime(conversation.timestamp)}
                            </span>
                            <span
                              className={`flex items-center space-x-1 text-xs ${
                                currentConversationId === conversation.id
                                  ? "text-primary-medium dark:text-[#bab9ff]"
                                  : "text-primary-dark/40 dark:text-gray-500"
                              }`}
                            >
                              <svg
                                className="h-3 w-3"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                />
                              </svg>
                              <span>{conversation.messageCount}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Delete Button */}
                    {hoveredId === conversation.id && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(conversation.id);
                        }}
                        disabled={isDeletingSession}
                        className="absolute top-2 right-2 rounded-lg bg-red-500/10 p-1.5 text-red-500 opacity-0 transition-all duration-200 group-hover:opacity-100 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Delete conversation"
                      >
                        {isDeletingSession ? (
                          <svg
                            className="h-3 w-3 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="h-3 w-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                ))
              )}

              {/* Loading indicator for background session loading */}
              {isInitialLoading && conversations.length > 0 && (
                <>
                  <div className="animate-pulse space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div
                        key={i}
                        className="dark:border-primary-dark/20 h-16 rounded-xl border border-[#28065F] bg-white/50 dark:bg-gray-800/50"
                      >
                        <div className="h-full w-full p-3">
                          <div className="dark:bg-primary-dark/30 mb-2 h-4 w-1/2 rounded bg-[#bab9ff]/30" />
                          <div className="dark:bg-primary-dark/20 h-3 w-3/4 rounded bg-[#bab9ff]/20" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 text-center">
                    <div className="text-primary-dark/50 flex items-center justify-center space-x-2 text-xs dark:text-gray-500">
                      <div className="border-primary-medium h-2 w-2 animate-spin rounded-full border border-t-transparent"></div>
                      <span>Loading your conversations...</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          {/* <div className="border-t border-[#28065F] p-4 dark:border-primary-dark/30 bg-[#0B0515]">
<div className="flex items-center space-x-3 
                bg-gradient-to-r from-[#0B0515] to-[#1C0B2B] 
                border border-[#3E1979] p-2 rounded-md shadow-md 
                transition-transform duration-300 ease-in-out 
                hover:scale-[1.03] hover:shadow-lg cursor-pointer">
  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-[#7C3AED] to-[#C084FC] transition-transform duration-300 ease-in-out group-hover:scale-110">
    <svg
      className="h-4 w-4 text-white"
      fill="currentColor"
      viewBox="0 0 20 20" 
    >
      <path
        fillRule="evenodd"
        d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
        clipRule="evenodd"
      />
    </svg>
  </div>
  <div className="min-w-0 flex-1">
    <p className="text-sm font-medium text-[#7C3AED] dark:text-white">
      {name ? name : getCookie("username") ?? "User"}
    </p>
    <p className="text-xs text-[#7C3AED] dark:text-gray-400">
      {conversations.filter((conv) => conv.id !== "NEW").length}{" "}
      conversation
      {conversations.filter((conv) => conv.id !== "NEW").length !== 1 ? "s" : ""}
    </p>
  </div>
</div>


          </div> */}
          {/* Footer */}
          <div className="dark:border-primary-dark/30 border-t border-gray-200 bg-transparent p-4 dark:bg-[#110821]">
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-center space-x-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-[#7D3AED] shadow-2xl transition-all hover:from-[#0B0515] hover:to-[#290F53] focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-[#0B0515] focus:outline-none dark:border dark:border-[#3E1979] dark:bg-gradient-to-b dark:from-[#0B0515] dark:to-[#290F53]"
            >
              <img
                src="/assets/getbusinesspro.png"
                alt="Pro Icon"
                className="h-5 w-5"
              />
              <span>Get Business Pro</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
