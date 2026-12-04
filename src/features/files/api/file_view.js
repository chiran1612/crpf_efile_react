import axios from "axios";
import { API_BASE_URL, getUserContext, getUserContextHeaders, REFERENCE_USER_CONTEXT} from "../../../api/httpClient";
import { postBodyApi } from "../../../api/commonApi";
/* HELPERS for header */
const jsonHeaders = () => ({
  ...getUserContextHeaders(),
  "Content-Type": "application/json",
});

// Same as post, but for any HTTP method. Returns response.data.
const request = async (method, path, data, timeout = 30000, signal) => {
  const response = await axios({
    method,
    url: `${API_BASE_URL}${path}`,
    headers: jsonHeaders(),
    ...(data !== undefined && method !== "GET" ? { data } : {}),
    ...(method === "GET" && data ? { params: data } : {}),
    timeout,
    signal,
  });
  return response.data;
};

const post = (path, data = {}, timeout) => request("POST", path, data, timeout);
const get = (path, params, timeout) => request("GET", path, params, timeout);

const currentPostId = (postId) =>
  String(postId ?? (getUserContext().posts || REFERENCE_USER_CONTEXT.posts));

/* VIEW FILE */
export const viewFileApi = (documentId, signal) =>
  request("POST", "/api/file/ViewFile", { documentId }, undefined, signal);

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
//get dataform header
export const dataformHeader = async ({ orderType, orderSubType, pdfType }) => {
  const response = await postBodyApi(
    "/api/dataform/header",
    { orderType, orderSubType, pdfType }
  );
  return response;
};
// get dataform id
export const getDataFormId = async ({ fileId }) => {
  const response = await postBodyApi(
    "/api/forms/getdataformid",
    { fileId }
  );
  return response;
};
// get form fields
export const dataformSchema = async ({ formName }) => {
  return postBodyApi("/api/forms/getformDefinition", { formName });
};
// search personnel
export const searchPersonnel = async ({formId,forceNo = "",name = "",rankCode = "",unitCode = "",sameUnit = "false",start = 0,
  length = 10,
  draw = 1,
}) => {
  return postBodyApi("/api/dataform/searchPersonnel", {formId,forceNo,name,rankCode,unitCode,sameUnit,start,length,draw,});
};
// DependentRecords
export const searchDependentRecords = async ({empSeqNo = "", formId = "",}) => {
  return postBodyApi("/api/dependent/employee_dependent", {empSeqNo,formId,});
};



export const getSubOrders = async (dataformId) => {
  const body = await post("/api/dataform/getsubOrder", {});
  const list = Array.isArray(body?.data) ? body.data : [];

  return list
    .map((item) => {
      const code = String(item.subordertype ?? "").trim().toUpperCase();
      if (!code) return null;

      return {
        value: code,
        label: String(item.description ?? code).trim() || code,
      };
    })
    .filter(Boolean);
};


// The Add Record editor still reads the legacy flat field definition.
export const getFormFields = async (formName) => {
  const body = await post("/api/forms/getformFieldJSON", {
    formName: String(formName || "").trim(),
  });

  const toField = (f) => ({
    name: f.fieldName,
    label: f.label,
    type: f.fieldType,
    readOnly: f.readonly === "Y",
    required: f.mandatory === "Y",
    showInLeft: f.showInleft === "Y",
    options: Array.isArray(f.options)
      ? f.options.map((o) => ({ value: o.value, label: o.label }))
      : [],
    displayOrder: f.displayOrder ?? 0,
  });

  const byOrder = (a, b) => a.displayOrder - b.displayOrder;

  return {
    fields: (Array.isArray(body?.data) ? body.data : []).map(toField).sort(byOrder),
    personnelFields: (body?.personnel_details?.commonFields ?? []).map(toField).sort(byOrder),
    multipleSections: body?.multipleSections ?? [],
  };
};


const EDUCATION_TYPE_CODE = "EDUSE";

export const getEducationTypes = async () => {
  const body = await post("/api/MasterData/educationExams", {
    educationType: EDUCATION_TYPE_CODE,
  });
  return toSelectOptions(body?.data, ["typeCode"], ["typeDesc"]);
};

export const getEducationExams = async (educationType) => {
  const body = await post("/api/MasterData/educationExams", {
    educationType: String(educationType || "").trim(),
  });
  return toSelectOptions(body?.data, ["typeCode"], ["typeDesc"]);
};

export const getEducationSubjects = async (examCode) => {
  const body = await post("/api/MasterData/educationSubjects", {
    examCode: String(examCode || "").trim(),
  });
  return toSelectOptions(body?.data, ["typeCode"], ["typeDesc"]);
};

export const getPassingYears = (fromYear = 1950) => {
  const latest = new Date().getFullYear();
  return Array.from({ length: latest - fromYear + 1 }, (_, i) => {
    const year = String(latest - i);
    return { value: year, label: year };
  });
};


const toSelectOptions = (list, valueKeys, labelKeys) =>
  (Array.isArray(list) ? list : [])
    .map((item) => {
      const value = valueKeys.map((k) => item?.[k]).find((v) => v != null && v !== "");
      if (value == null) return null;
      const label = labelKeys.map((k) => item?.[k]).find((v) => v != null && v !== "");
      return { value: String(value), label: String(label ?? value) };
    })
    .filter(Boolean);

export const getMovementDutyOptions = async () => {
  const body = await post("/api/MasterData/DutyTypes", {});
  if (!body?.success || !Array.isArray(body.data)) {
    throw new Error(body?.message || "Unable to load duty types.");
  }
  return toSelectOptions(body.data, ["typeCode", "dutyCode", "code", "id"], ["typeDesc", "dutyName", "name", "label"]);
};

export const searchMovementUnits = async ({ search = "", unitCode = "", page = 0, size = 20 } = {}, signal) => {
  const payload = unitCode
    ? { unitCode: String(unitCode), size }
    : { search: String(search), page, size };
  const body = await request("POST", `/api/hrms/movement/units/search?${new URLSearchParams(payload)}`, undefined, 30000, signal);
  if (body?.success === false) {
    throw new Error(body?.message || "Unable to search units.");
  }
  const content = Array.isArray(body?.data?.content) ? body.data.content : [];
  return {
    items: content.map((unit) => ({
      value: String(unit.key),
      label: String(unit.value ?? unit.key),
    })),
    last: Boolean(body?.data?.last ?? true),
    totalElements: Number(body?.data?.totalElements ?? content.length),
  };
};

export const getMovementLocations = async (unitCode, signal) => {
  if (!unitCode) return [];
  const body = await request("POST", `/api/hrms/movement/locations?${new URLSearchParams({ unitCode: String(unitCode) })}`, undefined, 30000, signal);
  if (!body?.success || !Array.isArray(body.data)) {
    throw new Error(body?.message || "Unable to load movement locations.");
  }
  return body.data;
};

export const getFormMasterOptions = async (formId) => {
  const options = {};

  if (formId === "DTYPE00138") {
    const body = await post("/api/MasterData/NominationTypes", {});
    options.nomination_type = toSelectOptions(
      body?.data,
      ["typeCode", "code", "id"],
      ["typeDesc", "typeName", "name", "label"]
    );
  }

  return options;
};

