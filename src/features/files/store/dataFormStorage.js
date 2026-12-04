export const CREATED_FILES_KEY = "selo-created-efiles";
const orderKey = (fileId) => `selo-data-form-orders:${fileId}`;
export function readCreatedFiles() {
  try {
    const result = JSON.parse(localStorage.getItem(CREATED_FILES_KEY) || "[]");
    return Array.isArray(result) ? result : [];
  }
  catch {
    return [];
  }
}
export function readOrders(fileId) {
  try {
    const result = JSON.parse(localStorage.getItem(orderKey(fileId)) || "[]");
    return Array.isArray(result) ? result : [];
  }
  catch {
    return [];
  }
}
export function writeOrders(fileId, rows) {
  try {
    localStorage.setItem(orderKey(fileId), JSON.stringify(rows));
    return true;
  }
  catch {
    return false;
  }
}
export function newRecordId() { return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`; }
