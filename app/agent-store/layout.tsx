import AdminLayoutWrapper from "@/components/AdminLayoutWrapper";
import AdminAuthCheck from "@/containers/AdminAuthCheck";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AdminLayoutWrapper authCheck={<AdminAuthCheck />}>
      {children}
    </AdminLayoutWrapper>
  );
}