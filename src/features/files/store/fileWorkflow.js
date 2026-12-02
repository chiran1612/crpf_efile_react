/** Browser-mock workflow transaction and canonical File View identity.
 * No server state is modified. Writes are rolled back if browser storage throws. */
import { ERRORS } from "../../../constants/messages";
import { CREATED_FILES_STORAGE_KEY, FILE_MOVEMENTS_STORAGE_KEY, readCreatedFiles, readFileMovements } from "./createdFilesStorage";
import { prepareGreenNoteFinalizations } from "./fileViewMockStore";
import { INBOX_KEY, readInboxFiles, readInboxState, toSendDocument } from "./inboxSendBridge";
export function readWorkflowSnapshot() {
  return { files: readCreatedFiles(), movements: readFileMovements(), inbox: readInboxState() };
}
/** One synchronous logical transaction. Restores previous keys on a write failure. */
export function commitWorkflow(next, finalizeGreenNoteFileIds = []) {
  const changes = [
    [CREATED_FILES_STORAGE_KEY, JSON.stringify(next.files)],
    [FILE_MOVEMENTS_STORAGE_KEY, JSON.stringify(next.movements)]
  ];
  // Do not initialize an empty Inbox merely because Created/Sent changed:
  // FilesInbox uses its built-in demo seed until the Inbox is first visited.
  if (localStorage.getItem(INBOX_KEY) !== null || next.inbox.files.length || next.inbox.movements.length) {
    changes.push([INBOX_KEY, JSON.stringify(next.inbox)]);
  }
  if (finalizeGreenNoteFileIds.length) {
    changes.push(...prepareGreenNoteFinalizations(finalizeGreenNoteFileIds, new Date().toISOString()));
  }
  const before = changes.map(([key]) => [key, localStorage.getItem(key)]);
  try {
    for (const [key, value] of changes)
      localStorage.setItem(key, value);
  }
  catch (error) {
    for (const [key, value] of before) {
      try {
        if (value === null)
          localStorage.removeItem(key);
        else
          localStorage.setItem(key, value);
      }
      catch { /* Browser storage may be unavailable; caller receives the error. */ }
    }
    throw error;
  }
  window.dispatchEvent(new Event("selo-created-files-updated"));
  window.dispatchEvent(new Event("selo-inbox-files-updated"));
}
export function findFileForView(routeId) {
  const file = readCreatedFiles().find(row => row.id === routeId || row.fileNo === routeId) ?? null;
  const inbox = file ? null : readInboxFiles().find(row => row.id === routeId || row.fileNo === routeId) ?? null;
  return { id: file?.id ?? inbox?.id ?? routeId, file: file ?? (inbox ? toSendDocument(inbox) : null), inbox };
}
/** Restore an Inbox-origin file to the recipient's Inbox, not to Created Files. */
export function toInboxFile(file) {
  return {
    id: file.id, compNo: Number(file.compNo) || 0, fileNo: file.fileNo,
    subject: file.subject || file.subCategory, sentBy: file.sentBy ?? "",
    sentOn: file.createdAt, readOn: file.readOn ?? null, dueOn: file.dueOn ?? null,
    remarks: file.remarks || "", status: file.readOn ? "Read" : "Unread",
    priority: file.priority || "Normal"
  };
}
/** Preserve notes/orders drafted via an older File-No.-based URL. */
export function migrateLegacyFileViewKeys(fileId, fileNo) {
  if (!fileNo || fileNo === fileId)
    return;
  for (const prefix of ["selo-file-notes-v2:", "selo-data-form-orders:", "selo-draft-content:"]) {
    const target = `${prefix}${fileId}`;
    const legacy = localStorage.getItem(`${prefix}${fileNo}`);
    if (localStorage.getItem(target) === null && legacy !== null) {
      try {
        localStorage.setItem(target, legacy);
      }
      catch { /* Keep the old data intact. */ }
    }
  }
}
/** File View actions are browser-local until the backend endpoints are connected.
 * Keep park/link data separate from CreatedFileStatus so existing Send/Pull Back rules stay intact. */
