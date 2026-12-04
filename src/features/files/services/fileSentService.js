
import { getSentFilesListApi } from "../api/file_sent";

import {
  readCreatedFiles,
  readFileMovements,
} from "../store/createdFilesStorage";

import {
  commitWorkflow,
  readWorkflowSnapshot,
  toInboxFile,
} from "../store/fileWorkflow";

/* PRIORITY LABELS */
const PRIORITY_LABELS = {
  0: "Normal",
  1: "Immediate",
  2: "Most Immediate",
  3: "Out Today",
};

/* PARSE API DATE */
export const parseApiDate = (value) => {
  if (!value) return null;

  const match = String(value).match(
    /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i
  );

  if (!match) {
    const fallback = new Date(value);
    return Number.isFinite(fallback.getTime()) ? fallback : null;
  }

  const [, dd, mm, yyyy, hh, min, ss = "0", period] = match;

  let hour = Number(hh) % 12;

  if (period?.toUpperCase() === "PM") {
    hour += 12;
  }

  return new Date(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    hour,
    Number(min),
    Number(ss)
  );
};

/* MAP API ROW TO SENT FILE ROW */
export const toSentRow = (row) => {
  const [name = "", ...orgParts] = String(
    row.currentlyWith ?? ""
  ).split(", ");

  const sentOn = parseApiDate(row.sentOn);
  const dueOn = parseApiDate(row.dueOn);

  return {
  file: {
    id: row.encryptedDocumentId || row.documentId,
    documentId: row.encryptedDocumentId || row.documentId,
    fileNo: row.documentId,
    compNo:
      row.computerNumber != null
        ? String(row.computerNumber)
        : "",
    subject: row.subject || "",
    subCategory: row.subjectSubCategory || "",
    fileType: row.fileType === "D" ? "data-form" : "ordinary",
  },

  movement: {
    id: row.movementId,
    action: "send",
    date: sentOn ? sentOn.toISOString() : "",
    dueDate: dueOn ? dueOn.toISOString() : "",
    recipient: name,
    organisation: orgParts.join(", "),
    diaryAction: row.action || "",
    priority:
      PRIORITY_LABELS[String(row.priority)] ?? "Normal",
  },
};
};

/* KEEP LATEST MOVEMENT PER DOCUMENT */
export const latestPerDocument = (rows = []) => {
  const byFile = new Map();

  rows.forEach((row) => {
    const key = row.file.fileNo;
    const previous = byFile.get(key);

    if (
      !previous ||
      String(row.movement.date) > String(previous.movement.date)
    ) {
      byFile.set(key, row);
    }
  });

  return [...byFile.values()];
};

/* FETCH SENT FILES */
export const fetchSentFiles = async () => {
  const response = await getSentFilesListApi();

  // commonApi returns the response body.
  const records = response?.data?.data ?? [];

  if (!Array.isArray(records)) {
    console.warn("Unexpected Sent Files response:", response);
    return [];
  }

  return latestPerDocument(records.map(toSentRow));
};

/* CHECK PULL-BACK ELIGIBILITY */
const oneMonthAfter = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const lastDay = new Date(year, month + 2, 0).getDate();

  return new Date(
    year,
    month + 1,
    Math.min(date.getDate(), lastDay),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds()
  );
};

export const eligibleForPullback = (movement, now = new Date()) => {
  if (!movement || movement.action !== "send") return false;

  const sent = new Date(movement.date);

  return (
    Number.isFinite(sent.getTime()) &&
    sent <= now &&
    now <= oneMonthAfter(sent)
  );
};

/* GET LATEST SENT MOVEMENT */
const latestSentMovement = (fileId, movements) => {
  return (
    movements
      .filter(
        (item) => item.fileId === fileId && item.action === "send"
      )
      .sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      )[0] ?? null
  );
};

/* PULL BACK SENT FILES */
export const pullbackSentFiles = (selected, remarksValue) => {
  const freshFiles = readCreatedFiles();
  const freshMovements = readFileMovements();

  const ids = new Set(selected.map((row) => row.file.id));

  const freshSelected = freshFiles.filter(
    (file) => ids.has(file.id) && file.status === "Sent"
  );

  if (freshSelected.length !== ids.size) {
    return { success: false, reason: "status-changed" };
  }

  if (
    freshSelected.some((file) =>
      !eligibleForPullback(
        latestSentMovement(file.id, freshMovements)
      )
    )
  ) {
    return { success: false, reason: "old-movement" };
  }

  const now = new Date().toISOString();
  const remarks = String(remarksValue ?? "").trim();

  const records = freshSelected.map((file) => ({
    id: `${file.id}-pullback-${now}`,
    fileId: file.id,
    fileNo: file.fileNo,
    action: "pullback",
    date: now,
    remarks,
    recipient: latestSentMovement(file.id, freshMovements)?.recipient,
  }));

  const snapshot = readWorkflowSnapshot();

  const returnedToInbox = freshSelected.filter(
    (file) => file.origin === "inbox"
  );

  const inboxIds = new Set(returnedToInbox.map((file) => file.id));

  commitWorkflow({
    files: snapshot.files.flatMap((file) => {
      if (!ids.has(file.id) || file.status !== "Sent") {
        return [file];
      }

      return inboxIds.has(file.id)
        ? []
        : [{ ...file, status: "Created" }];
    }),

    movements: [...snapshot.movements, ...records],

    inbox: {
      files: [
        ...snapshot.inbox.files.filter(
          (file) => !inboxIds.has(file.id)
        ),
        ...returnedToInbox.map(toInboxFile),
      ],

      movements: [
        ...snapshot.inbox.movements,
        ...records
          .filter((row) => inboxIds.has(row.fileId))
          .map((row) => ({
            id: row.id,
            fileNo: row.fileNo,
            action: "pullback",
            on: row.date,
            remarks: row.remarks,
          })),
      ],
    },
  });

  return {
    success: true,
    total: freshSelected.length,
    returnedToInbox: returnedToInbox.length,
  };
};
