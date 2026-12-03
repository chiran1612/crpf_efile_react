import { dataformHeader, dataformSchema  } from "../../files/api/file_view";

export const dataFormPdfHeader = async ({ orderType, orderSubType, pdfType }) => {
  const json = await dataformHeader({ orderType, orderSubType, pdfType });
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Data form PDF request failed");
  }
  return json.data;
};

export const dataFormSchema = async ({ formName }) => {
  const json = await dataformSchema({ formName });
  if (!json?.success) {
    throw new Error(json?.error || json?.message || "Data form schema request failed");
  }
  return json.data;
};