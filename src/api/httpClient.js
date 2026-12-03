// 1011 START
import axios from "axios";
import { logRequest, logResponse, logError } from "./logger";

/* =====================================================
   REFERENCE USER CONTEXT & API BASE CONFIG
   Note: These header values are reference defaults for
   local development until login/auth sets "selo-user-context"
   in localStorage.
===================================================== */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const REFERENCE_USER_CONTEXT = {
  empSeqNo: "529529000016",
  forceNo: "911030012",
  name: "ANIL KUMAR KAMBOJ",
  // Synced with active session user (ANIL KUMAR KAMBOJ, post 1000000528, DTE-GEN) so GenerateReceipt and /Created use the same post
  namewithDesc: "ANIL KUMAR KAMBOJ, IT WING, DTE-GEN",
  posts: "1000000528",
  postName: "SYSADMIN-IT-DG",
  branchId: "1",
  unitId: "999",
  delegated: "N",
};


const sanitizeStringHeader = (value, fallback) => {
  const trimmed = String(value ?? "").trim();
  return trimmed || fallback;
};

const sanitizeNumericHeader = (value, fallback) => {
  const trimmed = String(value ?? "").trim();
  return /^\d+$/.test(trimmed) ? trimmed : fallback;
};

export const USER_CONTEXT_STORAGE_KEY = "selo-user-context";
export const USER_CONTEXT_EVENT = "selo-user-context-updated";

export const getUserContext = () => {
  try {
    const saved = localStorage.getItem(USER_CONTEXT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        return { ...REFERENCE_USER_CONTEXT, ...parsed };
      }
    }
  } catch {
    // Fallback to reference user context when storage is unavailable or malformed
  }
  return { ...REFERENCE_USER_CONTEXT };
};

