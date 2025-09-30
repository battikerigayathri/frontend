import { redirect } from "next/navigation";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ sessionId?: string }>;
}) => {
  const rocSid = (await searchParams).sessionId;
  redirect(
    `/api/set-session?sessionId=${encodeURIComponent(rocSid || "")}&redirectTo=/`,
  );
};

export default page;
