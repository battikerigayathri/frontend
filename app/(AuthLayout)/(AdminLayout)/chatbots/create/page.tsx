import ChatCreate from "@/containers/ChatCreate";
import React from "react";

const page = () => {
  return (
    <div className="flex w-full items-center justify-center bg-gradient-to-br from-[#bab9ff]/10 to-primary-medium/20 py-8 dark:from-primary-dark/20 dark:to-gray-900">
      <ChatCreate />
    </div>
  );
};

export default page;
