import httpClient from "./httpClient";

export async function getNavigation() {
  // Spring uses the session cookie to authenticate this request.
  const { data } = await httpClient.get("/api/navigation");

  if (data?.success !== true || !Array.isArray(data.data)) {
    throw new Error("Invalid navigation response");
  }

  return data.data;
}
