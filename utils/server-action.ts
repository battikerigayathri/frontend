"use server"
export const serverSideAction =async(query:string,variables:any)=>{
    console.log("enteeeer")
        try {
    const response = await fetch(process.env.NEXT_PUBLIC_EMAIL_BACKEND_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
          Authorization: process.env.AUTHORIZATION!,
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