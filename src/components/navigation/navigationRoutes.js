import HomePage from "../../features/home/pages/HomePage";
import ReceiptInbox from "../../features/receipts/pages/ReceiptInbox";
import ReceiptSent from "../../features/receipts/pages/ReceiptSent";
import ReceiptClosed from "../../features/receipts/pages/ReceiptClosed";
import ReceiptCreated from "../../features/receipts/pages/ReceiptCreated";
import ReceiptBrowseDiarise from "../../features/receipts/pages/ReceiptBrowseDiarise";
import FileCreate from "../../features/files/pages/FileCreate";
import FilesCreated from "../../features/files/pages/FilesCreated";
import FilesSent from "../../features/files/pages/FilesSent";
import FilesInbox from "../../features/files/pages/FilesInbox";
import FilesClosed from "../../features/files/pages/FilesClosed";
import FilesPark from "../../features/files/pages/FilesPark";
import FilesVolume from "../../features/files/pages/FilesVolume";
import FilesPart from "../../features/files/pages/FilesPart";

// Maps a backend screenKey such as receipt_inbox to the React page ReceiptInbox.
const pagesByScreenKey = new Map([
  ["home", HomePage],
  ["receipt_createnew", ReceiptBrowseDiarise],
  ["receipt_sent", ReceiptSent],
  ["receipt_created", ReceiptCreated],
  ["receipt_closed", ReceiptClosed],
  ["receipt_inbox", ReceiptInbox],
  ["files_part", FilesPart],
  ["files_volume", FilesVolume],
  ["files_createnew", FileCreate],
  ["files_inbox", FilesInbox],
  ["files_created", FilesCreated],
  ["files_sent", FilesSent],
  ["files_closed", FilesClosed],
  ["files_park", FilesPark],
]);

// A sidebar URL has one path segment, such as receipt_inbox.
const slugPattern = /^[a-z0-9][a-z0-9_-]*$/i;

// Start with an empty menu while the API request is pending.
export function buildNavigationRoutes(items = []) {
  // Store routes by URL and remember URLs claimed by multiple menu items.
  const byPath = new Map();
  const duplicates = new Set();

  function visit(entries) {
    for (const item of entries) {
      if (Array.isArray(item.children)) {
        // Groups contain menu items. Walk their children to find the links.
        visit(item.children);
      } else if (typeof item.screenKey === "string" && slugPattern.test(item.screenKey)) {
        // Turn an API key such as receipt_inbox into the URL /receipt_inbox.
        const path = `/${item.screenKey}`;
        // Compare URLs without case differences and keep the API spelling for links.
        const key = path.toLowerCase();
        if (duplicates.has(key)) continue;
        if (byPath.has(key)) {
          // Disable both links when multiple items claim the same URL.
          byPath.delete(key);
          duplicates.add(key);
        } else {
          // Pair the URL with the page component registered for this screen key.
          byPath.set(key, { id: item.id, path, Component: pagesByScreenKey.get(item.screenKey.toLowerCase()) });
        }
      }
    }
  }

  visit(items);
  // An API item needs a registered React page before the sidebar can link to it.
  for (const [key, route] of byPath) {
    if (!route.Component) byPath.delete(key);
  }
  // Share the finished lookup with the sidebar and the page renderer.
  return byPath;
}

// Resolve the browser URL to the page that NavigationPage should render.
export function getNavigationRoute(routes, pathname) {
  return routes.get(pathname.replace(/\/+$/, "").toLowerCase());
}

// Find this item's clickable URL and confirm that it belongs to the same item ID.
export function getItemRoute(routes, item) {
  if (typeof item.screenKey !== "string") return undefined;
  const route = routes.get(`/${item.screenKey.toLowerCase()}`);
  return route?.id === item.id ? route : undefined;
}
