/* =====================================================
   API LOGGER
   Centralized logging for all httpClient API calls.

   - Only logs in development mode (import.meta.env.DEV).
   - Completely silent in production build — no extra config needed.
   - Used by httpClient.js request & response interceptors.

   Log format in browser Console tab:
     ⬆ POST /api/receipt/Inbox           ← request  (green,  collapsible)
     ⬇ 200 POST /api/receipt/Inbox 143ms ← response (blue,   collapsible)
     ✖ ERROR POST /api/receipt/Inbox     ← error    (red,    collapsible)

   -------------------------------------------------------
   HOW TO DISABLE LOGGING (3 ways — all safe, no errors):
   -------------------------------------------------------

   WAY 1 — Browser toggle (no code change needed):
     Open browser DevTools Console and run:
       localStorage.setItem("disable-api-logs", "true")
     To re-enable:
       localStorage.removeItem("disable-api-logs")

   WAY 2 — Comment out the import in httpClient.js:
     // import { logRequest, logResponse, logError } from "./logger";
     The ?. calls in httpClient.js handle undefined safely — no crash.

   WAY 3 — Comment out or empty this entire file:
     All exports become undefined → httpClient.js skips them silently
     because it uses optional chaining: logRequest?.(), logResponse?.(), logError?.()

===================================================== */

const isDev = import.meta.env.DEV;

const isLoggingEnabled = () => {
  if (!isDev) return false;
  try {
    return localStorage.getItem("disable-api-logs") !== "true";
  } catch {
    return true;
  }
};

/* ---- REQUEST logger ---- */
export const logRequest = (config) => {
  if (!isLoggingEnabled()) return;

  console.groupCollapsed(
    `%c⬆ ${config.method?.toUpperCase()} ${config.url}`,
    "color: #4CAF50; font-weight: bold;"
  );
  if (config.data) console.log("Body   :", config.data);
  console.groupEnd();
};

/* ---- RESPONSE logger ---- */
export const logResponse = (response) => {
  if (!isLoggingEnabled()) return;

  const duration = response.config?._startTime
    ? `${Date.now() - response.config._startTime}ms`
    : "";

  console.groupCollapsed(
    `%c⬇ ${response.status} ${response.config?.method?.toUpperCase()} ${response.config?.url} ${duration}`,
    "color: #2196F3; font-weight: bold;"
  );
  console.log("Data   :", response.data);
  console.groupEnd();
};

/* ---- ERROR logger ---- */
export const logError = (error) => {
  if (!isLoggingEnabled()) return;

  console.groupCollapsed(
    `%c✖ ERROR ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
    "color: #f44336; font-weight: bold;"
  );
  console.log("Status :", error.response?.status);
  console.log("Message:", error.message);
  console.log("Response:", error.response?.data);
  console.groupEnd();
};
