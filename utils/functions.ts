import { ClassValue, clsx } from "clsx";
import { getCookie } from "cookies-next";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function authCheck() {
  const rocSid = await getCookie("res-ai-session");

  console.log(rocSid, "rocSid");

  const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
    method: "POST",
    body: JSON.stringify({
      query: `query Me {
            me {
                id
                roleAttribute {
                    id
                    value {
                        id
                        type
                        label
                    }
                    roleAttributeConfigId {
                        id
                        name
                        slug
                    }
                }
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

  return data;
}
