export const INBOX_SORT_COLUMN_MAP = {
  compNo: "rec.computer_number",
  documentNo: "rec.receipt_number",
  receiptNo: "rec.receipt_id",
  subject: "meta.subject",
  priority: "mov.priority_id",
  sentBy: "mov.sender_name",
  sentOn: "mov.sent_on",
  readOn: "mov.read_on",
  dueOn: "mov.due_date",
  remarks: "mov.remarks",
};

export const present = (value) =>
  value !== null &&
  value !== undefined &&
  String(value).trim() !== "" &&
  String(value).trim() !== "—" &&
  String(value).trim() !== "-" &&
  String(value).trim().toLowerCase() !== "n/a";

export const isRead = (receipt) =>
  present(receipt.readOn) || String(receipt.read || "").trim().toUpperCase() === "Y";

export const parseDueTimestamp = (value) => {
  const trimmed = String(value ?? "").trim();
  if (!present(trimmed)) {
    return null;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
  }
  const dmyMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmyMatch) {
    const parsed = new Date(
      Number(dmyMatch[3]),
      Number(dmyMatch[2]) - 1,
      Number(dmyMatch[1]),
      23,
      59,
      59
    );
    return Number.isNaN(parsed.getTime()) ? null : parsed.getTime();
  }
  return null;
};

const URGENT_PRIORITIES = ["urgent", "high", "immediate", "most immediate", "out today"];

export const needsAttention = (receipt) => {
  const priority = String(receipt.priority ?? "").trim().toLowerCase();
  if (URGENT_PRIORITIES.includes(priority)) {
    return true;
  }
  const dueTimestamp = parseDueTimestamp(receipt.dueOn);
  return dueTimestamp !== null && dueTimestamp < Date.now();
};