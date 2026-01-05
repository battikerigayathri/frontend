import React, { useState } from 'react';

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "Do you really want to delete this item?",
}) => {
  if (!open) return null;
  const [loading, setLoading] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm ">
      {/* Modal container */}
      <div className="bg-white dark:bg-[#020617] 
 rounded-xl shadow-2xl p-6 w-[90%] max-w-md transition-all">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2 text-center">
          {title}
        </h2>
        <p className="text-gray-600 dark:text-white mb-6 text-center">{message}</p>

        <div className="flex justify-center gap-4 ">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-gray-200 dark:hover:bg-red-500/20
 hover:bg-gray-300 text-gray-700 font-medium"
          >
            No
          </button>
          <button
            onClick={async() => {
              setLoading(true);
              await onConfirm();
              setLoading(false);

              onClose();
            }}
            className="px-5 py-2 rounded-full bg-red-500 hover:bg-red-600 dark:hover:bg-red-500/20
 text-white font-medium"
          >
            {loading ? "Loading..." : "Yes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
