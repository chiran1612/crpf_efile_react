// 1011 START
import axios from "axios";
import { ERRORS } from "../../../constants/messages";
import {
  API_BASE_URL,
  getUserContext,
  getUserContextHeaders,
  REFERENCE_USER_CONTEXT,
} from "../../../api/httpClient";

/* =====================================================
   ERROR HELPER
===================================================== */
export const extractApiErrorMessage = (
  error,
  fallbackMessage = ERRORS.COMMON.COMMUNICATION_ERROR
) => {
  const data = error?.response?.data;
  if (data) {
    if (typeof data === "string" && data.trim()) {
      return data.trim();
    }
    if (data.error && typeof data.error === "object" && data.error.message) {
      return data.message ? `${data.message}: ${data.error.message}` : data.error.message;
    }
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.data === "string" && data.data.trim()) {
  return data.data.trim();
}
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error.trim();
    }
  }
  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message.trim();
  }
  return fallbackMessage;
};

/* =====================================================
   DATE & PDF HELPERS
===================================================== */
export const formatDateForReceiptApi = (value) => {
  if (!value) {
    return "";
  }
  const trimmed = String(value).trim();
  // Convert HTML date input YYYY-MM-DD -> DD/MM/YYYY expected by DateParserService
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split("-");
    return `${day}/${month}/${year}`;
  }
  return trimmed;
};

export const base64PdfToBlobUrl = (base64Data) => {
  if (!base64Data || typeof base64Data !== "string") {
    return "";
  }
  try {
    const cleanBase64 = base64Data
      .replace(/^data:application\/pdf;base64,/i, "")
      .replace(/\s+/g, "");
    if (!cleanBase64) {
      return "";
    }
    const byteCharacters = atob(cleanBase64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i += 1) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });
    return URL.createObjectURL(blob);
  } catch {
    return "";
  }
};

const normalizeCode = (value) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }
  const num = Number(value);
  if (!Number.isNaN(num) && Number.isFinite(num)) {
    return String(Math.trunc(num));
  }
  return String(value).trim();
};


// 1711 START
/* =====================================================
   MASTER DATA APIs FOR RECEIPT FORM DROPDOWNS (DATAFORM)
===================================================== */
export const fetchReceiptSubjectCategoriesByFileTypeApi = async (categoryType = "D") => {
  const headers = {
    ...getUserContextHeaders(),
    "Content-Type": "application/json",
  };
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/MasterData/SubjectCategoriesByfileType`,
    headers,
    data: { categoryType },
    timeout: 30000,
  });
  return (response.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.categoryCode),
    label: item.categoryName || item.categoryDesc || normalizeCode(item.categoryCode),
  }));
};

export const fetchReceiptSubjectSubCategoriesApi = async (categoryCode = null) => {
  const headers = {
    ...getUserContextHeaders(),
    "Content-Type": "application/json",
  };
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/MasterData/SubjectSubCategories`,
    headers,
    data: categoryCode ? { categoryCode: normalizeCode(categoryCode) } : {},
    timeout: 30000,
  });
  return (response.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.subCategoryCode),
    label: item.subCategoryName || item.subCategoryDesc || normalizeCode(item.subCategoryCode),
    categoryCode: normalizeCode(item.categoryCode),
    dataFormId: item.dataFormId || "",
  }));
};
// 1711 END

