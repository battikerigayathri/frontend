"use client"
import React, { useState } from 'react'

function UnAuthorizedPopup() {
    const [open, setOpen] = useState(true)
  return (
     <div>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            {/* Modal container */}
            <div className="bg-white rounded-xl shadow-2xl p-6 w-[90%] max-w-md transition-all">
              <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
                Unauthorized Access
           </h2>
           <p className="text-gray-600 mb-6 text-center">You are not authorized to access this page.</p>
        
           <div className="flex justify-center gap-4">
             <button
               onClick={() => setOpen(false)}
               className="px-5 py-2 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium"
             >
               OK
             </button>
             {/* <button
               onClick={async() => {
                 setLoading(true);
                 await onConfirm();
                 setLoading(false);
        
                 onClose();
               }}
               className="px-5 py-2 rounded-full bg-red-500 hover:bg-red-600 text-white font-medium"
             >
               {loading ? "Loading..." : "Yes"}
             </button> */}
           </div>
         </div>
        </div>)}
     </div>
  )
}

export default UnAuthorizedPopup