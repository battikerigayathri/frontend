import React, { useEffect } from "react";
import ChatSessionItem from "./ChatSessionItem";
import { useRouter } from "next/navigation";
import Loader, { SkeletonList } from "./Loader";

const ChatSessions = ({
  sessions,
  chatId,
  handleClose,
  isLoading = false,
}: {
  sessions: any;
  chatId: string;
  handleClose: () => void;
  isLoading?: boolean;
}) => {
  const router = useRouter();
  return (
    <div
      style={{
        background: "rgba(0, 0, 0, 0.5)",
      }}
      className="bg-opacity-10 fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto bg-black backdrop-blur-sm transition-all duration-200 ease-in-out"
    >
      <div className="animate-in fade-in zoom-in-95 relative max-h-full w-full max-w-md p-4 duration-200">
        <div className="relative transform rounded-lg border border-[#bab9ff]/30 bg-white shadow-xl shadow-primary-medium/10 transition-all duration-200 dark:border-primary-dark/50 dark:bg-gray-700">
          <div className="flex items-center justify-between rounded-t border-b border-[#bab9ff]/30 p-4 md:p-5 dark:border-primary-dark/30">
            <h3 className="text-lg font-semibold text-primary-dark dark:text-white">
              Previous Chat Sessions
            </h3>
            <button
              type="button"
              className="ms-auto inline-flex h-8 w-8 items-center justify-center rounded-lg bg-transparent text-sm text-primary-medium transition-colors duration-200 hover:bg-[#bab9ff]/20 hover:text-primary-dark dark:hover:bg-primary-dark/20 dark:hover:text-white"
              onClick={handleClose}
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
          <div className="p-4 md:p-5">
            <p className="mb-4 text-primary-dark/70 dark:text-gray-300">
              Select from previous interactions:
            </p>
            <ul className="mb-4 max-h-60 space-y-3 overflow-y-auto">
              {isLoading ? (
                <SkeletonList count={3} />
              ) : sessions?.length ? (
                sessions?.map((session: any, i: number) => (
                  <div
                    key={session?._id?.$oid}
                    onClick={() => {
                      window.location.href = `/chatbots/${chatId}/session/${session?._id?.$oid}`;
                    }}
                  >
                    <ChatSessionItem
                      name={session?.user?.name}
                      sessionTime={session?.startedAt?.$date}
                      chatId={session?.chatId?.$oid}
                      sessionId={session?._id?.$oid}
                    />
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#bab9ff]/20">
                    <svg
                      className="h-8 w-8 text-primary-medium"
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
                  <p className="text-primary-dark/70 dark:text-gray-300">
                    No previous sessions found.
                  </p>
                  <p className="mt-1 text-sm text-primary-dark/50 dark:text-gray-400">
                    Start your first conversation below!
                  </p>
                </div>
              )}
            </ul>
            <button
              onClick={() => router.push(`/chatbots/${chatId}/session/create`)}
              className="inline-flex w-full items-center justify-center rounded-lg bg-primary-medium px-5 py-2.5 text-center text-sm font-medium text-white transition-all duration-200 hover:scale-105 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff]/50 focus:outline-none"
            >
              <svg
                className="mr-2 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              Create New Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSessions;
