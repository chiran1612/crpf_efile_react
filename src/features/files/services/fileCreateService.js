import { ERRORS, HINTS } from "../../../constants/messages";
import {
  getAllSubjectSubCategories,
  getLanguages,
  getSubjectCategoriesByFileType,
} from "../../../api/api";
import { generateFile } from "../api/filesApi";
import { getDataFormId } from "../config/dataFormSchemas";

/* Field names in the API responses */
const MAIN_KEYS = { value: "categoryCode", label: "categoryName" };
const SUB_KEYS = { value: "subCategoryCode", label: "subCategoryName" };
const LANGUAGE_KEYS = { value: "langCode", label: "langName" };

/* File type codes used by the API: E = Ordinary, D = Data Form */
const FILE_TYPE_OPTIONS = [
  { label: "Ordinary File", value: "E" },
  { label: "Data Form File", value: "D" },
];

export const INITIAL_FORM = {
  fileType: "E",
  fileNo: "",
  mainCategory: "",
  subCategory: "",
  language: "",
  subject: "",
  remarks: "",
  previousReferences: "",
  laterReferences: "",
};

/* Stable empty list so memoized options don't change identity on every render */
export const EMPTY_LIST = [];

/* HELPERS */
// Some endpoints return an array, others { data: [...] }
const toList = (res) => (Array.isArray(res) ? res : res?.data ?? []);

const toOptions = (items, keys) =>
  items.map((item) => ({
    value: String(item[keys.value]),
    label: String(item[keys.label] ?? ""),
  }));

const findLabel = (items, keys, code) =>
  items.find((item) => String(item[keys.value]) === code)?.[keys.label] ?? "";

export const buildMainOptions = (list) => toOptions(list, MAIN_KEYS);
export const buildSubOptions = (list) => toOptions(list, SUB_KEYS);
export const buildLanguageOptions = (list) => toOptions(list, LANGUAGE_KEYS);

/* LOOKUPS (each one is a thin wrapper over the API) */
export const fetchLanguages = async () => {
  const list = toList(await getLanguages());
  const def = list.find(
    (item) => String(item.isDefault) === "1" || item.isDefault === true,
  );
  return {
    list,
    defaultCode: def ? String(def[LANGUAGE_KEYS.value]) : "",
  };
};

export const fetchMainCategories = async (fileType) =>
  toList(await getSubjectCategoriesByFileType(fileType));

export const fetchSubCategories = async (mainCategory) =>
  toList(await getAllSubjectSubCategories(mainCategory));

/* NAMES FOR THE CURRENT SELECTION */
export const resolveNames = (form, { mainCategories, subCategories, languages }) => ({
  mainName: findLabel(mainCategories, MAIN_KEYS, form.mainCategory),
  subjectName: findLabel(subCategories, SUB_KEYS, form.subCategory),
  languageName: findLabel(languages, LANGUAGE_KEYS, form.language),
});

// Picking a sub category fills Subject with that sub category's name
export const subjectForSubCategory = (subCategories, code) =>
  findLabel(subCategories, SUB_KEYS, code);

/* FORM FIELD DEFINITIONS */
export const buildFields = ({ mainOptions, subOptions, langOptions, hasMainCategory }) => [
  {
    name: "fileType",
    label: "File Type",
    type: "radio",
    required: true,
    clearOnChange: ["mainCategory", "subCategory"],
    options: FILE_TYPE_OPTIONS,
  },
  { name: "fileNo", label: "File No.", required: true, placeholder: HINTS.FILE.CREATE_FILE_NO_PLACEHOLDER },
  {
    name: "mainCategory",
    label: "Main Category",
    type: "searchable-select",
    required: true,
    clearOnChange: ["subCategory"],
    options: mainOptions,
  },
  {
    name: "subCategory",
    label: "Sub Category",
    type: "searchable-select",
    required: true,
    disabled: !hasMainCategory,
    options: subOptions,
  },
  {
    name: "language",
    label: "Language",
    type: "searchable-select",
    required: true,
    options: langOptions,
  },
  {
    name: "subject",
    label: "Subject",
    type: "text",
    required: true,
  },
  { name: "remarks", label: "Remarks", type: "textarea", minRows: 2 },
  { name: "previousReferences", label: "Previous References", type: "textarea", minRows: 3 },
  { name: "laterReferences", label: "Later References", type: "textarea", minRows: 3 },
];

/* INFO MESSAGE (Data Form files only) */
export const getOrderDetailsMessage = (fileType, subjectName) => {
  if (fileType !== "D") {
    return "";
  }
  const schemaId = getDataFormId(subjectName);
  return schemaId
    ? HINTS.FILE.CREATE_ORDER_SCHEMA(schemaId)
    : HINTS.FILE.CREATE_ORDER_NO_SCHEMA;
};

/* VALIDATION */
export const validateFileForm = (form) => {
  if (
    !form.fileType ||
    !form.fileNo.trim() ||
    !form.mainCategory ||
    !form.subCategory ||
    !form.language ||
    !form.subject.trim()
  ) {
    return ERRORS.COMMON.FILL_REQUIRED_FIELDS;
  }
  return "";
};

/* GENERATE FILE */
export const buildGeneratePayload = (form, { mainName, subjectName, languageName }) => ({
  file: {
    fileType: form.fileType,
    fileNumber: form.fileNo.trim(),
    state: "YETTOPUTUP",
  },
  fileMetaData: {
    category: form.mainCategory,
    subCategory: form.subCategory,
    language: form.language,
    subject: form.subject.trim(),
    remarks: form.remarks.trim(),
    previousReferences: form.previousReferences.trim(),
    laterReferences: form.laterReferences.trim(),
    categoryName: mainName,
    subCategoryName: subjectName,
    languageName,
  },
});

// Returns the new file id, or throws with the server's message
export const createFile = async (payload) => {
  const res = await generateFile(payload);
  if (res?.status === 200 && !res?.errors) {
    return String(res.data ?? "");
  }
  throw new Error(res?.errors || res?.message || ERRORS.FILE.GENERATE_FAILED);
};

// After a successful create, keep the chosen file type and language
export const resetFormKeepingDefaults = (current) => ({
  ...INITIAL_FORM,
  fileType: current.fileType,
  language: current.language,
});