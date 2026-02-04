"use client";
import { useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import { MdDelete, MdEdit } from "react-icons/md";
import ConfirmationModal from "./deleteConfirmationPopup";
import { ChevronDownIcon } from "lucide-react";

const Bot = ({
  name,
  role,
  description,
  handleChatInterate,
  agents,
  icon = (
    <svg
      className="text-primary-medium h-6 w-6 dark:text-[#bab9ff]"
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
  ),
  handleEdit,
  handleDelete,
  iconsPosition,
  managedBy = false,
}: {
  name: string;
  role?: any;
  description: string;
  handleChatInterate?: () => void;
  agents?: any[];
  icon?: ReactNode;
  handleEdit?: () => void;
  handleDelete?: () => void;
  iconsPosition?: string;
  managedBy?: boolean;
}) => {
  const router = useRouter();

  const handleAgentClick = (slug: string) => {
    const url = `${process.env.NEXT_PUBLIC_RES_AI_BACKEND_URL}/agent/${slug}/agent.json`;
    window.open(url, "_blank");
  };
  const [open, setOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const toggleDescription = () => setIsExpanded((prev) => !prev);

  return (
    <div className="group relative flex w-full max-w-lg flex-col justify-between rounded-2xl border border-gray-200 bg-gradient-to-b from-[#FFFFFF] to-[#FCFAFF] p-3 transition-shadow duration-300 sm:p-4 dark:border-[#313131] dark:from-[#373838] dark:to-[#373838]">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex-shrink-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg sm:h-14 sm:w-14 dark:bg-[#1E1B4B]/40">
            {icon}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h5 className="mb-2 text-[12px] font-bold tracking-tight break-words text-gray-900 lg:text-[14px] dark:text-[#E5E7EB]">
            {name}
          </h5>
          {role && role.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5 sm:gap-2">
              {role.map((r: string, index: number) => (
                <span
                  key={index}
                  className="mb-2 rounded-full bg-gray-100 px-2 py-0.5 text-[8px] text-gray-500 dark:border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
                >
                  {r}
                </span>
              ))}
            </div>
          )}
          <div className="font-normal text-gray-700 dark:text-gray-300">
            <p
              className={`text-[10px] transition-all duration-300 lg:text-[12px] ${
                isExpanded ? "line-clamp-none" : "line-clamp-3"
              }`}
            >
              {description}
            </p>
          </div>
        </div>
      </div>
      <div
        className={`border-t border-[#f2ecff] pt-2 sm:pt-3 dark:border-[#313131] ${
          description?.length > 100 ? "pb-2 sm:pb-3" : "pb-6 sm:pb-8"
        }`}
      >
        {description?.length > 100 && (
          <button
            onClick={toggleDescription}
            className="mt-1 flex items-center gap-1 text-[12px] font-medium text-[#4C2899] transition-colors hover:opacity-80 dark:text-gray-300 dark:hover:text-gray-200 cursor-pointer"
          >
            {isExpanded ? "Read Less" : "Read More"}

            <ChevronDownIcon
              className={`h-5 w-5 transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      </div>

      {/* Agents Section */}
      {agents && agents.length > 0 && (
        <div className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <svg
              className="h-4 w-4 text-[#7C3AED] dark:text-[#bab9ff]"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                clipRule="evenodd"
              />
            </svg>
            <h6 className="text-sm font-semibold text-[#7C3AED] dark:text-[#D8B4FE]">
              Available Agents ({agents.length})
            </h6>
          </div>
          <div className="grid max-h-32 grid-cols-1 gap-2 overflow-y-auto">
            {agents.map((agent) => (
              <div
                key={agent._id?.["$oid"] || agent.id}
                onClick={() => handleAgentClick(agent.slug)}
                className="group cursor-pointer rounded-lg border border-[#bab9ff]/30 bg-[#FAF4FB] px-3 py-2 text-sm font-medium text-[#7C3AED] transition-all duration-200 hover:border-[#7C3AED] hover:text-[#7C3AED] hover:shadow-sm dark:border-[#312E81] dark:bg-[#020617] dark:text-gray-300 dark:hover:border-[#7C3AED] dark:hover:bg-[#1E1B4B]/40 dark:hover:text-[#bab9ff]"
                title={`Click to view ${agent.name} configuration`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="group-hover:bg-primary-medium/40 dark:bg-primary-dark/40 dark:group-hover:bg-primary-medium/60 flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF4FB] transition-colors duration-200">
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
                    className="text-primary-medium group-hover:text-primary-dark h-4 w-4 transition-colors duration-200"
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
      {/* {handleChatInterate && 
      <div className="mt-6 flex gap-3">
        <button
          onClick={handleChatInterate}
          data-modal-target="sessions-modal"
className="inline-flex flex-1 items-center justify-center gap-2 
rounded-lg bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
px-4 py-3 text-center text-base font-medium text-white 
transition-all duration-300 hover:opacity-90 hover:scale-105 
hover:shadow-lg hover:shadow-primary-medium/25 
focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none"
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
      </div>} */}

      {managedBy && (
        <div
          className={`absolute ${
            iconsPosition
              ? iconsPosition
              : "right-2 bottom-2 sm:right-3 sm:bottom-3"
          } flex gap-2`}
        >
          <div className="h-7 w-7 items-center rounded-full bg-transparent border border-[#bab9ff] dark:border-[#313131] p-1 text-center sm:h-[27px] sm:w-[27px] dark:bg-[#212121]">
            <button
              className="hover:text-primary-medium cursor-pointer text-gray-500 transition-colors dark:bg-[#212121]
 dark:hover:text-[#bab9ff]"
              title="Edit"
              onClick={handleEdit}
            >
              <MdEdit className="text-primary-medium h-4 w-4 dark:text-gray-300
" />
            </button>
          </div>
          <div className="h-[27px] w-[27px] items-center rounded-full bg-transparent border border-[#bab9ff] dark:border-[#313131] p-1 text-center dark:bg-[#212121]
">
            <button
              className="cursor-pointer text-gray-500 transition-colors hover:text-red-500 dark:bg-[#212121]
"
              title="Delete"
              onClick={() => setOpen(true)}
            >
              <MdDelete className="h-4 w-4 text-red-600 dark:text-red-500" />
            </button>
          </div>
        </div>
      )}
      <ConfirmationModal
        onConfirm={handleDelete ?? (() => {})}
        onClose={() => setOpen(false)}
        open={open}
        title="Delete Confirmation"
        message="Are you sure you want to delete this item?"
      />
    </div>
  );
};

export default Bot;
