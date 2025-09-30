"use server"

import { getCryptoSecret } from "./crypto-token";

export const rocserverSideAction =async(query:string,variables:any)=>{
    console.log("enteeeer")
    const token = await getCryptoSecret();
        try {
    const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
                  "x-api-key": process.env.TEAMS_X_API_KEY!,
        Authorization: `Bearer ${token}`,

      },
      body: JSON.stringify({
        query: query,
        variables: variables,
      }),
    });

    const result = await response.json();
console.log(result,"re")
    if (result.errors?.length) {
      throw new Error(result.errors);

    } else {
        return result?.data
    }
  } catch (err) {
    return { error: err };
  }
}