export const FILE_VIEW_ACTIONS_KEY = "selo-file-view-actions-v1";
const emptyFileViewActions = () => ({ parked: {}, links: {}, events: [] });
export function readFileViewActions() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FILE_VIEW_ACTIONS_KEY) || "null");
    if (!parsed || typeof parsed !== "object")
      return emptyFileViewActions();
    const data = parsed;
    return {
      parked: data.parked && typeof data.parked === "object" ? data.parked : {},
      links: data.links && typeof data.links === "object" ? data.links : {},
      events: Array.isArray(data.events) ? data.events : []
    };
  }
  catch {
    return emptyFileViewActions();
  }
}
function commitFileViewActions(next) {
  localStorage.setItem(FILE_VIEW_ACTIONS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("selo-file-view-actions-updated"));
}
const actionId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
export function readParkedFile(fileId) {
  return readFileViewActions().parked[fileId] ?? null;
}
export function readLinkedFileRecords(fileId) {
  return readFileViewActions().links[fileId] ?? [];
}
export function readFileViewEvents(fileId) {
  return readFileViewActions().events.filter(item => item.fileId === fileId);
}
export function parkFileInView(fileId, fileNo, dueDate, remarks) {
  if (!fileId || !dueDate || !remarks.trim())
    throw new Error(ERRORS.FILE_VIEW.PARK_DUE_DATE_AND_REMARK_REQUIRED);
  const next = readFileViewActions();
  if (next.parked[fileId])
    throw new Error(ERRORS.FILE_VIEW.ALREADY_PARKED);
  const now = new Date().toISOString();
  next.parked[fileId] = { fileId, fileNo, dueDate, remarks: remarks.trim(), parkedAt: now };
  next.events.unshift({ id: actionId(), fileId, action: "park", date: now, remarks: remarks.trim() });
  commitFileViewActions(next);
}
export function unparkFileInView(fileId) {
  const next = readFileViewActions();
  if (!next.parked[fileId])
    throw new Error(ERRORS.FILE_VIEW.NOT_PARKED);
  delete next.parked[fileId];
  next.events.unshift({ id: actionId(), fileId, action: "unpark", date: new Date().toISOString(), remarks: "File unparked" });
  commitFileViewActions(next);
}
export function linkFilesToFile(fileId, candidates, remarks) {
  if (!fileId || !remarks.trim())
    throw new Error(ERRORS.FILE_VIEW.ENTER_LINK_REMARKS);
  const next = readFileViewActions();
  const current = next.links[fileId] ?? [];
  const existing = new Set(current.map(row => row.targetId));
  const now = new Date().toISOString();
  const additions = candidates.filter(row => row.targetId !== fileId && !existing.has(row.targetId))
    .map(row => ({ ...row, id: actionId(), linkedOn: new Date(now).toLocaleString("en-IN"), remarks: remarks.trim() }));
  if (!additions.length)
    return 0;
  next.links[fileId] = [...current, ...additions];
  next.events.unshift({ id: actionId(), fileId, action: "link", date: now, remarks: remarks.trim(), recipient: additions.map(row => row.fileNo).join(", ") });
  commitFileViewActions(next);
  return additions.length;
}
export function unlinkFileFromFile(fileId, targetId) {
  const next = readFileViewActions();
  const current = next.links[fileId] ?? [];
  const removed = current.find(row => row.targetId === targetId);
  if (!removed)
    return;
  next.links[fileId] = current.filter(row => row.targetId !== targetId);
  next.events.unshift({ id: actionId(), fileId, action: "unlink", date: new Date().toISOString(), remarks: `Unlinked ${removed.fileNo}`, recipient: removed.fileNo });
  commitFileViewActions(next);
}
/** Discover real records from existing Created/Sent and Inbox browser-mock stores; never fabricate a file number. */
export function readLinkCandidates(excludeFileId) {
  const created = readCreatedFiles().map(file => ({
    id: file.id, nature: file.fileType === "data-form" ? "D" : "O",
    compNo: file.compNo == null ? "—" : String(file.compNo), fileNo: file.fileNo,
    subject: file.subject || file.subCategory || "—", year: String(file.createdAt || "").slice(0, 4)
  }));
  const inbox = readInboxFiles().map(file => ({
    id: file.id, nature: "D", compNo: file.compNo == null ? "—" : String(file.compNo),
    fileNo: file.fileNo, subject: file.subject || "—", year: String(file.sentOn || "").slice(0, 4)
  }));
  const unique = new Map();
  const alreadyLinked = new Set(readLinkedFileRecords(excludeFileId).map(row => row.fileNo));
  for (const file of [...created, ...inbox]) {
    if (file.id !== excludeFileId && file.fileNo && !alreadyLinked.has(file.fileNo))
      unique.set(file.fileNo, file);
  }
  return [...unique.values()].sort((a, b) => b.year.localeCompare(a.year) || a.fileNo.localeCompare(b.fileNo));
}
/**
 * Send Back is an outgoing movement from the recipient's Inbox to the original sender.
 * Persist it as a Sent file so the existing Sent register and Pull Back workflow
 * continue to work without changes. The diaryAction distinguishes it from Send.
 */