export const fetchReceiptMasterDataApi = async () => {
  const headers = {
    ...getUserContextHeaders(),
    "Content-Type": "application/json",
  };
  // 1711 START
  const masterDataConfigs = [
    { endpoint: "/api/MasterData/DeliveryModes", data: {} },
    { endpoint: "/api/MasterData/Languages", data: {} },
    { endpoint: "/api/MasterData/Ministries", data: {} },
    { endpoint: "/api/MasterData/Departments", data: {} },
    { endpoint: "/api/MasterData/Units", data: {} },
    // Fetch Main Categories from Dataform (categoryType: "D")
    { endpoint: "/api/MasterData/SubjectCategoriesByfileType", data: { categoryType: "D" } },
    { endpoint: "/api/MasterData/SubjectSubCategories", data: {} },
  ];

  const [
    deliveryRes,
    languageRes,
    ministryRes,
    departmentRes,
    unitRes,
    categoryRes,
    subCategoryRes,
  ] = await Promise.all(
    masterDataConfigs.map(({ endpoint, data }) =>
      axios({
        method: "POST",
        url: `${API_BASE_URL}${endpoint}`,
        headers,
        data,
        timeout: 30000,
      })
    )
  );
  // 1711 END

  const deliveryModes = (deliveryRes.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.deliveryCode),
    label: item.deliveryName || item.deliveryDesc || normalizeCode(item.deliveryCode),
  }));

  const rawLanguages = languageRes.data?.data ?? [];
  const languages = rawLanguages.map((item) => ({
    value: normalizeCode(item.langCode),
    label: item.langName || item.langDesc || normalizeCode(item.langCode),
    isDefault: String(item.isDefault) === "1",
  }));

  const ministries = (ministryRes.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.minCode),
    label: item.minName || item.minDesc || normalizeCode(item.minCode),
  }));

  const departments = (departmentRes.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.deptCode),
    label: item.deptName || item.deptDesc || normalizeCode(item.deptCode),
    minCode: normalizeCode(item.minCode),
  }));

  const organisations = (unitRes.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.unitCode),
    label: item.longDesc || item.shortDesc || String(item.unitCode ?? "").trim(),
    shortDesc: item.shortDesc || "",
  }));

  const mainCategories = (categoryRes.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.categoryCode),
    label: item.categoryName || item.categoryDesc || normalizeCode(item.categoryCode),
  }));

  const subCategories = (subCategoryRes.data?.data ?? []).map((item) => ({
    value: normalizeCode(item.subCategoryCode),
    label: item.subCategoryName || item.subCategoryDesc || normalizeCode(item.subCategoryCode),
    categoryCode: normalizeCode(item.categoryCode),
  }));

  return {
    deliveryModes,
    languages,
    ministries,
    departments,
    organisations,
    mainCategories,
    subCategories,
  };
};

/* =====================================================
   1. UPLOAD RECEIPT PDF -> /api/storage/uploadFile
===================================================== */
export const uploadReceiptPdfApi = async (file, pages = 2) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("pages", String(pages));

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/storage/uploadFile`,
    headers: getUserContextHeaders(),
    data: formData,
    timeout: 30000,
  });
  const uploadedId = response.data?.ORIGINAL_DOC?.id || "";

  return {
    raw: response.data,
    docId: uploadedId,
  };
};

/* =====================================================
   2. GENERATE RECEIPT -> /api/receipt/GenerateReceipt
===================================================== */
export const generateReceiptApi = async (payload) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/GenerateReceipt`,
    headers: {
      ...getUserContextHeaders(),
      "Content-Type": "application/json",
    },
    data: payload,
    timeout: 30000,
  });
  return response.data;
};

