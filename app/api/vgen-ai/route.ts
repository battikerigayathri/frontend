import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { getCookie } from "cookies-next";
import { cookies } from "next/headers";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rocUser = req.headers.get("roc-user")
    const { endPoint, options, payload, method = "POST" } = body;
    const cookieStore = cookies();
    const rocSid = (await cookieStore).get("rocSid");
    const data = await fetch(
      `${process.env.NEXT_PUBLIC_RES_AI_BACKEND_URL}${endPoint}`,
      {
        method: method,
        headers: {
          "content-type": "application/json",
          "x-api-key": process.env.X_API_KEY,
          Authorization: getAuthorizationHeader(),
          "roc-session": rocSid?.value && rocSid?.value !== "undefined" ? rocSid?.value : rocUser

        },
        body: method === "GET" ? undefined : JSON.stringify(payload),
        ...options,
      },
    );
    if (!data.status.toString().startsWith("2")) {
      let parseData = await data.json();
      console.log(parseData, "error from backend");
      throw new Error(parseData.error?.error);
    }
    let parseData = await data.json();

    return NextResponse.json(parseData);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

const getAuthorizationHeader = () => {
  const eat = Math.floor(Date.now() / 1000) + 60;

  const token = jwt.sign({ eat }, process.env.APP_SECRET!, {
    algorithm: "HS256",
  });
  return `Bearer ${token}`;
};
