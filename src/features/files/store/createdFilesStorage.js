/** Shared browser-mock data contract. FileCreate writes to the same key. */
export const CREATED_FILES_STORAGE_KEY = "selo-created-efiles";
export const FILE_MOVEMENTS_STORAGE_KEY = "selo-created-file-movements-v1";
export function readCreatedFiles() {
  try {
    const data = JSON.parse(localStorage.getItem(CREATED_FILES_STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data.filter((item) => !!item && typeof item === "object" && typeof item.id === "string" && typeof item.fileNo === "string") : [];
  }
  catch {
    return [];
  }
}
export function writeCreatedFiles(files) {
  localStorage.setItem(CREATED_FILES_STORAGE_KEY, JSON.stringify(files));
  window.dispatchEvent(new Event("selo-created-files-updated"));
}
export function readFileMovements() {
  try {
    const data = JSON.parse(localStorage.getItem(FILE_MOVEMENTS_STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  }
  catch {
    return [];
  }
}
export function appendFileMovements(movements) {
  localStorage.setItem(FILE_MOVEMENTS_STORAGE_KEY, JSON.stringify([...readFileMovements(), ...movements]));
  window.dispatchEvent(new Event("selo-created-files-updated"));
}
