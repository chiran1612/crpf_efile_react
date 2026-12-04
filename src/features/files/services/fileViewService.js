import { ERRORS } from "../../../constants/messages";
import { readCreatedFiles, readOrders, writeOrders } from "../store/dataFormStorage";
import { formatSavedOrderPreview } from "../store/orderPreview";
import {
  findFileForView,
  migrateLegacyFileViewKeys,
  readParkedFile,
  readLinkedFileRecords,
  sendBackFileFromView,
  readFileViewEvents,
  unlinkFileFromFile,
} from "../store/fileWorkflow";
import { readFileMovements } from "../store/createdFilesStorage";
import {
  fileViewNotesKey,
  getPendingGreenNote,
  readFileViewNotes,
} from "../store/fileViewMockStore";
import {
  getTocRowPdfApi,
  viewFileApi,
  viewFileTocApi,
  reopenFileApi,
  getDataFormId
} from "../api/file_view";
import { closeFileApi } from "../api/file_closed";

export const actionLabels = {
  movement: "Movement",
  details: "Details",
  send: "Send",
  sendBack: "Send Back",
  linkFile: "Link File",
  putInReceipt: "Put in Receipt",
  park: "Park",
  close: "Close",
};

export const getDataFormID = async ({fileId}) => {
  const json = await getDataFormId({fileId});
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Failed to get DataFormId");
  }
  return json.data;
};

export const buildPdfList = (demoTocReceipts = []) => [
  { id: "sample-receipt", label: "Sample Receipt PDF", url: "/documents/sample-receipt.pdf" },
  ...demoTocReceipts.map((row) => ({
    id: row.id,
    label: `Receipt ${row.receiptNo}`,
    url: row.pdfUrl,
  })),
];

export const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const hasContent = (html) =>
  !!html.replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/gi, " ").trim() ||
  /<(img|table|video)\b/i.test(html);

export const draftContentKey = (id) => `selo-draft-content:${id}`;

export const readDraftContent = (id) => {
  try {
    const raw = JSON.parse(localStorage.getItem(draftContentKey(id)) || "null");
    return {
      headerText: raw?.headerText ?? "",
      draftText: raw?.draftText ?? "",
      footerText: raw?.footerText ?? "",
    };
  } catch {
    return { headerText: "", draftText: "", footerText: "" };
  }
};

export const saveDraftContentToStorage = (fileId, { headerText, draftText, footerText }) => {
  localStorage.setItem(
    draftContentKey(fileId),
    JSON.stringify({ headerText, draftText, footerText })
  );
};

export const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

export const noteDate = (note) => {
  if (note.updatedDate) return note.updatedDate;
  const d = new Date(note.updatedAt);
  return Number.isNaN(d.getTime())
    ? ""
    : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
};

