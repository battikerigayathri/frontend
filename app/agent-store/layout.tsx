import AdminLayoutWrapper from "@/components/AdminLayoutWrapper";
import AdminAuthCheck from "@/containers/AdminAuthCheck";
import { Suspense } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <AdminLayoutWrapper authCheck={<AdminAuthCheck />}>
        {children}
      </AdminLayoutWrapper>
    </Suspense>
  );
}