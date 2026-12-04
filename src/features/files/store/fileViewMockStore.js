/** File View notes persisted in browser storage.
 * A saved Green Note is pending until a successful file Send transaction.
 * Historical notes without a `sent` flag are migrated conservatively:
 * older notes become read-only legacy records, and the latest stays pending.
 */
import { ERRORS } from "../../../constants/messages";
export const FILE_VIEW_NOTES_PREFIX = "selo-file-notes-v2:";
export const fileViewNotesKey = (fileId) => `${FILE_VIEW_NOTES_PREFIX}${fileId}`;
function normalizeLegacyNotes(notes) {
  const unspecific = notes
    .map((note, index) => ({ note, index }))
    .filter(({ note }) => note.type === "green" && note.sent === undefined);
  if (!unspecific.length)
    return notes;
  // Existing application versions placed every saved Green Note in the main list.
  // Keep those older entries visible, but resume only the most recent as pending.
  const newest = unspecific[unspecific.length - 1].index;
  return notes.map((note, index) => {
    if (note.type !== "green" || note.sent !== undefined)
      return note;
    return index === newest ? { ...note, sent: false } : { ...note, sent: true, legacyFinalized: true };
  });
}
export function readFileViewNotes(fileId) {
  if (!fileId)
    return { notes: [], references: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(fileViewNotesKey(fileId)) || "null");
    if (!raw || typeof raw !== "object")
      return { notes: [], references: [] };
    const saved = raw;
    return {
      notes: normalizeLegacyNotes(Array.isArray(saved.notes) ? saved.notes : []),
      references: Array.isArray(saved.references) ? saved.references : [],
    };
  }
  catch {
    return { notes: [], references: [] };
  }
}
export function getPendingGreenNote(fileId) {
  return readFileViewNotes(fileId).notes.find(note => note.type === "green" && note.sent !== true) ?? null;
}
export function getLatestGreenNote(fileId) {
  const notes = readFileViewNotes(fileId).notes.filter(note => note.type === "green");
  return notes[notes.length - 1] ?? null;
}
/** Prepare note changes; caller must commit them with the file movement transaction. */
export function prepareGreenNoteFinalizations(fileIds, sentAt) {
  const changes = [];
  for (const fileId of new Set(fileIds)) {
    const state = readFileViewNotes(fileId);
    const pending = state.notes.filter(note => note.type === "green" && note.sent !== true);
    if (pending.length > 1)
      throw new Error(ERRORS.FILE_VIEW.MULTIPLE_PENDING_GREEN_NOTES(fileId));
    if (!pending.length)
      continue;
    const updated = {
      ...state,
      notes: state.notes.map(note => note.id === pending[0].id ? { ...note, sent: true, sentAt } : note),
    };
    changes.push([fileViewNotesKey(fileId), JSON.stringify(updated)]);
  }
  return changes;
}
