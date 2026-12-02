import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS, HINTS } from "../../../constants/messages";
import {
  extractApiErrorMessage,
  formatDateForReceiptApi,
  generateReceiptApi,
} from "../api/receiptApi";

const findOptionLabel = (options, value) =>
  options.find((item) => item.value === String(value))?.label || String(value || "");

/*Returns the first validation message, or "" when the form is valid.*/
export const getReceiptValidationError = (formData, hasPdf) => {
  if (!hasPdf) {
    return ERRORS.RECEIPT.UPLOAD_PDF_REQUIRED;
  }
  if (formData.letterDate && formData.diaryDate && formData.letterDate > formData.diaryDate) {
    return ERRORS.RECEIPT.LETTER_DATE_GT_DIARY;
  }
  if (formData.receivedDate && formData.letterDate && formData.receivedDate < formData.letterDate) {
    return ERRORS.RECEIPT.RECEIVED_DATE_LT_LETTER;
  }
  if (formData.receivedDate && formData.diaryDate && formData.receivedDate > formData.diaryDate) {
    return ERRORS.RECEIPT.RECEIVED_DATE_GT_DIARY;
  }
  if (!formData.deliveryMode) {
    return ERRORS.RECEIPT.SELECT_DELIVERY_MODE;
  }
  if (!formData.language) {
    return ERRORS.RECEIPT.SELECT_LANGUAGE;
  }
  if (!formData.subject.trim()) {
    return ERRORS.RECEIPT.ENTER_SUBJECT;
  }
  if (!formData.ministry) {
    return ERRORS.RECEIPT.SELECT_MINISTRY;
  }
  if (!formData.department) {
    return ERRORS.RECEIPT.SELECT_DEPARTMENT;
  }
  if (!formData.organisation) {
    return ERRORS.RECEIPT.SELECT_ORGANISATION;
  }
  if (!formData.mainCategory) {
    return ERRORS.RECEIPT.SELECT_MAIN_CATEGORY;
  }
  if (!formData.subCategory) {
    return ERRORS.RECEIPT.SELECT_SUB_CATEGORY;
  }
  return "";
};

/*Builds the request body for the generate API.*/
const buildGenerateReceiptPayload = (formData, labels, tempPdfId) => ({
  letterRefNo: formData.letterRefNo.trim(),
  letterDate: formatDateForReceiptApi(formData.letterDate),
  diaryDate: formatDateForReceiptApi(formData.diaryDate),
  receivedDate: formatDateForReceiptApi(formData.receivedDate),
  deliverMode: Number(formData.deliveryMode),
  deliveryModeName: labels.deliveryMode,
  modeNo: formData.modeNumber.trim(),
  subject: formData.subject.trim(),
  mainCategory: Number(formData.mainCategory),
  mainCategoryName: labels.mainCategory,
  subCategory: Number(formData.subCategory),
  subCategoryName: labels.subCategory,
  language: Number(formData.language),
  languageName: labels.language,
  remarks: formData.remarks.trim(),
  externalAddress: Boolean(formData.externalAddress),
  ministry: Number(formData.ministry),
  ministryName: labels.ministry,
  department: Number(formData.department),
  departmentName: labels.department,
  organisation: Number(formData.organisation),
  organisationName: labels.organisation,
  organisationText: labels.organisation,
  name: formData.name.trim(),
  designation: formData.designation.trim(),
  address: formData.externalAddress ? formData.address.trim() : "",
  pdf: tempPdfId,
});
/* Turns the generate API response into the receipt shape used by the list and send pages.*/
const mapGeneratedReceipt = (response, formData, organisationLabel) => {
  const responseData = response?.data ?? {};
  const receiptId = responseData.receiptId || "";
  const encReceiptId = responseData.enc_receiptId || "";
  const documentNumber = responseData.documentNumber || "";
  const compNoMatch = String(documentNumber).match(/^(\d+)\//);

  return {
    id: encReceiptId || receiptId,
    documentId: receiptId,
    receiptId,
    encryptedDocumentId: encReceiptId,
    compNo: compNoMatch ? compNoMatch[1] : "",
    documentNo: documentNumber || receiptId,
    receiptNo: receiptId || documentNumber,
    subject: formData.subject.trim(),
    sender: organisationLabel,
    remarks: formData.remarks.trim(),
  };
};

/*Handles validation and the three submit actions: Generate, Generate & Send, and Generate & Copy. */
const useReceiptSubmit = ({
  formData,
  pdfUpload,
  feedback,
  masterData,
  departmentOptions,
  subCategoryOptions,
}) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { pdfFile, ensureUploadedPdfId, setUploadedPdfId, setUploadState } = pdfUpload;
  const { setSubmitError, setSubmitSuccess, showSubmitError, showSubmitSuccess } = feedback;

  const validate = () => {
    const message = getReceiptValidationError(formData, Boolean(pdfFile));
    if (message) {
      showSubmitError(message);
      return false;
    }
    setSubmitError("");
    return true;
  };

  const submitReceipt = async () => {
    const tempPdfId = await ensureUploadedPdfId();

    const labels = {
      deliveryMode: findOptionLabel(masterData.deliveryModes, formData.deliveryMode),
      language: findOptionLabel(masterData.languages, formData.language),
      ministry: findOptionLabel(masterData.ministries, formData.ministry),
      department: findOptionLabel(departmentOptions, formData.department),
      organisation: findOptionLabel(masterData.organisations, formData.organisation),
      mainCategory: findOptionLabel(masterData.mainCategories, formData.mainCategory),
      subCategory: findOptionLabel(subCategoryOptions, formData.subCategory),
    };

    const response = await generateReceiptApi(
      buildGenerateReceiptPayload(formData, labels, tempPdfId)
    );
    if (response?.success === false) {
      throw new Error(response?.message || ERRORS.RECEIPT.GENERATE_FAILED);
    }

    return mapGeneratedReceipt(response, formData, labels.organisation);
  };

  const handleSubmitError = (error) => {
    if ((error?.response?.status ?? 0) >= 500 && pdfFile) {
      // Clear the temp PDF ID so a retry re-uploads cleanly.
      setUploadedPdfId("");
      setUploadState({ status: "info", message: HINTS.RECEIPT.UPLOAD_RETAINED_RETRY });
    }
    showSubmitError(extractApiErrorMessage(error, ERRORS.RECEIPT.GENERATE_FAILED));
  };

  /* Shared wrapper: validates, runs the submit, then calls onSuccess with the receipt */
  const runSubmit = async (onSuccess) => {
    if (isSubmitting || !validate()) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError("");
    setSubmitSuccess("");
    try {
      const receipt = await submitReceipt();
      await onSuccess(receipt);
    } catch (error) {
      handleSubmitError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerate = () =>
    runSubmit(() => {
      navigate("/receipts/created");
    });

  const handleGenerateAndSend = () =>
    runSubmit((receipt) => {
      navigate("/receipts/send", {
        state: { receipts: [receipt] },
      });
    });
  const handleGenerateAndCopy = () =>
    runSubmit((receipt) => {
      // Clear the consumed temp PDF ID so the next copy re-uploads cleanly.
      setUploadedPdfId("");
      setUploadState({ status: "idle", message: HINTS.RECEIPT.PDF_RETAINED_COPY });
      showSubmitSuccess(
        HINTS.RECEIPT.GENERATED_COPY_SUCCESS(receipt.receiptNo || receipt.receiptId)
      );
    });
  return {
    isSubmitting,
    handleGenerate,
    handleGenerateAndSend,
    handleGenerateAndCopy,
  };
};
export default useReceiptSubmit;