/* =====================================================
   3. SENT RECEIPTS LIST -> /api/receipt/Sent
===================================================== */
export const getSentReceiptsApi = async (params = {}) => {
  const user = getUserContext();
  const requestBody = {
    postId: String(params.postId ?? (user.posts || REFERENCE_USER_CONTEXT.posts)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 10),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    order: String(params.order ?? "mov.sent_on"),
    orderDir: String(params.orderDir ?? "DESC"),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/Sent`,
    headers: {
      ...getUserContextHeaders(),
      "Content-Type": "application/json",
    },
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

const PRIORITY_CODE_MAP = {
  0: "NORMAL",
  1: "IMMEDIATE",
  2: "MOST IMMEDIATE",
  3: "OUT TODAY",
};

export const normalizePriorityLabel = (priority) => {
  if (priority === null || priority === undefined || priority === "") {
    return "NORMAL";
  }
  const key = String(priority).trim();
  if (Object.prototype.hasOwnProperty.call(PRIORITY_CODE_MAP, key)) {
    return PRIORITY_CODE_MAP[key];
  }
  return key.toUpperCase();
};

export const normalizeSentReceiptsData = (apiResponse) => {
  const tableData = apiResponse?.data ?? apiResponse ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => ({
    id: row.encryptedDocumentId || row.documentId || `sent-${index}`,
    documentId: row.documentId || "",
    encryptedDocumentId: row.encryptedDocumentId || "",
    movementId: row.movementId || "",
    compNo: row.computerNumber != null ? String(row.computerNumber) : "",
    documentNo: row.documentNumber || row.documentId || "",
    receiptNo: row.documentId || row.documentNumber || "",
    subject: row.subject || "",
    priority: normalizePriorityLabel(row.priority),
    // Note: ReceiptRepositoryImpl.getSentReceiptsDataList aliases the receiver display string as "sentBy"
    sentTo: row.sentTo || row.markedToName || row.sentBy || "",
    sentOn: row.sentOn || "",
    readOn: row.readOn || "",
    dueOn: row.dueOn || "",
    remarks: row.remarks || "",
  }));

  return {
    rows,
    draw: Number(tableData?.draw ?? 1),
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};

/* =====================================================
   4. VIEW RECEIPT -> /api/receipt/ViewReceipt
===================================================== */
export const viewReceiptApi = async (documentId) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/ViewReceipt`,
    headers: {
      ...getUserContextHeaders(),
      "Content-Type": "application/json",
    },
    data: {
      documentId,
    },
    timeout: 30000,
  });
  return response.data;
};

export const normalizeViewReceiptData = (apiResponse, routeId = "") => {
  const payload = apiResponse?.data ?? apiResponse;
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const receiptData = payload.receiptData ?? {};
  const meta = payload.receiptMetaData ?? {};

  if (!receiptData.receiptId && !meta.subject && !receiptData.receiptNumber) {
    return null;
  }

  const pdfUrl = base64PdfToBlobUrl(meta.content);

  return {
    id: routeId || receiptData.receiptId || "",
    receiptId: receiptData.receiptId || "",
    documentId: receiptData.receiptId || "",
    encryptedDocumentId: routeId || "",
    compNo: receiptData.computerNumber != null ? String(receiptData.computerNumber) : "",
    receiptNo: receiptData.receiptNumber || receiptData.receiptId || "",
    documentNo: receiptData.receiptNumber || receiptData.receiptId || "",
    receiptState: receiptData.receiptState || "",
    refNo: receiptData.refNo || "",
    categoryCode: normalizeCode(meta.category),
    subCategoryCode: normalizeCode(meta.subCategory),
    priority: "",
    subject: meta.subject || "",
    pdfUrl,
    diaryDetails: {
      letterRefNo: meta.letterRefNo || "",
      letterDate: meta.letterDateStr || meta.letterDate || "",
      diaryDate: meta.dairyDateStr || meta.dairyDate || "",
      receivedDate: meta.receivedDateStr || meta.receivedDate || "",
      deliveryMode:
        meta.deliveryModeName ||
        (meta.deliveryMode != null ? String(meta.deliveryMode) : ""),
      modeNumber: meta.deliveryModeNo || "",
      language:
        meta.languageName ||
        (meta.languageId != null ? String(meta.languageId) : ""),
      subject: meta.subject || "",
    },
    contactDetails: {
      ministry:
        meta.ministryName ||
        (meta.ministry != null ? String(meta.ministry) : ""),
      department:
        meta.departmentName ||
        (meta.department != null ? String(meta.department) : ""),
      organisation:
        meta.organisationName ||
        meta.organisationText ||
        (meta.organisation != null ? String(meta.organisation) : ""),
      name: meta.name || "",
      designation: meta.designation || "",
      address: meta.address || "",
    },
    categoryDetails: {
      mainCategory:
        meta.categoryName ||
        (meta.category != null ? String(meta.category) : ""),
      subCategory:
        meta.subCategoryName ||
        (meta.subCategory != null ? String(meta.subCategory) : ""),
      remarks: meta.remarks || "",
    },
  };
};
// 1011 END

// 1211 START
const buildJsonHeaders = () => Object.assign({}, getUserContextHeaders(), {
  "Content-Type": "application/json",
});

