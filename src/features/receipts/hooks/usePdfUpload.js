import { useEffect, useRef, useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { extractApiErrorMessage, uploadReceiptPdfApi } from "../api/receiptApi";
const RECEIPT_PDF_DOCUMENT_TYPE = 2;
const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024;

const usePdfUpload = ({ feedback }) => {
  const { setSubmitError, setSubmitSuccess, showSubmitError } = feedback;
  const latestUploadIdRef = useRef(0);
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [uploadedPdfId, setUploadedPdfId] = useState("");
  const [uploadState, setUploadState] = useState({ status: "idle", message: "" });
  // Release the object URL when it changes or the page unmounts.
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);
  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setUploadState({ status: "error", message: ERRORS.RECEIPT.PDF_ONLY });
      setSubmitError(ERRORS.RECEIPT.PDF_ONLY);
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PDF_SIZE_BYTES) {
      setUploadState({ status: "error", message: ERRORS.RECEIPT.PDF_MAX_SIZE_5MB });
      setSubmitError(ERRORS.RECEIPT.PDF_MAX_SIZE_5MB);
      event.target.value = "";
      return;
    }
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
    }
    const newPdfUrl = URL.createObjectURL(file);
    const uploadToken = latestUploadIdRef.current + 1;
    latestUploadIdRef.current = uploadToken;
    setPdfFile(file);
    setPdfUrl(newPdfUrl);
    setUploadedPdfId("");
    setSubmitError("");
    setSubmitSuccess("");
    setUploadState({ status: "uploading", message: HINTS.RECEIPT.UPLOADING_PDF });
    try {
      const { docId } = await uploadReceiptPdfApi(file, RECEIPT_PDF_DOCUMENT_TYPE);
      if (latestUploadIdRef.current !== uploadToken) {
        return;
      }
      if (!docId) {
        setUploadedPdfId("");
        setUploadState({ status: "error", message: ERRORS.RECEIPT.PDF_UPLOAD_NO_DOC_ID });
        showSubmitError(ERRORS.RECEIPT.PDF_UPLOAD_NO_DOC_ID);
        return;
      }
      setUploadedPdfId(docId);
      setUploadState({ status: "uploaded", message: "" });
    } catch (error) {
      if (latestUploadIdRef.current !== uploadToken) {
        return;
      }
      setUploadedPdfId("");
      const message = extractApiErrorMessage(error, ERRORS.RECEIPT.PDF_UPLOAD_FAILED);
      setUploadState({ status: "error", message });
      showSubmitError(message);
    }
  };
  /* Returns the temp document ID, uploading the file first if needed. Used during submit so a failed earlier upload is retried.*/
  const ensureUploadedPdfId = async () => {
    if (uploadedPdfId) {
      return uploadedPdfId;
    }
    if (!pdfFile) {
      return "";
    }
    setUploadState({ status: "uploading", message: HINTS.RECEIPT.UPLOADING_PDF });
    const { docId } = await uploadReceiptPdfApi(pdfFile, RECEIPT_PDF_DOCUMENT_TYPE);
    if (!docId) {
      throw new Error(ERRORS.RECEIPT.PDF_UPLOAD_NO_TEMP_ID);
    }
    setUploadedPdfId(docId);
    setUploadState({ status: "uploaded", message: "" });
    return docId;
  };
  return {
    pdfFile,
    pdfUrl,
    uploadedPdfId,
    setUploadedPdfId,
    uploadState,
    setUploadState,
    isUploading: uploadState.status === "uploading",
    handleFileChange,
    ensureUploadedPdfId,
  };
};
export default usePdfUpload;