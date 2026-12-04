import { ERRORS } from "../../../constants/messages";
import { getUserContext } from "../../../api/httpClient";
import {
  advanceSearchReceiptsApi,
  normalizeAdvanceSearchReceiptsData,
} from "../../receipts/api/receiptApi";
import {
  advanceSearchFilesApi,
  normalizeAdvanceSearchFilesData,
  pullFileApi,
  validatePullFileApi,
  canPullbackApi,
  pullbackApi,
} from "../../files/api/filesApi";

export const INITIAL_FILE_SEARCH = { compNo: "", fileNo: "", subject: "" };

export const INITIAL_RECEIPT_SEARCH = {
  compNo: "",
  receiptNo: "",
  subject: "",
  origin: "",
  includeClosed: false,
};

export const EMPTY_SEARCH_STATE = { key: "", rows: [], total: 0, error: "" };

/* CRITERIA (trim + "at least one field" rule) */
export const prepareFileCriteria = (search) => {
  const criteria = {
    compNo: search.compNo.trim(),
    fileNo: search.fileNo.trim(),
    subject: search.subject.trim(),
  };
  if (!criteria.compNo && !criteria.fileNo && !criteria.subject) {
    return {
      criteria,
      error: ERRORS.SEARCH.FILE_AT_LEAST_ONE_CRITERION,
    };
  }
  return { criteria, error: "" };
};

export const prepareReceiptCriteria = (search) => {
  const criteria = {
    compNo: search.compNo.trim(),
    receiptNo: search.receiptNo.trim(),
    subject: search.subject.trim(),
    origin: search.origin,
    includeClosed: search.includeClosed,
  };
  if (!criteria.compNo && !criteria.receiptNo && !criteria.subject) {
    return {
      criteria,
      error: ERRORS.SEARCH.RECEIPT_AT_LEAST_ONE_CRITERION,
    };
  }
  return { criteria, error: "" };
};

/* REQUEST KEYS (used to tell whether stored results match the current request) */
export const buildFileRequestKey = (applied, tick) =>
  applied ? `${applied.compNo}::${applied.fileNo}::${applied.subject}::${tick}` : "";

export const buildReceiptRequestKey = (applied, page, pageSize, tick) =>
  applied
    ? `${applied.compNo}::${applied.receiptNo}::${applied.subject}::${applied.origin}::${applied.includeClosed}::${page}::${pageSize}::${tick}`
    : "";

/* CLIENT-SIDE PAGINATION (file results) */
export const paginateRows = (rows, page, pageSize) => {
  const safePage = Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize)));
  return {
    safePage,
    pageRows: rows.slice((safePage - 1) * pageSize, safePage * pageSize),
  };
};

/* FILE SEARCH */
export const searchFiles = async (criteria, draw) => {
  const response = await advanceSearchFilesApi({
    postId: getUserContext().posts,
    start: 0,
    length: 100,
    draw,
    computerNumber: criteria.compNo,
    fileNumberSearch: criteria.fileNo,
    subject: criteria.subject,
  });
  if (response?.success === false) {
    throw new Error(response?.message || ERRORS.SEARCH.FILE_SEARCH_FAILED);
  }
  return normalizeAdvanceSearchFilesData(response);
};

/* RECEIPT SEARCH */
export const searchReceipts = async (criteria, { page, pageSize, draw }) => {
  const response = await advanceSearchReceiptsApi({
    computerNumber: criteria.compNo,
    receiptNumber: criteria.receiptNo,
    subject: criteria.subject,
    senderType: criteria.origin === "" ? null : Number(criteria.origin),
    includeClosed: Boolean(criteria.includeClosed),
    start: (page - 1) * pageSize,
    length: pageSize,
    draw,
    order: "rec.created_on",
    orderDir: "DESC",
  });
  if (response?.success === false) {
    throw new Error(response?.message || ERRORS.SEARCH.RECEIPT_SEARCH_FAILED);
  }
  return normalizeAdvanceSearchReceiptsData(response);
};

/* PULL UP */
export const validatePullUp = async (file) => {
  const response = await validatePullFileApi(file.documentId, file.movementId);
  const validation = response?.data;
  if (response?.success === false || !validation?.allowed) {
    return {
      allowed: false,
      message: validation?.message || response?.message || ERRORS.SEARCH.CANNOT_PULL_UP,
    };
  }
  return { allowed: true, validation };
};

export const pullUpFile = async ({ file, validation, remarks }) => {
  const response = await pullFileApi({
    documentId: file.documentId,
    senderPostId: validation?.currentlyWithPostId ?? file.currentlyWithPostId,
    receiverPostId: getUserContext().posts,
    remarks: remarks.trim(),
  });
  if (response?.success === false) {
    throw new Error(response?.message || ERRORS.SEARCH.UNABLE_TO_PULL_FILE);
  }
  return response;
};
/* PULL BACK */
export const validatePullback = async (selectedRow) => {
  const response = await canPullbackApi(
    selectedRow.file?.id,
    selectedRow.movement?.id
  );

  const validation = response?.data;

  if (response?.success === false || !validation?.canPullback) {
    return {
      allowed: false,
      message:
        validation?.reasonMessage ||
        response?.message ||
        ERRORS.FILE.CANNOT_PULLBACK,
    };
  }

  return {
    allowed: true,
    validation,
  };
};
export const submitPullbackToBackend = async ({ file, remarks }) => {
  const response = await pullbackApi({
    documentId: file.documentId,
    pullbackRemarks: remarks.trim(),
  });

  if (response?.success === false || response?.data !== true) {
    throw new Error(response?.message || ERRORS.FILE.PULLBACK_FAILED);
  }

  return response;
};