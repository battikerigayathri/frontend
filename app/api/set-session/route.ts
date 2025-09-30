import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  const redirectTo = searchParams.get("redirectTo") || "/";

  if (!sessionId) {
    return NextResponse.redirect(new URL("/chatbots", request.url));
  }

  const res = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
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
      session: sessionId || "",
      "x-api-key": "121",
    },
  });
  const data = await res.json();
  const currentUrl = process.env.NEXT_PUBLIC_RES_AI_URL;

  if (data?.data?.me?.id && data?.data?.me?.email.includes("@resmed.")) {
    const response = NextResponse.redirect(new URL(redirectTo, currentUrl));

    // Set the cookie on the response
    response.cookies.set("res-ai-session", sessionId, {
      path: "/",
      domain: currentUrl?.split("/")[2].split(":")[0] || "",
    });
    return response;
  } else {
    return NextResponse.redirect(new URL("/chatbots", currentUrl));
  }
}
