import { ERRORS } from "../../../constants/messages";
import {
  createVolumeApi,
  getVolumeFileCandidatesApi,
  getVolumeFileDetailsApi,
} from "../../../api/files/volumeFileApi";
import { formatDate } from "../../../utils/dateUtils"; 

export const INITIAL_FORM = {
  fileNumber: "",
  subject: "",
  remarks: "",
  previousReferences: "",
  laterReferences: "",
  category: "",
  categoryCode: "",
  subCategory: "",
  subCategoryCode: "",
  language: "",
  languageCode: "",
};

/* FORMAT HELPERS */
const toDisplayDate = (v) => {
  if (!v) return "";
  if (Array.isArray(v)) {
    const [y, mo, da, h = 0, mi = 0, s = 0] = v;
    return formatDate(new Date(y, mo - 1, da, h, mi, s));
  }
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) {
    return formatDate(v);
  }
  return String(v);
};

const displayFileNo = (o) =>
  o?.documentId ?? o?.documentNumber ?? o?.fileNumber ?? "";

const historyFileNo = (h, parentNo) => {
  const suffix = String(h?.fileNumber ?? "").match(/_(?:part|vol)_\d+$/i)?.[0];
  return parentNo && suffix ? `${parentNo}${suffix}` : (h?.fileNumber ?? "");
};

export const paginate = (list, page, size) =>
  list.slice(page * size, page * size + size);

/* CHOOSE FILE (picker) */
export const fetchCandidates = async ({ page, pageSize, query }) => {
  const data = await getVolumeFileCandidatesApi({
    start: page * pageSize,
    length: pageSize,
    draw: 1,
    search: query,
  });
  const rows = (data.data || []).map((r) => ({
    id: r.encryptedDocumentId,
    encryptedDocumentId: r.encryptedDocumentId,
    computerNumber: r.computerNumber,
    fileNo: displayFileNo(r),
    subject: r.subject,
    createdOn: r.createdOn,
  }));
  return { rows, total: data.recordsFiltered ?? data.recordsTotal ?? 0 };
};

/* FILE DETAILS + HISTORY */
export const fetchVolumeFile = async (fileId, fileNo) => {
  const data = await getVolumeFileDetailsApi(fileId);
  const file = data.file;
  const meta = data.fileMetaDataView;
  const resolvedNo = fileNo || displayFileNo(file);

  return {
    details: {
      computerNumber: file.computerNumber,
      fileNumber: resolvedNo,
      category: meta.category,
      subCategory: meta.subCategory,
      previousReferences: meta.previousReferences,
      laterReferences: meta.laterReferences,
      openingDate: toDisplayDate(file.openingDate),
      readOn: toDisplayDate(data.readOn),
      subject: meta.subject,
      remarks: meta.remarks,
    },
    form: {
      fileNumber: resolvedNo,
      subject: meta.subject || "",
      remarks: meta.remarks || "",
      previousReferences: meta.previousReferences || "",
      laterReferences: meta.laterReferences || "",
      category: meta.category || "",
      categoryCode: meta.categoryCode || "",
      subCategory: meta.subCategory || "",
      subCategoryCode: meta.subCategoryCode || "",
      language: meta.language || "",
      languageCode: file.fileMetadataVO?.language || "",
    },
    history: (data.history || []).map((h) => ({
      id: h.encryptedDocumentId,
      encryptedDocumentId: h.encryptedDocumentId,
      computerNumber: h.computerNumber,
      fileNo: historyFileNo(h, fileNo),
      subject: h.subject,
      createdBy: h.createdBy,
      createdOn: h.createdOn,
      currentlyWith: h.currentlyWith,
    })),
  };
};

/* CREATE VOLUME */
export const validateVolumeForm = (form, hasFile) => {
  if (!hasFile) return ERRORS.FILE.CHOOSE_FILE;
  if (!form.subject.trim()) return ERRORS.RECEIPT.ENTER_SUBJECT;
  return "";
};

export const createVolume = ({ fileId, form }) =>
  createVolumeApi({
    file: { volumeOf: fileId },
    fileMetaData: { subject: form.subject.trim(), remarks: form.remarks },
  });