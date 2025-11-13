"use server";

import { getCryptoSecret } from "./crypto-token";

export const teamsServerSideAction = async (email: any, tenantId: any) => {
  // console.log("email", email);
  // if(tenantId !== process.env.TENANT_ID){
  //   return { error: "Unauthorized access" };
  // }
  //   const token = await getCryptoSecret();

  try {
    const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // "x-api-key": process.env.TEAMS_X_API_KEY!,
        Authorization: `${process.env.AUTHORIZATION!}`,
      },
      body: JSON.stringify({
        query: `query GetUser($where: whereUserInput!) {
                  getUser(where: $where) {
                    id
                    email
                    firstName
                    lastName
                    role
                    roleAttribute {
                      id
                      appId {
                        id
                        slug
                      }
                      roleAttributeConfigId {
                        slug
                      }
                      value {
                        value
                      }
                    }
                  }
                }`,
        variables: {
          where: {
            email: {
              contains: email,
            },
          },
        },
      }),
    });

    const result = await response.json();
    if (result.errors?.length) {
      throw new Error(result.errors);
    } else {
      return result?.data;
    }
  } catch (err) {
    return { error: err };
  }
};
