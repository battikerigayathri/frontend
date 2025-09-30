import AdminAuthCheck from "@/containers/AdminAuthCheck";
import React, { ReactNode } from "react";

const layout = async ({ children }: { children: ReactNode }) => {
  return (
    <>
      {/* <AdminAuthCheck /> */}
      {children}
    </>
  );
};

export default layout;