/* =====================================================
   5. INBOX RECEIPTS LIST -> /api/receipt/Inbox
===================================================== */
export const getInboxReceiptsApi = async (params = {}) => {
  const user = getUserContext();
  const requestBody = {
    postId: String(params.postId ?? (user.posts || REFERENCE_USER_CONTEXT.posts)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 10),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    order: String(params.order ?? "mov.sent_on"),
    orderDir: String(params.orderDir ?? "DESC"),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/Inbox`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

export const normalizeInboxReceiptsData = (apiResponse) => {
  const tableData = apiResponse?.data ?? apiResponse ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => ({
    id: row.encryptedDocumentId || row.documentId || `inbox-${index}`,
    documentId: row.documentId || "",
    encryptedDocumentId: row.encryptedDocumentId || "",
    movementId: row.movementId || "",
    compNo: row.computerNumber != null ? String(row.computerNumber) : "",
    documentNo: row.documentNumber || row.documentId || "",
    receiptNo: row.documentId || row.documentNumber || "",
    subject: row.subject || "",
    priority: normalizePriorityLabel(row.priority),
    sender: row.senderName || "",
    source: row.source || "",
    sentBy: row.sentBy || "",
    sentOn: row.sentOn || "",
    readOn: row.readOn || "",
    dueOn: row.dueOn || "",
    remarks: row.remarks || "",
    read: row.read || "",
    sentByPostId: row.sentByPostId ?? null,
    receiverPostId: row.receiverPostId ?? null,
  }));

  return {
    rows,
    draw: Number(tableData?.draw ?? 1),
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};

/* =====================================================
   6. CLOSE RECEIPT(S) -> /api/receipt/close
===================================================== */
export const closeReceiptsApi = async (payload) => {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.receipts)
      ? payload.receipts
      : [];
  const fallbackRemarks = !Array.isArray(payload)
    ? String(payload?.remarks ?? "").trim()
    : "";

  const requestBody = items
    .map((item) => ({
      documentId: String(item?.encryptedDocumentId || item?.documentId || "").trim(),
      remarks: String(item?.remarks ?? fallbackRemarks).trim(),
    }))
    .filter((item) => Boolean(item.documentId));

  if (requestBody.length === 0) {
    throw new Error(ERRORS.RECEIPT.CLOSE_NO_VALID_ID);
  }
  if (requestBody.some((item) => !item.remarks)) {
    throw new Error(ERRORS.RECEIPT.CLOSE_REMARKS_REQUIRED);
  }

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/close`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

/* =====================================================
   7. CLOSED RECEIPTS LIST -> /api/receipt/Enclosable
===================================================== */
export const getClosedReceiptsApi = async (params = {}) => {
  const user = getUserContext();
  const requestBody = {
    postId: String(params.postId ?? (user.posts || REFERENCE_USER_CONTEXT.posts)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 10),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    order: String(params.order ?? ""),
    orderDir: String(params.orderDir ?? "DESC"),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/Enclosable`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

export const normalizeClosedReceiptsData = (apiResponse) => {
  const tableData = apiResponse?.data ?? apiResponse ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => {
    let closedReason = row.closedReason || "";
    let remarks = row.remarks || "";
    if (!closedReason && remarks.includes(": ")) {
      const parts = remarks.split(": ");
      closedReason = parts[0];
      remarks = parts.slice(1).join(": ");
    }
    return {
      id: row.encryptedDocumentId || row.documentId || `closed-${index}`,
      documentId: row.documentId || "",
      encryptedDocumentId: row.encryptedDocumentId || "",
      compNo: row.computerNumber != null ? String(row.computerNumber) : "",
      documentNo: row.documentNumber || row.documentId || "",
      receiptNo: row.documentId || row.documentNumber || "",
      subject: row.subject || "",
      priority: row.priority ? normalizePriorityLabel(row.priority) : "",
      closedBy: row.closedBy || row.createdBy || row.sentBy || "",
      closedOn: row.closedOn || row.sentOn || "",
      closedReason,
      remarks,
    };
  });

  return {
    rows,
    draw: Number(tableData?.draw ?? 1),
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};
// 1211 END

// 1011 START
/* =====================================================
   8. CREATED RECEIPTS LIST -> /api/receipt/Created
===================================================== */
export const getCreatedReceiptsApi = async (params = {}) => {
  const user = getUserContext();
  const requestBody = {
    postId: String(params.postId ?? (user.posts || REFERENCE_USER_CONTEXT.posts)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 10),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    order: String(params.order ?? "rec.created_on"),
    orderDir: String(params.orderDir ?? "DESC"),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/Created`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

export const normalizeCreatedReceiptsData = (apiResponse) => {
  const tableData = apiResponse?.data ?? apiResponse ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => ({
    id: row.encryptedDocumentId || row.documentId || `created-${index}`,
    documentId: row.documentId || "",
    encryptedDocumentId: row.encryptedDocumentId || "",
    compNo: row.computerNumber != null ? String(row.computerNumber) : "",
    documentNo: row.documentNumber || row.documentId || "",
    receiptNo: row.documentId || row.documentNumber || "",
    subject: row.subject || "",
    sender: row.senderName || "",
    createdBy: row.createdBy || "",
    createdOn: row.createdOn || "",
    remarks: row.remarks || "",
    priority: row.priority ? normalizePriorityLabel(row.priority) : "",
    refNo: row.refNo || "",
    category: normalizeCode(row.category),
    subCategory: normalizeCode(row.subCategory),
  }));

  return {
    rows,
    draw: Number(tableData?.draw ?? 1),
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};

/* =====================================================
   9. SEND / MOVEMENT MASTER & USER LIST APIs
===================================================== */
export const getMovementOrganisationsApi = async () => {
  // Send no JSON body so Spring MVC @RequestBody(required = false) String unitCode receives null
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/movement/organisations`,
    headers: getUserContextHeaders(),
    timeout: 30000,
  });
  const list = Array.isArray(response.data?.data) ? response.data.data : [];
  const seen = new Set();
  return list
    .map((item) => {
      const value = String(
        item.unitCode ?? item.unit_code ?? item.unitId ?? item.unit_id ?? item.code ?? item.id ?? ""
      ).trim();
      const label = String(
        item.longDesc ??
          item.long_desc ??
          item.shortDesc ??
          item.short_desc ??
          item.name ??
          item.label ??
          value
      ).trim();
      return {
        value,
        label: label || value,
        shortDesc: String(item.shortDesc ?? item.short_desc ?? "").trim(),
      };
    })
    .filter((item) => {
      if (!item.value || seen.has(item.value)) {
        return false;
      }
      seen.add(item.value);
      return true;
    });
};

export const getMovementActionsApi = async () => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/MasterData/Actions`,
    headers: buildJsonHeaders(),
    data: {},
    timeout: 30000,
  });
  const list = Array.isArray(response.data?.data) ? response.data.data : [];
  const seen = new Set();
  return list
    .map((item) => {
      const value = normalizeCode(item.actionCode ?? item.code ?? item.id ?? item.actionId);
      const label = String(
        item.actionName || item.actionDesc || item.longDesc || item.shortDesc || item.name || value
      ).trim();
      return { value, label: label || value };
    })
    .filter((item) => {
      if (!item.value || item.value === "0" || seen.has(item.value)) {
        return false;
      }
      seen.add(item.value);
      return true;
    });
};

export const getMovementPrioritiesApi = async () => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/MasterData/Priorities`,
    headers: buildJsonHeaders(),
    data: {},
    timeout: 30000,
  });
  const list = Array.isArray(response.data?.data) ? response.data.data : [];
  const seen = new Set();
  return list
    .map((item) => {
      const value = normalizeCode(item.priorityCode ?? item.code ?? item.id ?? item.priorityId);
      const label = String(
        item.priorityName || item.priorityDesc || item.longDesc || item.shortDesc || item.name || value
      ).trim();
      return { value, label: label || value };
    })
    .filter((item) => {
      if (!item.value || item.value === "0" || seen.has(item.value)) {
        return false;
      }
      seen.add(item.value);
      return true;
    });
};

export const getMovementUsersApi = async ({
  context = "ALL_USERS",
  departmentId = "0",
  documentId = "ALL",
  filter = "",
} = {}) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/movement/users`,
    headers: buildJsonHeaders(),
    data: {
      context: String(context || "ALL_USERS"),
      departmentId: String(departmentId ?? "0").trim() || "0",
      documentId: String(documentId || "ALL"),
      filter: String(filter ?? ""),
    },
    timeout: 30000,
  });
  const list = Array.isArray(response.data?.data) ? response.data.data : [];
  return list
    .map((item) => ({
      postId: normalizeCode(item.postId ?? item.id),
      userName: String(item.userName || item.name || "").trim(),
      postName: String(item.postName || "").trim(),
      designation: String(item.designation || "").trim(),
      branch: String(item.branch || item.branch_name || "").trim(),
      branchId: normalizeCode(item.branchId ?? item.branch_code),
      department: String(item.department || "").trim(),
      departmentId: normalizeCode(item.departmentId),
      assignedType: String(item.assigned_type || item.assignedType || "").trim(),
    }))
    .filter((item) => Boolean(item.postId));
};

