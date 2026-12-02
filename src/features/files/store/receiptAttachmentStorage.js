import { ERRORS } from "../../../constants/messages";
const LINKS_KEY = "selo-file-receipt-attachments-v1";
const DB_NAME = "selo-receipt-attachment-files-v1";
const DB_STORE = "blobs";
/** No invented records: caller may pass API results when the Receipt module is connected. */
export function readAvailableReceipts() { return []; }
function readAll() {
  try {
    const value = JSON.parse(localStorage.getItem(LINKS_KEY) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value))
      return {};
    return value;
  }
  catch {
    return {};
  }
}
export function readFileReceiptLinks(fileNo) {
  const value = readAll()[fileNo];
  return Array.isArray(value) ? value : [];
}
/** Same receipt cannot be linked twice to one file. Uploaded file ids are unique. */
export function appendFileReceiptLinks(targets, links) {
  const current = readAll();
  for (const target of targets) {
    if (!target.fileNo)
      continue;
    const previous = Array.isArray(current[target.fileNo]) ? current[target.fileNo] : [];
    current[target.fileNo] = [...previous];
    for (const link of links) {
      if (link.kind === "receipt" && current[target.fileNo].some(item => item.kind === "receipt" && item.receiptId === link.receiptId))
        continue;
      if (current[target.fileNo].some(item => item.id === link.id))
        continue;
      current[target.fileNo].push(link);
    }
  }
  localStorage.setItem(LINKS_KEY, JSON.stringify(current));
  window.dispatchEvent(new Event("selo-file-receipts-updated"));
}
function database() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error(ERRORS.STORAGE.NOT_SUPPORTED));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE))
        db.createObjectStore(DB_STORE);
    };
    request.onerror = () => reject(request.error ?? new Error(ERRORS.STORAGE.OPEN_FAILED));
    request.onsuccess = () => resolve(request.result);
  });
}
function blobAction(mode, callback) {
  return database().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, mode);
    const request = callback(tx.objectStore(DB_STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(ERRORS.STORAGE.FAILED));
    tx.oncomplete = () => db.close();
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error(ERRORS.STORAGE.ABORTED)); };
  }));
}
export async function saveUploadedBlob(id, file) {
  await blobAction("readwrite", store => store.put(file, id));
}
export async function readUploadedBlob(id) {
  const value = await blobAction("readonly", store => store.get(id));
  return value ?? null;
}
export async function deleteUploadedBlob(id) {
  await blobAction("readwrite", store => store.delete(id));
}
