import { useEffect, useRef, useState } from "react";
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
      setUploadState({ status: "error", message: "Please upload PDF file only." });
      setSubmitError("Please upload PDF file only.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PDF_SIZE_BYTES) {
      setUploadState({ status: "error", message: "PDF size must be 5 MB or less." });
      setSubmitError("PDF size must be 5 MB or less.");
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
    setUploadState({ status: "uploading", message: "Uploading PDF..." });
    try {
      const { docId } = await uploadReceiptPdfApi(file, RECEIPT_PDF_DOCUMENT_TYPE);
      if (latestUploadIdRef.current !== uploadToken) {
        return;
      }
      if (!docId) {
        setUploadedPdfId("");
        setUploadState({ status: "error", message: "Upload succeeded without document ID." });
        showSubmitError("Upload succeeded without document ID.");
        return;
      }
      setUploadedPdfId(docId);
      setUploadState({ status: "uploaded", message: "" });
    } catch (error) {
      if (latestUploadIdRef.current !== uploadToken) {
        return;
      }
      setUploadedPdfId("");
      const message = extractApiErrorMessage(error, "PDF upload failed");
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
    setUploadState({ status: "uploading", message: "Uploading PDF..." });
    const { docId } = await uploadReceiptPdfApi(pdfFile, RECEIPT_PDF_DOCUMENT_TYPE);
    if (!docId) {
      throw new Error("PDF upload did not return a temporary document ID.");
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