export const moveDocumentApi = async (payload) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/movement/moveDocument`,
    headers: buildJsonHeaders(),
    data: payload,
    timeout: 30000,
  });
  return response.data;
};

export const sendBackDocumentApi = async (payload) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/movement/sendBack`,
    headers: buildJsonHeaders(),
    data: payload,
    timeout: 30000,
  });
  return response.data;
};

/* =====================================================
   10. MOVEMENT HISTORY -> /api/movement/history
===================================================== */
export const getMovementHistoryApi = async (documentId) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/movement/history`,
    headers: buildJsonHeaders(),
    data: { documentId },
    timeout: 30000,
  });
  return response.data;
};

export const normalizeMovementHistoryData = (apiResponse) => {
  const list = Array.isArray(apiResponse?.data)
    ? apiResponse.data
    : Array.isArray(apiResponse)
      ? apiResponse
      : [];

  return list.map((row, index) => {
    const senderName = String(row.SENDERNAME ?? row.sendername ?? "").trim();
    const senderPostName = String(row.SENDERPOSTNAME ?? row.senderpostname ?? "").trim();
    const receiverName = String(row.RECEIVERNAME ?? row.receivername ?? "").trim();
    const receiverPostName = String(row.RECEIVERPOSTNAME ?? row.receiverpostname ?? "").trim();

    return {
      id: String(row.MOVEMENTID ?? row.movementid ?? `mov-${index}`),
      movementId: String(row.MOVEMENTID ?? row.movementid ?? ""),
      documentId: String(row.DOCUMENTID ?? row.documentid ?? ""),
      sentBy: [senderName, senderPostName].filter(Boolean).join(", "),
      sentOn: String(row.SENTON ?? row.senton ?? "").trim(),
      sentTo: [receiverName, receiverPostName].filter(Boolean).join(", "),
      action: String(row.ACTIONNAME ?? row.actionname ?? "").trim(),
      priority: String(row.PRIORITYNAME ?? row.priorityname ?? "").trim(),
      remarks: String(row.REMARKS ?? row.remarks ?? "").trim(),
      movementType: String(row.MOVEMENTCONTEXT ?? row.movementcontext ?? "").trim(),
      dueDate: String(row.DUEDATE ?? row.duedate ?? "").trim(),
      readOn: String(row.READON ?? row.readon ?? "").trim(),
    };
  });
};

/* =====================================================
   11. PUT IN FILE APIs -> /api/file/Created & /api/receipt/put-receipts
===================================================== */
export const getPutInFileCandidatesApi = async (params = {}) => {
  const user = getUserContext();
  const requestBody = {
    postId: String(params.postId ?? (user.posts || REFERENCE_USER_CONTEXT.posts)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 100),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    receiptSubCategory: params.receiptSubCategory ?? null,
    receiptCategory: params.receiptCategory ?? null,
    creationDateFrom: String(params.creationDateFrom ?? ""),
    creationDateTo: String(params.creationDateTo ?? ""),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/file/Created`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });

  const tableData = response.data?.data ?? response.data ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => ({
    id: row.documentId || row.encryptedDocumentId || `file-${index}`,
    documentId: row.documentId || "",
    encryptedDocumentId: row.encryptedDocumentId || "",
    compNo: row.computerNumber != null ? String(row.computerNumber) : "",
    fileNo: row.documentId || row.documentNumber || "",
    documentNumber: row.documentNumber || "",
    subject: row.subject || "",
  }));

  return {
    rows,
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};