export function sendBackFileFromView(fileId, remarks) {
  const note = remarks.trim();
  if (!note)
    throw new Error(ERRORS.FILE_VIEW.SENDBACK_REMARKS_REQUIRED);
  if (readParkedFile(fileId))
    throw new Error(ERRORS.FILE_VIEW.UNPARK_BEFORE_SENDBACK);
  const snapshot = readWorkflowSnapshot();
  const inboxFile = snapshot.inbox.files.find(file => file.id === fileId || file.fileNo === fileId);
  if (!inboxFile)
    throw new Error(ERRORS.FILE_VIEW.INBOX_ONLY_SENDBACK);
  const recipient = inboxFile.sentBy.trim();
  if (!recipient)
    throw new Error(ERRORS.FILE_VIEW.ORIGINAL_SENDER_UNAVAILABLE);
  const existing = snapshot.files.find(file => file.id === inboxFile.id);
  if (existing && existing.status !== "Created") {
    throw new Error(ERRORS.FILE_VIEW.CANNOT_SENDBACK_STATUS(existing.status));
  }
  const now = new Date().toISOString();
  const movement = {
    id: `${inboxFile.id}-sendback-${now}`,
    fileId: inboxFile.id,
    fileNo: inboxFile.fileNo,
    // Existing Sent and Pull Back pages locate outgoing records using action === "send".
    action: "send",
    date: now,
    recipient,
    remarks: note,
    diaryAction: "Send Back",
    priority: inboxFile.priority
  };
  const document = {
    ...(existing ?? toSendDocument(inboxFile)),
    status: "Sent",
    origin: "inbox",
    sentBy: inboxFile.sentBy,
    readOn: inboxFile.readOn,
    dueOn: inboxFile.dueOn,
    priority: inboxFile.priority
  };
  commitWorkflow({
    files: [...snapshot.files.filter(file => file.id !== inboxFile.id), document],
    movements: [...snapshot.movements, movement],
    inbox: {
      files: snapshot.inbox.files.filter(file => file.id !== inboxFile.id),
      movements: [{ id: movement.id, fileNo: movement.fileNo, action: "sendback", on: now, to: recipient, remarks: note }, ...snapshot.inbox.movements]
    }
  });
  return { fileNo: inboxFile.fileNo, recipient };
}
/**
 * Close a file available at this desk (Created or Inbox). Inbox-origin files are
 * moved into the common Closed register; existing metadata is preserved.
 */
export function closeFileFromView(fileId, remarks) {
  const note = remarks.trim();
  if (!note)
    throw new Error(ERRORS.FILE_VIEW.CLOSING_REMARKS_REQUIRED);
  if (readParkedFile(fileId))
    throw new Error(ERRORS.FILE_VIEW.UNPARK_BEFORE_CLOSE);
  const snapshot = readWorkflowSnapshot();
  const inboxFile = snapshot.inbox.files.find(file => file.id === fileId || file.fileNo === fileId);
  const createdFile = snapshot.files.find(file => file.id === fileId || file.fileNo === fileId);
  if (!inboxFile && !createdFile)
    throw new Error(ERRORS.FILE_VIEW.NOT_IN_CREATED_OR_INBOX);
  if (createdFile && createdFile.status !== "Created") {
    throw new Error(ERRORS.FILE_VIEW.CANNOT_CLOSE_STATUS(createdFile.status));
  }
  const file = createdFile ?? toSendDocument(inboxFile);
  const now = new Date().toISOString();
  const movement = {
    id: `${file.id}-close-${now}`,
    fileId: file.id,
    fileNo: file.fileNo,
    action: "close",
    date: now,
    remarks: note
  };
  commitWorkflow({
    files: [...snapshot.files.filter(row => row.id !== file.id), { ...file, status: "Closed" }],
    movements: [...snapshot.movements, movement],
    inbox: {
      files: snapshot.inbox.files.filter(row => row.id !== file.id),
      movements: inboxFile
        ? [{ id: movement.id, fileNo: movement.fileNo, action: "close", on: now, remarks: note }, ...snapshot.inbox.movements]
        : snapshot.inbox.movements
    }
  });
  return { fileNo: file.fileNo };
}