export const safeHtml = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc
    .querySelectorAll("script,iframe,object,embed,form,style,link,meta")
    .forEach((node) => node.remove());
  doc.querySelectorAll("*").forEach((node) => {
    [...node.attributes].forEach((attr) => {
      const key = attr.name.toLowerCase();
      if (
        key.startsWith("on") ||
        (key === "href" && /^(javascript|data):/i.test(attr.value)) ||
        (key === "src" && /^(javascript|data):/i.test(attr.value))
      ) {
        node.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
};

export const toFileDetails = (data) => {
  const file = data?.file ?? {};
  const meta = data?.fileMetaDataView ?? {};
  return {
    fileNo: file.fileNumber || file.fileId,
    fileType: file.fileType === "D" ? "D" : "E",
    language: meta.language,
    mainCategory: meta.category,
    subCategory: meta.subCategory,
    subject: meta.subject,
    remarks: meta.remarks,
    previousReferences: meta.previousReferences,
    laterReferences: meta.laterReferences,
  };
};

// 18112026 START
export const extractApiFileInfo = (data) => {
  const fileData = data?.file;
  const meta = data?.fileMetaDataView;
  if (!fileData && !meta) return null;
  return {
    fileNo: meta?.file_code || fileData?.fileId || fileData?.fileNumber || "",
    subject: meta?.subject || "",
  };
};

export const mapTocList = (list = []) =>
  list.map((row, idx) => ({
    id: String(row.id ?? row.childId ?? `toc-${idx}`),
    childId: row.childId || "",
    childDocumentType: row.childDocumentType || "R",
    pdfDoc: row.pdfDoc || "",
    childPdfDoc: row.childPdfDoc || "",
    receiptNo: row.childId || row.childDocumentNumber || "—",
    subject: row.childPdfSubject || "—",
    marked: row.markedAs || row.childDocumentNumber || "—",
    attachedBy: row.createdByName || "—",
    attachedOn: row.enclosedOn || row.createdOn || "—",
    issuedOn: row.issuedOn || "—",
    pages:
      row.startPage != null && row.endPage != null
        ? Math.max(1, Number(row.endPage) - Number(row.startPage) + 1)
        : 1,
    remarks: row.remarks || "—",
  }));

export const sortRecentReceipts = (rows = []) =>
  [...rows].sort((a, b) => {
    const toTime = (value) => {
      const str = String(value || "").trim();
      const match = str.match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s*(am|pm)$/i);
      if (match) {
        const [, day, month, year, hour, minute, period] = match;
        return new Date(
          Number(year),
          Number(month) - 1,
          Number(day),
          (Number(hour) % 12) + (period.toLowerCase() === "pm" ? 12 : 0),
          Number(minute)
        ).getTime();
      }
      const parsed = Date.parse(str);
      return Number.isNaN(parsed) ? 0 : parsed;
    };
    return toTime(b.attachedOn) - toTime(a.attachedOn);
  });

export const base64PdfToBlobUrl = (base64) => {
  if (!base64 || typeof base64 !== "string") return "";
  try {
    const clean = base64.replace(/^data:application\/pdf;base64,/, "").replace(/\s/g, "");
    const binary = window.atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "application/pdf" });
    return URL.createObjectURL(blob);
  } catch {
    return "";
  }
};
// 18112026 END

export const extractApiError = (error, fallback = ERRORS.COMMON.GENERIC) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors ||
  error?.message ||
  fallback;

export const dispatchFileListingRefresh = () => {
  window.dispatchEvent(new Event("selo-created-files-updated"));
  window.dispatchEvent(new Event("selo-inbox-files-updated"));
};

export const formatDraftHtmlForNote = (orderNo, liveOrderPreview, draftText) => {
  const escaped = [liveOrderPreview, draftText]
    .filter(Boolean)
    .join("\n\n")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br />");
  return `<p><strong>${orderNo}</strong></p><p>${escaped}</p>`;
};

// ---------------- API & Store Service Calls ----------------

export const fetchFileViewService = async (routeId) => {
  const json = await viewFileApi(routeId);
  if (json.status !== 200) {
    throw new Error(json.errors || ERRORS.FILE_VIEW.VIEW_FILE_FAILED);
  }
  return json.data;
};

// 18112026 START
export const fetchFileTocService = async (fileId) => {
  const json = await viewFileTocApi(fileId);
  if (json?.status !== 200 || !Array.isArray(json?.data?.tocList)) {
    throw new Error(json?.errors || ERRORS.FILE_VIEW.TOC_LOAD_FAILED);
  }
  return mapTocList(json.data.tocList);
};

export const fetchTocRowPdfBlobUrlService = async (row) => {
  const res = await getTocRowPdfApi({
    childId: row.childId,
    childDocumentType: row.childDocumentType || "R",
    pdfDoc: row.pdfDoc || "",
    childPdfDoc: row.childPdfDoc || "",
  });
  return base64PdfToBlobUrl(res?.data?.pdfBase64);
};
// 18112026 END

export const reopenFileService = async (encryptedId, remarks) => {
  const response = await reopenFileApi(encryptedId, remarks);
  dispatchFileListingRefresh();
  return response;
};


export const closeFileService = async (encryptedDocumentId, remarks) => {
  const payload = [
    {
      documentId: encryptedDocumentId,
      remarks: String(remarks ?? "").trim()
    }
  ];
  const response = await closeFileApi(payload);
  dispatchFileListingRefresh();
  return response;
};


export const sendBackFileService = (fileId, remarks) =>
  sendBackFileFromView(fileId, remarks);

export const persistFileViewNotesService = (fileId, notes, references) => {
  localStorage.setItem(fileViewNotesKey(fileId), JSON.stringify({ notes, references }));
};

export const loadFileViewStateService = (fileId, legacyFileNo) => {
  migrateLegacyFileViewKeys(fileId, legacyFileNo);
  const saved = readFileViewNotes(fileId);
  const orders = readOrders(fileId);
  const draftContent = readDraftContent(fileId);
  return { saved, orders, draftContent };
};

export const resolveFileForViewService = (routeId) => findFileForView(routeId);

export const getCreatedFileService = (fileId, resolved) =>
  readCreatedFiles().find((file) => file.id === fileId) ??
  (resolved.inbox ? { ...resolved.file, status: "Created" } : null);

export const getFileMovementsService = (fileId) =>
  readFileMovements()
    .filter((item) => item.fileId === fileId)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

export const getLinkedFilesService = (fileId) => readLinkedFileRecords(fileId);

export const getParkedFileService = (fileId) => readParkedFile(fileId);

export const getFileViewEventsService = (fileId) => readFileViewEvents(fileId);

export const getPendingGreenNoteService = (fileId) => getPendingGreenNote(fileId);

export const formatOrderPreviewService = (row, subCategory) =>
  formatSavedOrderPreview(row, subCategory);

export const saveOrderService = (fileId, savedOrders, row) => {
  const next = savedOrders.some((item) => item.id === row.id)
    ? savedOrders.map((item) => (item.id === row.id ? row : item))
    : [...savedOrders, row];
  const ok = writeOrders(fileId, next);
  return { ok, next };
};

export const deleteOrderService = (fileId, savedOrders, rowId) => {
  const next = savedOrders.filter((item) => item.id !== rowId);
  const ok = writeOrders(fileId, next);
  return { ok, next };
};

export const unlinkFileService = (fileId, rowId) => {
  const record = readLinkedFileRecords(fileId).find((item) => item.id === rowId);
  if (!record) return null;
  unlinkFileFromFile(fileId, record.targetId);
  return record;
};