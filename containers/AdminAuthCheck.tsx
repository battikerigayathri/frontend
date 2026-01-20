import UnAuthorizedPopup from "@/components/unAuthorizedPopup";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const AdminAuthCheck = async () => {
  const headersList = await headers();
  const pathname = headersList.get("x-invoke-path") || "/session";
  const rocSid = (await cookies()).get("res-ai-session")?.value;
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

  if (!data?.data?.me?.id) {
    const fullRedirectUrl = `${process.env.NEXT_PUBLIC_RES_AI_URL}/session?source=${pathname}`;
    return redirect(`${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}en-in?redirect_to=${encodeURIComponent(fullRedirectUrl)}`);
  }
  if (data?.data?.me?.roleAttribute?.length > 0) {
    // console.log("user role", data?.data?.me?.roleAttribute);
    const isValidAdmin = data?.data?.me?.roleAttribute.some(
      (role: any) =>
        (role?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" ||
          role?.roleAttributeConfigId?.slug === "VGEN_AI_SUPER_ADMIN") &&
        role?.value?.type === "APPROVED"
    );
    if (!isValidAdmin) {
      return redirect("/")
      // return (
      //   <UnAuthorizedPopup />
      // )
      // return redirect(`${process.env.NEXT_PUBLIC_ROC_FRONTEND_URL}sso-login-redirect?redirect_url=pmpo&redirect_to=${process.env.NEXT_PUBLIC_RES_AI_URL}/session&sso=true`);
    }
  }
  return <></>;
};

export default AdminAuthCheck;
