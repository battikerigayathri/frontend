"use server"

import { getCryptoSecret } from "./crypto-token";

export const rocserverSideAction =async(query:string,variables:any)=>{
    console.log("enteeeer")
    // const token = await getCryptoSecret();
        try {
    const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `${process.env.AUTHORIZATION}`,

      },
      body: JSON.stringify({
        query: query,
        variables: variables,
      }),
    });

    const result = await response.json();
console.log(JSON.stringify(result, null, 2),"re")
    if (result.errors?.length) {
      throw new Error(result.errors);

    } else {
        return result?.data
    }
  } catch (err) {
    return { error: err };
  }
}

