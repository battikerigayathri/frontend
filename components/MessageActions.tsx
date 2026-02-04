"use client";
import React, { useState } from "react";
import toast from "react-hot-toast";

interface MessageActionsProps {
  messageId: string;
  content: string;
  onCopy?: () => void;
  onDelete?: (messageId: string) => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onRegenerate?: (messageId: string) => void;
  isAssistant?: boolean;
  isVisible?: boolean;
}

const MessageActions: React.FC<MessageActionsProps> = ({
  messageId,
  content,
  onCopy,
  onDelete,
  onEdit,
  onRegenerate,
  isAssistant = false,
  isVisible = false,
}) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Message copied to clipboard!", {
        style: {
          background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
          color: "white",
        },
      });
      onCopy?.();
    } catch (error) {
      toast.error("Failed to copy message");
    }
  };

  const handleEdit = () => {
    setEditContent(content);
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== content) {
      onEdit?.(messageId, editContent.trim());
      toast.success("Message updated!", {
        className:
          "bg-gradient-to-br from-[#7a58ff] to-[#4800b6] text-white dark:bg-none dark:bg-black",
      });
    }
    setShowEditModal(false);
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      onDelete?.(messageId);
      toast.success("Message deleted", {
        className:
          "bg-gradient-to-br from-[#7a58ff] to-[#4800b6] text-white dark:bg-none dark:bg-black",
      });
    }
  };

  const handleRegenerate = () => {
    onRegenerate?.(messageId);
  };

  return (
    <>
      <div
        className={`flex items-center space-x-1 transition-all duration-200 ${isVisible
          ? "scale-100 opacity-100"
          : "pointer-events-none scale-95 opacity-0"
          }`}
      >
        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className="rounded-lg border border-[#bab9ff]/30 p-1.5 text-primary-medium dark:text-white dark:border-white dark:hover:border-white transition-all duration-200 hover:scale-105 hover:border-primary-medium/50 hover:bg-[#bab9ff]/10"
          title="Copy message"
        >
          <svg
            className="h-4.5 w-4.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
        </button>

        {/* Edit Button (only for user messages) */}
        {/* {!isAssistant && onEdit && (
          <button
            onClick={handleEdit}
            className="rounded-lg border border-[#bab9ff]/30 p-1.5 text-primary-medium transition-all duration-200 hover:scale-105 hover:bg-[#bab9ff]/10 hover:border-primary-medium/50 dark:border-primary-dark/30 dark:hover:bg-primary-dark/10"
            title="Edit message"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </button>
        )} */}

        {/* Regenerate Button (only for assistant messages) */}
        {/* {isAssistant && onRegenerate && (
          <button
            onClick={handleRegenerate}
            className="rounded-lg border border-[#bab9ff]/30 p-1.5 text-primary-medium transition-all duration-200 hover:scale-105 hover:border-primary-medium/50 hover:bg-[#bab9ff]/10 dark:border-primary-dark/30 dark:hover:bg-primary-dark/10"
            title="Regenerate response"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        )} */}

        {/* Delete Button */}
        {/* {onDelete && (
          <button
            onClick={handleDelete}
            className="rounded-lg border border-red-200/50 p-1.5 text-red-500 transition-all duration-200 hover:scale-105 hover:border-red-300/50 hover:bg-red-50/50 dark:border-red-800/30 dark:hover:bg-red-900/20"
            title="Delete message"
          >
            <svg
              className="h-3.5 w-3.5"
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
          </button>
        )} */}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-2xl rounded-2xl border border-[#bab9ff]/30 bg-white/95 p-6 shadow-2xl backdrop-blur-md dark:border-primary-dark/30 dark:bg-gray-800/95">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary-dark dark:text-white">
                Edit Message
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg p-1 text-primary-medium transition-colors hover:bg-[#bab9ff]/10"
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
            </div>

            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full resize-none rounded-xl border border-[#bab9ff]/30 bg-white/50 p-4 text-primary-dark placeholder-primary-dark/50 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 focus:outline-none dark:border-primary-dark/30 dark:bg-gray-700/50 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
              rows={6}
              placeholder="Edit your message..."
            />

            <div className="mt-4 flex justify-end space-x-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-xl border border-[#bab9ff]/30 px-4 py-2 text-primary-dark transition-colors hover:bg-[#bab9ff]/10 dark:border-primary-dark/30 dark:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={!editContent.trim() || editContent === content}
                className="rounded-xl bg-gradient-to-r from-primary-medium to-primary-dark px-4 py-2 text-white transition-all duration-200 hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MessageActions;
