import axios from "axios";
import { API_BASE_URL, getUserContext, getUserContextHeaders, REFERENCE_USER_CONTEXT } from "./httpClient";

const DEFAULT_TIMEOUT = 30000;

const jsonHeaders = () => ({
  ...getUserContextHeaders(),
  "Content-Type": "application/json",
});

/* True when a value should be replaced by its default */
const isMissing = (value) => value === undefined || value === null || value === "";
/* Returns the value if it was passed, otherwise the fallback */
const pick = (value, fallback) => (isMissing(value) ? fallback : value);
/* The caller's postId, or the logged-in user's post */
const currentPostId = (postId) => String(pick(postId, getUserContext().posts || REFERENCE_USER_CONTEXT.posts));

/* Shared request helper for all three functions */
const send = async (method, path, data, timeout = DEFAULT_TIMEOUT) => {
  const response = await axios({
    method,
    url: `${API_BASE_URL}${path}`,
    headers: jsonHeaders(),
    ...(data !== undefined && { data }),
    timeout,
  });
  return response.data;
};

/* POST for paged lists: builds the standard paging body, then sends it */
export const postListApi = (path, params = {}, timeout) => {
  const { postId, start, length, draw, search, orderColumn, orderDir } = params;
  const body = {
    postId: currentPostId(postId),
    start: Number(pick(start, 0)),
    length: Number(pick(length, 20)),
    draw: Number(pick(draw, 1)),
    search: String(pick(search, "")),
    orderColumn: pick(orderColumn, null),
    orderDir: pick(orderDir, "desc"),
  };
  return send("POST", path, body, timeout);
};
/* POST without paging: sends the body as given */
export const postApi = (path, data = {}, timeout) => send("POST", path, data, timeout);
/* GET: pass only the URL (optional timeout) */
export const getApi = (path, timeout) => send("GET", path, undefined, timeout);
/* POST with a JSON body built from named fields */
export const postBodyApi = (path, fields = {}, timeout) => {
  const body = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => !isMissing(value))
  );
  return send("POST", path, body, timeout);
};