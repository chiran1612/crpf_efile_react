export const INBOX_KEY = "selo-files-inbox-mock-v1";
export function readInboxState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(INBOX_KEY) || "null");
    if (parsed && typeof parsed === "object") {
      const candidate = parsed;
      if (Array.isArray(candidate.files))
        return {
          files: candidate.files.filter((file) => !!file && typeof file.id === "string" && typeof file.fileNo === "string"),
          movements: Array.isArray(candidate.movements) ? candidate.movements : []
        };
    }
  }
  catch { /* Invalid mock data: return empty list. */ }
  return { files: [], movements: [] };
}
export function readInboxFiles() { return readInboxState().files; }
export function toSendDocument(file) {
  return {
    id: file.id, fileType: "data-form", fileNo: file.fileNo,
    mainCategory: "", subCategory: file.subject, language: "", remarks: file.remarks || "",
    previousReferences: "", laterReferences: "", subject: file.subject,
    createdAt: file.sentOn || "", status: "Created", compNo: file.compNo,
    origin: "inbox", sentBy: file.sentBy, readOn: file.readOn,
    dueOn: file.dueOn, priority: file.priority
  };
}
/** Remove from Inbox after successful local Send and preserve its mock movement log. */
export function removeSentFromInbox(fileIds, movements) {
  const saved = readInboxState();
  const ids = new Set(fileIds);
  const log = movements.map(item => ({
    id: item.id, fileNo: item.fileNo, action: "send", on: item.date,
    to: item.recipient, remarks: item.remarks
  }));
  localStorage.setItem(INBOX_KEY, JSON.stringify({
    files: saved.files.filter(file => !ids.has(file.id)),
    movements: [...log, ...saved.movements]
  }));
  window.dispatchEvent(new Event("selo-inbox-files-updated"));
}
