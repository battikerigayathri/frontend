import { useRouter } from "next/navigation";
import React from "react";

const ChatSessionItem = ({
  sessionTime,
  name,
  chatId,
  sessionId,
}: {
  sessionTime: string;
  name: string;
  chatId: string;
  sessionId: string;
}) => {
  const router = useRouter();
  return (
    <div>
      <label
        htmlFor="job-1"
        className="inline-flex w-full cursor-pointer items-center justify-between rounded-lg border border-[#bab9ff]/30 bg-white p-3 text-primary-dark peer-checked:border-primary-medium peer-checked:text-primary-medium hover:bg-[#bab9ff]/10 hover:text-primary-dark hover:shadow-sm dark:border-primary-dark/30 dark:bg-gray-600 dark:text-white dark:peer-checked:border-primary-medium dark:peer-checked:text-primary-medium dark:hover:bg-primary-dark/20 dark:hover:text-gray-300"
      >
        <div className="block">
          <div className="w-full text-sm font-semibold">
            {new Date(sessionTime).toLocaleString()}
          </div>
          <div className="w-full text-xs text-primary-dark/70 dark:text-gray-300">
            {name}
          </div>
        </div>
        <svg
          className="ms-2 h-3 w-3 text-primary-medium rtl:rotate-180 dark:text-[#bab9ff]"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 14 10"
        >
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M1 5h12m0 0L9 1m4 4L9 9"
          />
        </svg>
      </label>
    </div>
  );
};

export default ChatSessionItem;
