export async function serverFetch(endPoint: string, body: any, options: any, method?: string) {
  const userId = await localStorage.getItem("userId");
  try {
    const data = await fetch(
      `${process.env.NEXT_PUBLIC_RES_AI_URL}/api/vgen-ai`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "roc-user": userId || ""
        },
        body: JSON.stringify({
          options,
          endPoint,
          payload: body,
          method
        }),
      },
    );
    if (!data.status.toString().startsWith("2")) {
      let parseData = await data.json();
      throw new Error(parseData.error);
    }
    let parseData = await data.json();
    return parseData;
  } catch (error) {
    return { error: error };
  }
}