// 18112026 START
// Map table columns to the order field used by the receipt query.
const candidateOrder = new Map([
  ["comp", "rec.computer_number"],
  ["number", "rec.receipt_number"],
  ["subject", "meta.subject"],
]);

export const getLinkReceiptCandidatesApi = async ({
  fileCategory, fileSubCategory, page, pageSize, year, search, sort, signal,
}) => {
  const { data: response } = await axios.post(
    `${API_BASE_URL}/api/receipt/linkReceiptCandidates`,
    {
      fileCategory,
      fileSubCategory,
      // Convert the UI page number into the number of rows the server should skip.
      start: (page - 1) * pageSize,
      // Limit the response to the requested page size.
      length: pageSize,
      // Send the draw field expected by the shared table endpoint.
      draw: 1,
      // Start at January 1 when a year is selected.
      creationDateFrom: year ? year + "-01-01" : "",
      // End at December 31. An empty year leaves both date bounds unset.
      creationDateTo: year ? year + "-12-31" : "",
      // Send the debounced text for server-side filtering.
      search,
      // Translate the selected table column to a supported backend sort field.
      order: candidateOrder.get(sort.id) ?? null,
      // Send the direction chosen in the table.
      orderDir: sort.descending ? "desc" : "asc",
    },
    { headers: buildJsonHeaders(), timeout: 30000, signal },
  );
  // The API envelope contains a table response. Its inner data array contains the receipt rows.
  const table = response?.data;
  const candidates = table?.data;
  if (!Array.isArray(candidates)) {
    throw new Error(ERRORS.FILE_VIEW.ATTACH_CANDIDATES_LOAD_FAILED);
  }

  return {
    // Use the filtered server count for the number of available rows.
    total: Number(table.recordsFiltered ?? table.recordsTotal ?? candidates.length),
    rows: candidates.map(row => ({
      // Keep the raw receipt ID for row selection and the later attach request.
      id: row.documentId,
      receiptNo: row.documentNumber,
      compNo: row.computerNumber,
      subject: row.subject,
      createdAt: row.sentOn,
    })),
  };
};

