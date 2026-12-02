import httpClient from "./httpClient";
import { ERRORS } from "../constants/messages";

export async function getNavigation() {
  // Spring uses the session cookie to authenticate this request.
  const { data } = await httpClient.get("/api/navigation");

  if (data?.success !== true || !Array.isArray(data.data)) {
    throw new Error(ERRORS.NAVIGATION.INVALID_RESPONSE);
  }

  return data.data;
}
