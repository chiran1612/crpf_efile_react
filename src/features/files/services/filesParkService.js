import { ERRORS } from "../../../constants/messages";
import { getParkedFiles, unparkFile } from "../../../api/filesParkApi";

export const EMPTY_FILTERS = {
  fileType: "",
  parkedFrom: "",
  parkedTo: "",
  dueFrom: "",
  dueTo: "",
};

/* DATE HELPERS */
// Backend sends dd/mm/yyyy strings for parkedOn, so asDate handles that format first.
const asDate = (value) => {
  if (!value) return null;
  const m = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
};

const dateLabel = (value) => value || "—";

const dueLabel = (value) => {
  if (!value) return "—";
  const date = asDate(`${value.slice(0, 10)}T12:00:00`);
  return date
    ? new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(date)
    : value;
};

const dateKey = (value) => {
  const date = asDate(value);
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const dueKey = (value) => value?.slice(0, 10) ?? "";

/* FILE TYPE */
const FILE_TYPE_MAP = { E: "ordinary", D: "data-form" };
const toFileType = (code) => FILE_TYPE_MAP[code] ?? "unknown";

/* LOAD PARKED FILES */
export const fetchParkedFiles = async () => {
  const response = await getParkedFiles({
    draw: 1,
    start: 0,
    length: 100,
    order: "file.created_on",
    orderDir: "DESC",
    search: "",
  });

  // ApiResponse -> TableData
  const tableData = response?.data;
  const records = Array.isArray(tableData?.data) ? tableData.data : [];

  return records.map((item) => ({
    ...item,
    type: toFileType(item.fileType),
    subject: "—",
    compNo: String(item.computerNumber ?? "—"),
    parkedBy: item.parkedByName ?? "—",
    parked: {
      fileId: item.documentId,
      fileNo: item.fileNumber ?? item.documentId ?? "—",
      parkedAt: item.parkedOn ?? "",
      parkedOnLabel: dateLabel(item.parkedOn),
      dueDate: "",
      dueLabel: dueLabel(""),
      remarks: item.parkedRemark ?? "",
    },
  }));
};

/* SEARCH + FILTERS */
export const filterParkedRows = (rows, search, filters) => {
  const q = search.trim().toLowerCase();
  return rows.filter((row) => {
    if (
      q &&
      ![
        row.parked.fileNo,
        row.compNo,
        row.subject,
        row.parked.remarks,
        row.parkedBy,
      ].some((value) => String(value).toLowerCase().includes(q))
    ) {
      return false;
    }
    if (filters.fileType && row.type !== filters.fileType) return false;

    const parkedDate = dateKey(row.parked.parkedAt);
    const dueDate = dueKey(row.parked.dueDate);
    if (filters.parkedFrom && parkedDate < filters.parkedFrom) return false;
    if (filters.parkedTo && parkedDate > filters.parkedTo) return false;
    if (filters.dueFrom && dueDate < filters.dueFrom) return false;
    if (filters.dueTo && dueDate > filters.dueTo) return false;
    return true;
  });
};

export const hasActiveFilters = (filters) => Object.values(filters).some(Boolean);

export const normalizeFilters = (values) => ({
  fileType: String(values.fileType ?? ""),
  parkedFrom: String(values.parkedFrom ?? ""),
  parkedTo: String(values.parkedTo ?? ""),
  dueFrom: String(values.dueFrom ?? ""),
  dueTo: String(values.dueTo ?? ""),
});

/* FILTER FORM CONFIG (fields + validation rules) */
const endBeforeStart = (startField) => (value, values) =>
  values[startField] && value && String(value) < String(values[startField])
    ? ERRORS.COMMON.END_BEFORE_START
    : undefined;

export const FILTER_FIELDS = [
  {
    name: "fileType",
    label: "File Type",
    type: "select",
    options: [
      { value: "", label: "All types" },
      { value: "data-form", label: "Data Form File" },
      { value: "ordinary", label: "Ordinary File" },
      { value: "unknown", label: "Unknown" },
    ],
  },
  { name: "parkedFrom", label: "Parked From", type: "date" },
  {
    name: "parkedTo",
    label: "Parked To",
    type: "date",
    validate: endBeforeStart("parkedFrom"),
  },
  { name: "dueFrom", label: "Due From", type: "date" },
  {
    name: "dueTo",
    label: "Due To",
    type: "date",
    validate: endBeforeStart("dueFrom"),
  },
];

/* UNPARK (one after another; stops at the first failure) */
export const unparkSelectedFiles = async (rows, remarks) => {
  let completed = 0;
  for (const row of rows) {
    await unparkFile(row.encryptedDocumentId, remarks.trim());
    completed += 1;
  }
  return completed;
};