export const syncSessionUserContext = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/auth/currentUser`, {
      timeout: 10000,
    });
    const data = response?.data;
    if (data?.authenticated && data?.posts) {
      const nextContext = {
        empSeqNo: sanitizeStringHeader(data.empSeqNo, REFERENCE_USER_CONTEXT.empSeqNo),
        forceNo: sanitizeStringHeader(data.forceNo, REFERENCE_USER_CONTEXT.forceNo),
        name: sanitizeStringHeader(data.name, REFERENCE_USER_CONTEXT.name),
        namewithDesc: sanitizeStringHeader(data.namewithDesc, REFERENCE_USER_CONTEXT.namewithDesc),
        posts: sanitizeNumericHeader(data.posts, REFERENCE_USER_CONTEXT.posts),
        postName: sanitizeStringHeader(data.postName, REFERENCE_USER_CONTEXT.postName),
        branchId: sanitizeNumericHeader(data.branchId, REFERENCE_USER_CONTEXT.branchId),
        unitId: sanitizeNumericHeader(data.unitId, REFERENCE_USER_CONTEXT.unitId),
        delegated: sanitizeStringHeader(data.delegated, REFERENCE_USER_CONTEXT.delegated),
      };
      const serialized = JSON.stringify(nextContext);
      if (localStorage.getItem(USER_CONTEXT_STORAGE_KEY) !== serialized) {
        localStorage.setItem(USER_CONTEXT_STORAGE_KEY, serialized);
        window.dispatchEvent(new Event(USER_CONTEXT_EVENT));
      }
      return nextContext;
    }

    if (data?.authenticated === false && localStorage.getItem(USER_CONTEXT_STORAGE_KEY) !== null) {
      localStorage.removeItem(USER_CONTEXT_STORAGE_KEY);
      window.dispatchEvent(new Event(USER_CONTEXT_EVENT));
    }
  } catch {
    // Keep existing stored or reference context if session sync fails
  }
  return getUserContext();
};

export const getUserContextHeaders = () => {
  const user = getUserContext();
  return {
    EmpSeqNo: sanitizeStringHeader(user.empSeqNo, REFERENCE_USER_CONTEXT.empSeqNo),
    ForceNo: sanitizeStringHeader(user.forceNo, REFERENCE_USER_CONTEXT.forceNo),
    Name: sanitizeStringHeader(user.name, REFERENCE_USER_CONTEXT.name),
    NamewithDesc: sanitizeStringHeader(user.namewithDesc, REFERENCE_USER_CONTEXT.namewithDesc),
    Posts: sanitizeNumericHeader(user.posts, REFERENCE_USER_CONTEXT.posts),
    PostName: sanitizeStringHeader(user.postName, REFERENCE_USER_CONTEXT.postName),
    BranchId: sanitizeNumericHeader(user.branchId, REFERENCE_USER_CONTEXT.branchId),
    UnitId: sanitizeNumericHeader(user.unitId, REFERENCE_USER_CONTEXT.unitId),
    Delegated: sanitizeStringHeader(user.delegated, REFERENCE_USER_CONTEXT.delegated),
  };
};

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
});

/* =====================================================
   REQUEST INTERCEPTOR
   1. Injects user-context headers on every request.
   2. Sets Content-Type automatically.
   3. Logs request details in dev mode.
===================================================== */
httpClient.interceptors.request.use((config) => {
  // Track start time for response duration logging
  config._startTime = Date.now();

  const contextHeaders = getUserContextHeaders();
  config.headers = config.headers || {};

  Object.entries(contextHeaders).forEach(([key, value]) => {
    if (config.headers[key] === undefined) {
      config.headers[key] = value;
    }
  });

  if (config.data instanceof FormData) {
    // Let the browser/Axios attach the multipart/form-data boundary automatically
    if (typeof config.headers.delete === "function") {
      config.headers.delete("Content-Type");
    } else {
      delete config.headers["Content-Type"];
    }
  } else if (config.data !== undefined && !config.headers["Content-Type"]) {
    config.headers["Content-Type"] = "application/json";
  }

  logRequest?.(config);
  return config;
});

/* =====================================================
   RESPONSE INTERCEPTOR
   1. Logs successful responses in dev mode.
   2. Logs errors with status + message in dev mode.
   3. Re-throws error so calling code can handle it.
===================================================== */
httpClient.interceptors.response.use(
  (response) => {
    logResponse?.(response);
    return response;
  },
  (error) => {
    logError?.(error);
    return Promise.reject(error); // let the caller handle the error
  }
);

export default httpClient;

/* =====================================================
   COMMON LIST REQUEST BODY BUILDER
   Use this for all paginated list APIs (POST-based).
   Automatically picks postId from current user context.

   @param {object} params   - Values passed by the caller (page, search, sort etc.)
   @param {object} defaults - Fallback defaults specific to each API
                              e.g. { order: "mov.sent_on", orderDir: "DESC" }

   Usage example:
     buildListRequestBody(params, { order: "mov.sent_on" })
     → builds the full request body with correct types and fallbacks

   Fields explained:
     postId   → logged-in user's post ID (auto-read from user context)
     start    → how many records to skip (for pagination: (page-1) * pageSize)
     length   → how many records to return per page
     draw     → datatable request counter (tracks response order)
     search   → global search keyword typed by user
     order    → which DB column to sort by
     orderDir → sort direction: "ASC" or "DESC"
===================================================== */
export const buildListRequestBody = (params = {}, defaults = {}) => {
  const user = getUserContext();
  return {
    postId:   String(params.postId   ?? user.posts ?? ""),  // logged-in user's post
    start:    Number(params.start    ?? 0),                 // pagination offset
    length:   Number(params.length   ?? 10),                // records per page
    draw:     Number(params.draw     ?? 1),                 // datatable draw counter
    search:   String(params.search   ?? ""),                // search keyword
    order:    String(params.order    ?? defaults.order    ?? "created_on"), // sort column
    orderDir: String(params.orderDir ?? defaults.orderDir ?? "DESC"),       // sort direction
  };
};
// 1011 END

