"use client";
import { useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import { MdDelete, MdEdit } from "react-icons/md";
import ConfirmationModal from "./deleteConfirmationPopup";
const Bot = ({
  name,
  description,
  handleChatInterate,
  agents,
  icon=  <svg
                className="h-6 w-6 text-primary-medium dark:text-[#bab9ff]"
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
              </svg>,
              handleEdit,
              handleDelete,
              iconsPosition,
              managedBy =false
}: {
  name: string;
  description: string;
  handleChatInterate?: () => void;
  agents?: any[];
  icon?:ReactNode;
  handleEdit?:()=>void;
  handleDelete?:()=>void;
  iconsPosition?:string;
  managedBy?: boolean;
}) => {
  const router = useRouter();

  const handleAgentClick = (slug: string) => {
    const url = `${process.env.NEXT_PUBLIC_RES_AI_BACKEND_URL}/agent/${slug}/agent.json`;
    window.open(url, "_blank");
  };
const [open, setOpen] = useState(false);
  return (
    <div className="group relative flex max-w-lg flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-lg transition-shadow duration-300 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800">
      <div className="flex flex-col justify-start">
       <div className="mb-4 flex items-start justify-between gap-4">
  <div className="flex-1 min-w-0">
    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white break-words">
      {name}
    </h5>
    <p className="font-normal text-gray-700 dark:text-gray-400">
      {description}
    </p>
  </div>
  <div className="flex-shrink-0">
    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#bab9ff]/30 dark:bg-primary-dark/30">
      {icon}
    </div>
  </div>
</div>


        {/* Agents Section */}
        {agents && agents.length > 0 && (
          <div className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <svg
                className="h-4 w-4 text-primary-medium dark:text-[#bab9ff]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                  clipRule="evenodd"
                />
              </svg>
              <h6 className="text-sm font-semibold text-primary-dark dark:text-gray-300">
                Available Agents ({agents.length})
              </h6>
            </div>
            <div className="grid max-h-32 grid-cols-1 gap-2 overflow-y-auto">
              {agents.map((agent) => (
                <div
                  key={agent._id?.["$oid"] || agent.id}
                  onClick={() => handleAgentClick(agent.slug)}
                  className="group cursor-pointer rounded-lg border border-[#bab9ff]/30 bg-[#bab9ff]/10 px-3 py-2 text-sm font-medium text-primary-dark transition-all duration-200 hover:border-primary-medium hover:bg-primary-medium/10 hover:text-primary-dark hover:shadow-sm dark:border-primary-dark/30 dark:bg-primary-dark/10 dark:text-gray-300 dark:hover:border-primary-medium dark:hover:bg-primary-medium/20 dark:hover:text-[#bab9ff]"
                  title={`Click to view ${agent.name} configuration`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#bab9ff]/40 transition-colors duration-200 group-hover:bg-primary-medium/40 dark:bg-primary-dark/40 dark:group-hover:bg-primary-medium/60">
                        <svg
                          className="h-3 w-3"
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
                      <span className="truncate">{agent.name}</span>
                    </div>
                    <svg
                      className="h-4 w-4 text-primary-medium transition-colors duration-200 group-hover:text-primary-dark"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
{handleChatInterate && 
      <div className="mt-6 flex gap-3">
        <button
          onClick={handleChatInterate}
          data-modal-target="sessions-modal"
          className="inline-flex flex-1 items-center justify-center rounded-lg bg-primary-medium px-4 py-3 text-center text-sm font-medium text-white transition-all duration-200 hover:scale-105 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff] focus:outline-none"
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
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          Start Chat
        </button>
      </div>}

       {managedBy&&<div className={`absolute ${iconsPosition?iconsPosition:"bottom-3 right-3"}  hidden gap-2 group-hover:flex transition-opacity duration-200`}>
          <div className="bg-[#bab9ff]  rounded-full p-1 w-[27px] h-[27px] text-center items-center">

    <button
      className="text-gray-500 hover:text-primary-medium dark:hover:text-[#bab9ff] transition-colors cursor-pointer"
      title="Edit"
      onClick={handleEdit}
    >
   <MdEdit  className="text-primary-medium w-4 h-4"/>
    </button>
</div>
  <div className="bg-[#bab9ff]  rounded-full p-1 w-[27px] h-[27px] text-center items-center">
      <button
        className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
        title="Delete"
        onClick={() => setOpen(true)}
      >
        <MdDelete className="text-red-600 w-4 h-4"/>
      </button>
  </div>
  </div>}
  <ConfirmationModal onConfirm={handleDelete ?? (() => {})} onClose={() => setOpen(false)} open={open} title="Delete Confirmation" message="Are you sure you want to delete this item?" />
    </div>
  );
};

export default Bot;





