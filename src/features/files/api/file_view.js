import axios from "axios";
import { API_BASE_URL, getUserContext, getUserContextHeaders, REFERENCE_USER_CONTEXT} from "../../../api/httpClient";

/* HELPERS for header */
const jsonHeaders = () => ({
  ...getUserContextHeaders(),
  "Content-Type": "application/json",
});

// Same as post, but for any HTTP method. Returns response.data.
const request = async (method, path, data, timeout = 30000) => {
  const response = await axios({
    method,
    url: `${API_BASE_URL}${path}`,
    headers: jsonHeaders(),
    ...(data !== undefined && method !== "GET" ? { data } : {}),
    ...(method === "GET" && data ? { params: data } : {}),
    timeout, 
  });
  return response.data;
};

const post = (path, data = {}, timeout) => request("POST", path, data, timeout);
const get = (path, params, timeout) => request("GET", path, params, timeout);

const currentPostId = (postId) =>
  String(postId ?? (getUserContext().posts || REFERENCE_USER_CONTEXT.posts));

/* VIEW FILE */
export const viewFileApi = (documentId) =>
  post("/api/file/ViewFile", { documentId });

/* CREATED FILES LIST */
export const getCreatedFilesApi = (params = {}) =>
  post("/api/file/Created", {
    postId: currentPostId(params.postId),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 100),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    receiptSubCategory: params.receiptSubCategory ?? null,
    receiptCategory: params.receiptCategory ?? null,
    creationDateFrom: String(params.creationDateFrom ?? ""),
    creationDateTo: String(params.creationDateTo ?? ""),
  });
/* SENT FILES LIST */
export const getSentFilesListApi = (params = {}) =>
  post("/api/file/Sent", {
    postId: currentPostId(params.postId),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 20),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    orderColumn: null,
    orderDir: "desc",
  });
  /*File close  */
export const closeFileApi = async (encryptedDocumentId, remarks) => {
    const payload = [
        {
            documentId: encryptedDocumentId,
            remarks: String(remarks ?? "").trim()
        }
    ];
    const response = await post("/api/file/close", payload);
    return response;
};
/* CLOSED FILES LIST */
export const getClosedFilesApi = (params = {}) =>
  post("/api/file/Closed", {
    postId: currentPostId(params.postId),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 100),
    draw: Number(params.draw ?? 1),
    search: String(params.search ?? ""),
    orderColumn: null,
    orderDir: "desc",
  });
  /*reopen file*/ 
  export const reopenFileApi = async (encryptedDocumentId, remarks) => {
  return post("/api/file/reopen", {
    documentId: encryptedDocumentId,
    remarks: String(remarks ?? "").trim(),
  });
};

/* ADVANCE SEARCH  */
export const advanceSearchFilesApi = (params = {}) =>
  post("/api/file/AdvanceSearch", {
    postId: Number(currentPostId(params.postId)),
    start: Number(params.start ?? 0),
    length: Number(params.length ?? 100),
    draw: Number(params.draw ?? 1),
    order: String(params.order ?? ""),
    orderDir: String(params.orderDir ?? ""),
    computerNumber: String(params.computerNumber ?? "").trim(),
    fileNumberSearch: String(params.fileNumberSearch ?? "").trim(),
    subject: String(params.subject ?? "").trim(),
  });

/* PULL FILE */
export const validatePullFileApi = (documentId) =>
  post("/api/file/pull/validate", { documentId });

export const pullFileApi = ({ documentId, senderPostId, receiverPostId, remarks }) =>
  post("/api/file/pull", {
    documentId,
    senderPostId: senderPostId != null && senderPostId !== "" ? Number(senderPostId) : null,
    receiverPostId: receiverPostId != null && receiverPostId !== "" ? Number(receiverPostId) : null,
    remarks: String(remarks ?? "").trim(),
  });

// 18112026 START
/* VIEW FILE TOC (Table of Correspondences / attached receipts) */
export const viewFileTocApi = (documentId) =>
  post("/api/file/ViewFileToc", { documentId });

/* GET TOC ROW PDF */
export const getTocRowPdfApi = ({ childId, childDocumentType = "R", pdfDoc = "", childPdfDoc = "" }) =>
  post("/api/file/GetTocRowPdf", {
    childId,
    childDocumentType,
    pdfDoc,
    childPdfDoc,
  });
// 18112026 END
