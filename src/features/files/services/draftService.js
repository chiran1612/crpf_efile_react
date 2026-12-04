import {
  getDraftCategories,
  getDraftSubCategories,
} from "../../../api/api";

import {
  approveDraftApi,
  createDraftApi,
  getGoPrefixesApi,
  getCommunicationModesApi,
  getDraftApi,
  getLanguagesApi,
  listDraftsApi,
  removeDraftApi,
  updateDraftApi,
  uploadDraftPdfApi,
} from "../../../api/files/draftApi";
import { createDraftPdf } from "../components/draft/DraftPdfDocument";

/* CONSTANTS */
export const DEFAULTS = {
  natures: ["New/Fresh", "Reply", "Remainder"],
  replyTypes: ["Interim", "Final"],
  communicationModes: ["Email", "Letter", "Speed Post", "By Hand"],
  prefixes: ["Letter No.", "Office Order", "Memo", "Circular"],
  languages: ["English", "Hindi"],
};

export const EMPTY_MASTER_OPTIONS = {
  communicationModes: [],
  prefixes: [],
  languages: [],
  categories: [],
  subCategories: [],
};

const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024;

/* RESPONSE HELPERS */
const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

const getApiRows = (response) => {
  const result = response?.data?.data ?? response?.data ?? response;
  if (Array.isArray(result)) return result;
  return result?.data ?? result?.result ?? result?.items ?? [];
};

/* FORMAT / STATUS HELPERS */
export const normalizeNatureForUI = (nature) => {
  const value = String(nature ?? "").trim().toUpperCase();
  if (["NEW", "FRESH", "NEW/FRESH"].includes(value)) return "New/Fresh";
  if (value === "REPLY") return "Reply";
  if (["REMINDER", "REMAINDER"].includes(value)) return "Remainder";
  return nature ?? "";
};

export const normalizeDraftStatus = (draft) => {
  const state = String(draft?.draftState ?? draft?.status ?? "").trim().toUpperCase();
  const isApproved =
    draft?.isApproved === "Y" ||
    draft?.isApproved === true ||
    draft?.isApproved === 1 ||
    draft?.approved === true ||
    draft?.approved === "Y" ||
    draft?.approvedVersion != null;

  if (state === "SIGNED") return "SIGNED";
  if (state === "APPROVED" || isApproved) return "APPROVED";
  if (state === "DFA" || state === "DRAFT") return "DFA";
  return state || "DFA";
};

export const getStatusColor = (status) => {
  if (status === "SIGNED") return "success";
  if (status === "APPROVED") return "info";
  return "warning";
};

export const getActiveVersion = (draft) =>
  draft.versions.find((v) => v.number === draft.activeVersion) ??
  draft.versions[draft.versions.length - 1];

export const formatDraftDate = (iso) => new Date(iso).toLocaleString("en-IN");

const hasText = (html) =>
  !!html.replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/gi, " ").trim();

export const blankDetails = ({ category, subCategory } = {}) => ({
  nature: "",
  receiptNo: "",
  replyType: "",
  communicationMode: "",
  prefix: "",
  language: "23",
  category: category ?? "",
  subCategory: subCategory ?? "",
  subject: "",
});

// In preview mode the form shows the saved version's details
export const getDisplayedDetails = ({ mode, version, draft, details }) => {
  if (mode !== "preview" || !version) return details;
  const versionDetails = version.details ?? {};
  const nature =
    versionDetails.nature ||
    versionDetails.draftNature ||
    version.draftNature ||
    draft?.draftNature ||
    draft?.draftType ||
    "";
  return { ...versionDetails, nature: normalizeNatureForUI(nature) };
};

