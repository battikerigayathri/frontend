import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import React, { ReactNode } from "react";

const layout = async ({ children }: { children: ReactNode }) => {
  const headersList = await headers();
  const pathname = headersList.get("x-invoke-path") || "/session";
  const rocSid = (await cookies()).get("res-ai-session")?.value;
  const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
    method: "POST",
    body: JSON.stringify({
      query: `query Me {
                me {
                  id
                  email
                }
              }`,
      variables: {},
    }),
    headers: {
      "Content-Type": "application/json",
      session: typeof rocSid === "string" ? rocSid : "",
      "x-api-key": "121",
    },
  });
  const data = await response.json();

  if (!data?.data?.me?.id) {
    const fullRedirectUrl = `${process.env.NEXT_PUBLIC_RES_AI_URL}/session?source=${pathname}`;
    return redirect(
      `${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}en-in?redirect_to=${encodeURIComponent(fullRedirectUrl)}`,
    );
  }

  return <>{children}</>;
};

export default layout;

