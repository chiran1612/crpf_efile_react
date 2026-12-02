import { ERRORS } from "../../../constants/messages";
import { dataformHeader } from "../../files/api/file_view";

export const dataFormPdfHeader = async ({ orderType, orderSubType, pdfType }) => {
  const json = await dataformHeader({ orderType, orderSubType, pdfType });
  if (!json?.success) {
    throw new Error(json?.error || json?.message || ERRORS.ORDER.DATA_FORM_PDF_FAILED);
  }
  return json.data;
};