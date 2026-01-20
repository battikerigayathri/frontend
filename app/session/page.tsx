import { redirect } from "next/navigation";

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ sessionId?: string; source?: string }>;
}) => {
  const rocSid = (await searchParams).sessionId;
  const source = (await searchParams).source;
  redirect(
    `/api/set-session?sessionId=${encodeURIComponent(rocSid || "")}&redirectTo=${encodeURIComponent(source || "")}`,
  );
};

export default page;
