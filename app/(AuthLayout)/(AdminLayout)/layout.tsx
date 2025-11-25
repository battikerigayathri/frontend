import Sidebar from "@/components/SideBarAuth";
import AdminAuthCheck from "@/containers/AdminAuthCheck";
import React, { ReactNode } from "react";

const layout = async ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar - 30% width */}
        <div className="w-[20%]">
          <Sidebar />
        </div>
      <AdminAuthCheck />
      {/* Main content - 70% width */}
      <main
        className="bg-gray-50 overflow-y-auto w-[80%]"
      >
        {children}
      </main>    </div>
  );
};

export default layout;
