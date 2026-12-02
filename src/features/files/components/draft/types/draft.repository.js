import { ERRORS } from "../../../../../constants/messages";
/** Swap this adapter for an Axios/API adapter without changing the UI. */
const KEY = (fileId) => `selo-ordinary-drafts:v1:${fileId}`;
const DB_NAME = "selo-ordinary-draft-files";
const STORE = "signed-pdfs";
function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE))
        db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error(ERRORS.DRAFT.STORAGE_OPEN_FAILED));
  });
}
async function blobAction(mode, operation) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = operation(tx.objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error(ERRORS.DRAFT.STORAGE_ERROR));
      tx.onerror = () => reject(tx.error ?? new Error(ERRORS.DRAFT.STORAGE_TX_ERROR));
    });
  }
  finally {
    db.close();
  }
}
function read(fileId) {
  try {
    const value = JSON.parse(localStorage.getItem(KEY(fileId)) ?? "[]");
    return Array.isArray(value) ? value : [];
  }
  catch {
    return [];
  }
}
export const localDraftRepository = {
  async list(fileId) { return read(fileId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); },
  async save(record) {
    const items = read(record.fileId).filter(item => item.id !== record.id);
    items.push(record);
    localStorage.setItem(KEY(record.fileId), JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("selo-ordinary-drafts-updated", { detail: { fileId: record.fileId } }));
  },
  async remove(fileId, draftId) {
    const items = read(fileId);
    const target = items.find(item => item.id === draftId);
    if (target) {
      for (const version of target.versions)
        if (version.signedPdfKey)
          await this.removeSignedPdf(version.signedPdfKey);
    }
    localStorage.setItem(KEY(fileId), JSON.stringify(items.filter(item => item.id !== draftId)));
    window.dispatchEvent(new CustomEvent("selo-ordinary-drafts-updated", { detail: { fileId } }));
  },
  async getSignedPdf(key) { return (await blobAction("readonly", store => store.get(key))) ?? null; },
  async putSignedPdf(key, pdf) { await blobAction("readwrite", store => store.put(pdf, key)); },
  async removeSignedPdf(key) { await blobAction("readwrite", store => store.delete(key)); }
};
export const createDraftId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const createDraftNumber = () => `DFA/${new Date().getFullYear()}/${Date.now().toString().slice(-9)}`;