/* VALIDATION */
export const validateDraft = (body, details) => {
  if (!hasText(body)) return "Draft editor mein content likhna zaroori hai.";
  const fields = [
    ["nature", "Draft / Nature"],
    ["communicationMode", "Communication Mode"],
    ["prefix", "Prefix"],
    ["language", "Language"],
    ["category", "Category"],
    ["subCategory", "Sub Category"],
    ["subject", "Subject"],
  ];
  if (details.nature === "Reply" || details.nature === "Remainder") {
    fields.push(["receiptNo", "Receipt No."], ["replyType", "Reply Type"]);
  }
  for (const [key, label] of fields) {
    if (!details[key].trim()) return `${label} is required.`;
  }
  return "";
};

export const validateUploadedPdf = (file) => {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Please upload a PDF file.";
  if (file.size > MAX_PDF_SIZE_BYTES) return "Maximum PDF size is 15 MB.";
  return "";
};

/* MASTER DATA (dropdown options) */
export const loadMasterOptions = async () => {
  const [modesResponse, languagesResponse, categories] =
    await Promise.all([
      getCommunicationModesApi(),
      getLanguagesApi(),
      getDraftCategories("E"),
    ]);

  const modes = getApiRows(modesResponse);
  const languages = getApiRows(languagesResponse);

  return {
    communicationModes: modes.map((item) => ({
      value: String(item.dispatchTypeId),
      label: item.dispatchTypeName,
    })),

    languages: languages.map((item) => ({
      value: String(item.langCode),
      label: item.langName,
    })),

    categories: categories.map((item) => ({
      value: String(item.categoryCode),
      label: item.categoryName,
    })),
  };
};

// Prefixes are not filtered by Communication Mode, so they load once
export const loadPrefixOptions = async () => {
  const rows = getApiRows(await getGoPrefixesApi());
  return rows
    .filter((item) => item.isActive === "Y")
    .map((item) => ({
      value: String(item.goPrefixId),
      label: item.goPrefixName,
    }));
};

export const loadSubCategoryOptions = async (categoryCode) => {
  if (!categoryCode) return [];

  const rows = await getDraftSubCategories(categoryCode);

  return rows
    .map((item) => ({
      value: String(item.subCategoryCode),
      label: item.subCategoryName,
    }))
    .filter((item) => item.value && item.label);
};

/* BACKEND <-> UI MAPPING */
const mapDetails = (item = {}) => ({
  nature: item.draftNature ?? "New/Fresh",
  receiptNo: item.receiptNo ?? "",
  replyType:
    item.replyType === "ENTRY"
      ? "Interim"
      : item.replyType === "FINAL"
        ? "Final"
        : (item.replyType ?? ""),
  communicationMode: String(item.communicationMode ?? ""),
  prefix: String(item.prefix ?? ""),
  language: String(item.language ?? ""),
  category: String(item.category ?? ""),
  subCategory: String(item.subCategory ?? ""),
  subject: item.subject ?? "",
});

const mapDraft = (item = {}) => {
  const number = Number(item.selectedVersion ?? item.latestVersion ?? 1);

  const isApproved =
    item.isApproved === "Y" ||
    item.isApproved === true ||
    item.approved === true ||
    item.approved === "Y" ||
    item.approvedVersion != null;

  const draftState = isApproved
    ? "APPROVED"
    : String(item.draftState ?? "DFA").toUpperCase();

  return {
    id: item.draftId,
    fileId: item.parentDocumentId,
    draftNo: item.draftNumber ?? item.draftId,

    createdBy: item.createdByName ?? item.createdBy ?? "",
    createdAt: item.createdOn ?? "",
    updatedAt: item.createdOn ?? "",

    // Preserve backend approval status
    draftState,
    isApproved: isApproved ? "Y" : "N",
    approvedVersion: item.approvedVersion ?? null,
    latestVersion: item.latestVersion ?? number,

    activeVersion: number,

    canEdit: item.canEdit ?? false,
    canApprove: item.canApprove ?? false,
    canDelete: item.canDelete ?? false,

    versions: [
      {
        number,
        bodyHtml: item.content ?? "",
        details: mapDetails(item),
        status: isApproved ? "approved" : "draft",
        createdBy: item.createdByName ?? item.createdBy ?? "",
        createdAt: item.createdOn ?? "",
        pdfDocument: item.pdfDocument,
        pdfBase64: item.pdfBase64,
      },
    ],
  };
};

