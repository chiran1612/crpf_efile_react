import { dataformHeader, dataformSchema, searchPersonnel, searchDependentRecords  } from "../../files/api/file_view";
// DataForm's Pdf Fields
export const dataFormPdfHeader = async ({ orderType, orderSubType, pdfType }) => {
  const json = await dataformHeader({ orderType, orderSubType, pdfType });
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Data form PDF request failed");
  }
  return json.data;
};
// DataForm Fields
export const dataFormSchema = async ({ formName }) => {
  const json = await dataformSchema({ formName });
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Data form schema request failed");
  }
  return json.data;
};
// SEARCH PERSONNEL
export const searchPersonnelApi = async (payload) => {
  const json = await searchPersonnel(payload);
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Personnel search failed");
  }
  return json.data?.data ?? [];
};
// Get DependentRecords
export const getDependentRecords = async (payload) => {
  const json = await searchDependentRecords(payload);
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Dependent search failed");
  }
  return json?.data ?? [];
};