// The receipt picker submits all selected IDs in this one request.
export const putReceiptsInFileApi = async ({ receiptIds, fileId, remarks }) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/file/attachReceipts`,
    headers: buildJsonHeaders(),
    data: {
      // The attachment endpoint expects the encrypted target file ID.
      fileId,
      // The attachment endpoint expects the raw receipt IDs.
      receiptIds,
      // One validated remarks value applies to this batch.
      remarks,
    },
    timeout: 30000,
  });
  return response.data;
};
// 18112026 END

/* =====================================================
   12. ADVANCE SEARCH & PULL FILE APIs
===================================================== */
export const advanceSearchReceiptsApi = async (params = {}) => {
  const requestBody = {
    computerNumber: String(params.computerNumber ?? "").trim(),
    receiptId: String(params.receiptNumber ?? "").trim(),
    subject: String(params.subject ?? "").trim(),
    senderType:
      params.senderType === null || params.senderType === undefined || params.senderType === ""
        ? null
        : Number(params.senderType),
    includeClosed: Boolean(params.includeClosed),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 10),
    draw: Number(params.draw ?? 1),
    order: String(params.order ?? "rec.created_on"),
    orderDir: String(params.orderDir ?? "DESC"),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/receipt/AdvanceSearch`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

export const normalizeAdvanceSearchReceiptsData = (apiResponse) => {
  const tableData = apiResponse?.data ?? apiResponse ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => {
    const employeeName = String(row.employeeName || "").trim();
    const postName = String(row.postName || "").trim();
    const currentlyWith =
      employeeName && postName ? `${employeeName} (${postName})` : employeeName || postName;

    return {
      id: row.encryptedDocumentId || row.documentId || `adv-receipt-${index}`,
      documentId: row.documentId || "",
      encryptedDocumentId: row.encryptedDocumentId || "",
      compNo: row.computerNumber != null ? String(row.computerNumber) : "",
      documentNo: row.documentNumber || row.documentId || "",
      receiptNo: row.documentNumber || row.documentId || "",
      subject: row.subject || "",
      location: row.location || "",
      sender: row.senderName || "",
      section: row.section || "",
      sentOn: row.sentOn || "",
      forwardingRemark: row.remarks || "",
      currentlyWith,
      viewable: Boolean(row.encryptedDocumentId || row.documentId),
    };
  });

  return {
    rows,
    draw: Number(tableData?.draw ?? 1),
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};

