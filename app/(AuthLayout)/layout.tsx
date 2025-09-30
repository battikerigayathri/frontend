import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React, { ReactNode } from "react";

const layout = async ({ children }: { children: ReactNode }) => {
  // const rocSid = (await cookies()).get("res-ai-session")?.value;
  // const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
  //   method: "POST",
  //   body: JSON.stringify({
  //     query: `query Me {
  //               me {
  //                 id
  //                 email
  //               }
  //             }`,
  //     variables: {},
  //   }),
  //   headers: {
  //     "Content-Type": "application/json",
  //     session: typeof rocSid === "string" ? rocSid : "",
  //     "x-api-key": "121",
  //   },
  // });
  // const data = await response.json();

  // console.log(data, "layout data");

  // if (!data?.data?.me?.id || !data?.data?.me?.email?.includes("@resmed.")) {
  //   return redirect(
  //     `${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}sso-login-redirect?redirect_url=pmpo&redirect_to=${process.env.NEXT_PUBLIC_RES_AI_URL}/session&sso=true`,
  //   );
  // }

  return <>{children}</>;
};

export default layout;
