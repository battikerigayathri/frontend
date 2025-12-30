import AdminLayoutWrapper from "@/components/AdminLayoutWrapper";
import AdminAuthCheck from "@/containers/AdminAuthCheck";
import React, { ReactNode } from "react";

const layout = ({ children }: { children: ReactNode }) => {
  return (
    <AdminLayoutWrapper authCheck={<AdminAuthCheck />}>
      {children}
    </AdminLayoutWrapper>
  );
};

export default layout;