const htmlToPlainText = (html = "") => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").trim();
};

const buildPayload = (record, pdfDocument) => {
  const version = record.versions[record.versions.length - 1];
  const details = version.details;

  return {
    parentDocumentId: record.fileId,
    draftNature:
      details.nature === "New/Fresh" ? "NEW" : details.nature.toUpperCase(),
    receiptNo: details.receiptNo || null,
    replyType:
      details.replyType === "Interim"
        ? "ENTRY"
        : details.replyType === "Final"
          ? "FINAL"
          : null,
    communicationMode: Number(details.communicationMode),
    prefix: Number(details.prefix),
    language: Number(details.language),
    category: Number(details.category),
    subCategory: Number(details.subCategory),
    subject: details.subject,
    content: htmlToPlainText(version.bodyHtml),
    draftType: "E",
    pdfDocument,
  };
};

/* PDF */
export const renderDraftPdfBlob = (version) => createDraftPdf(version);

const uploadPdf = async (pdfBlob) => {
  const formData = new FormData();
  formData.append("file", pdfBlob, "ordinary-draft.pdf");

  const result = unwrap(await uploadDraftPdfApi(formData));
  const pdfId = result?.ORIGINAL_DOC?.id;

  if (!pdfId) {
    throw new Error("PDF upload succeeded but ORIGINAL_DOC ID was not returned.");
  }
  return pdfId;
};

/* DRAFTS */
export const fetchDrafts = async (fileId) => {
  if (!fileId) throw new Error("Parent file ID is missing.");
  const rows = unwrap(await listDraftsApi(fileId));
  return (Array.isArray(rows) ? rows : []).map(mapDraft);
};

export const fetchDraft = async (draftId) =>
  mapDraft(unwrap(await getDraftApi(draftId)));

// The backend needs a PDF document ID on create and update
const persistDraft = async (record) => {
  const version = record.versions[record.versions.length - 1];
  const pdfBlob = await createDraftPdf(version);
  const pdfDocument = await uploadPdf(pdfBlob);
  const payload = buildPayload(record, pdfDocument);

  const response = record.id
    ? await updateDraftApi(record.id, payload)
    : await createDraftApi(payload);
  return unwrap(response);
};

// Adds a new version (or starts a new draft) from the editor and saves it
export const saveDraftRecord = async ({ draft, fileId, body, details, currentUser }) => {
  const now = new Date().toISOString();

  const nextVersion = {
    number: draft ? Math.max(...draft.versions.map((v) => v.number)) + 1 : 1,
    bodyHtml: body,
    details: { ...details },
    status: "draft",
    createdBy: currentUser ?? "Current Desk",
    createdAt: now,
  };

  const record = {
    ...(draft ?? {}),
    fileId,
    updatedAt: now,
    activeVersion: nextVersion.number,
    versions: draft ? [...draft.versions, nextVersion] : [nextVersion],
  };

  const result = await persistDraft(record);

  if (!draft && !result?.draftId) {
    throw new Error("Draft was saved, but the server did not return a draft ID.");
  }
  return result;
};

export const approveAndReload = async (draft, versionNumber) => {
  await approveDraftApi(draft.id, versionNumber);

  const updated = await fetchDraft(draft.id);
  if (!updated?.id) {
    throw new Error("Unable to reload draft after approval.");
  }
  if (updated.draftState !== "APPROVED" && updated.isApproved !== "Y") {
    throw new Error(
      "Approval API completed, but backend still returned an unapproved status.",
    );
  }
  return updated;
};

export const discardDraft = async (draftId) => unwrap(await removeDraftApi(draftId));

// Ink-sign upload has no backend endpoint yet
export const saveSignedPdf = async () => {
  throw new Error("Saving the signed PDF is not connected to a backend API yet.");
};