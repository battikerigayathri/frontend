import ChatInterface from "@/components/ChatInterface";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const page = async ({ params }: { params: Promise<{ chatSlug: string }> }) => {
  const paramsData = await params;
  // const getChatSlug = () => {
  //   return `RES_AI_${paramsData?.chatSlug?.toUpperCase()?.replaceAll("-", "_")}`;
  // };
  // const rocSid = (await cookies()).get("res-ai-session")?.value;
  // const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
  //   method: "POST",
  //   body: JSON.stringify({
  //     query: `query Me {
  //             me {
  //                 id
  //                 roleAttribute {
  //                     id
  //                     value {
  //                         id
  //                         type
  //                         label
  //                     }
  //                     roleAttributeConfigId {
  //                         id
  //                         name
  //                         slug
  //                     }
  //                 }
  //             }
  //         }`,
  //     variables: {},
  //   }),
  //   headers: {
  //     "Content-Type": "application/json",
  //     session: typeof rocSid === "string" ? rocSid : "",
  //     "x-api-key": "121",
  //   },
  // });
  // const data = await response.json();

  // if (!data?.data?.me?.id) {
  //   return redirect(
  //     `${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}sso-login-redirect?redirect_url=pmpo&redirect_to=${process.env.NEXT_PUBLIC_RES_AI_URL}/session&sso=true`,
  //   );
  // }
  // if (data?.data?.me?.roleAttribute?.length > 0) {
  //   const isValidAdmin = data?.data?.me?.roleAttribute.some(
  //     (role: any) =>
  //       role.roleAttributeConfigId?.slug === getChatSlug() &&
  //       role.value.type === "APPROVED",
  //   );
  //   if (!isValidAdmin) {
  //     return redirect("/chat");
  //   }
  // }
  return <ChatInterface chatSlug={paramsData?.chatSlug} />;
};

export default page;