export const advanceSearchFilesApi = async (params = {}) => {
  const user = getUserContext();
  const requestBody = {
    postId: Number(params.postId ?? (user.posts || REFERENCE_USER_CONTEXT.posts)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 100),
    draw: Number(params.draw ?? 1),
    order: String(params.order ?? ""),
    orderDir: String(params.orderDir ?? ""),
    computerNumber: String(params.computerNumber ?? "").trim(),
    fileNumberSearch: String(params.fileNumberSearch ?? "").trim(),
    subject: String(params.subject ?? "").trim(),
  };

  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/file/AdvanceSearch`,
    headers: buildJsonHeaders(),
    data: requestBody,
    timeout: 30000,
  });
  return response.data;
};

const FILE_LOCATION_MAP = {
  ACTIVE: "files/inbox",
  YETTOPUTUP: "files/created",
  CLOSED: "files/closed",
  PARK: "files/park",
};

export const normalizeAdvanceSearchFilesData = (apiResponse) => {
  const tableData = apiResponse?.data ?? apiResponse ?? {};
  const list = Array.isArray(tableData?.data) ? tableData.data : [];

  const rows = list.map((row, index) => {
    const rawLocation = String(row.location || "").trim();
    const mappedLocation = FILE_LOCATION_MAP[rawLocation.toUpperCase()] || rawLocation;
    const employeeName = String(row.employeeName || "").trim();
    const postName = String(row.postName || "").trim();
    const currentlyWith =
      employeeName && postName ? `${employeeName} (${postName})` : employeeName || postName;

    return {
      id: row.documentId || row.encryptedDocumentId || `adv-file-${index}`,
      documentId: row.documentId || "",
      encryptedDocumentId: row.encryptedDocumentId || "",
      action: row.action || "",
      fileType: String(row.fileType || "").trim(),
      compNo: row.computerNumber != null ? String(row.computerNumber) : "",
      fileNo: row.documentId || row.documentNumber || "",
      documentNumber: row.documentNumber || "",
      subject: row.subject || "",
      location: mappedLocation,
      sentOn: row.sentOn || "",
      currentlyWithPostId: row.currentlyWithPostId ?? null,
      currentlyWith,
    };
  });

  return {
    rows,
    draw: Number(tableData?.draw ?? 1),
    recordsTotal: Number(tableData?.recordsTotal ?? rows.length),
    recordsFiltered: Number(tableData?.recordsFiltered ?? rows.length),
  };
};

export const validatePullFileApi = async (documentId) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/file/pull/validate`,
    headers: buildJsonHeaders(),
    data: { documentId },
    timeout: 30000,
  });
  return response.data;
};

export const pullFileApi = async ({ documentId, senderPostId, receiverPostId, remarks }) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/file/pull`,
    headers: buildJsonHeaders(),
    data: {
      documentId,
      senderPostId: senderPostId != null && senderPostId !== "" ? Number(senderPostId) : null,
      receiverPostId: receiverPostId != null && receiverPostId !== "" ? Number(receiverPostId) : null,
      remarks: String(remarks ?? "").trim(),
    },
    timeout: 30000,
  });
  return response.data;
};
// 1011 END