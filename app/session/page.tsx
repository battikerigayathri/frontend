import { redirect } from "next/navigation";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ sessionId?: string; redirectTo?: string }>;
}) => {
  const { sessionId, redirectTo } = await searchParams;
  redirect(
    `/api/set-session?sessionId=${encodeURIComponent(sessionId || "")}&redirectTo=${encodeURIComponent(redirectTo || "/")}`,
  );
};

export default page;
