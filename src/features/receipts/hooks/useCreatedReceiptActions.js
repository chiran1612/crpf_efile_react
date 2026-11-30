import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { closeReceiptsApi, extractApiErrorMessage } from "../api/receiptApi";
const SELECT_WARNING = "Please select at least one receipt.";
/**
 * Action-bar behavior for created receipts: Put in File, Send, and Close.
 * @param selectedReceipts  receipts currently selected (full row objects)
 * @param clearSelection    clears the row selection
 * @param resetPage         returns the table to page 1
 */
const useCreatedReceiptActions = ({ selectedReceipts, clearSelection, resetPage }) => {
  const navigate = useNavigate();

  const [actionWarning, setActionWarning] = useState("");
  const [closeError, setCloseError] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const [putInFileOpen, setPutInFileOpen] = useState(false);
  const [closedReceiptOpen, setClosedReceiptOpen] = useState(false);

  const clearWarning = () => setActionWarning("");

  const resetFeedback = () => {
    setActionWarning("");
    setCloseError("");
  };
  /* PUT IN FILE */
  const handlePutInFile = () => {
    if (selectedReceipts.length === 0) {
      setActionWarning(SELECT_WARNING);
      return;
    }
    setActionWarning("");
    setPutInFileOpen(true);
  };

  const handlePutInFileClose = () => setPutInFileOpen(false);

  const handlePutInFileSuccess = (_response, selectedFile) => {
    const count = selectedReceipts.length;
    const targetFileId =
      selectedFile?.encryptedDocumentId || selectedFile?.documentId || selectedFile?.id;
    const targetFileNo = selectedFile?.documentNumber || selectedFile?.fileNo || "";

    setPutInFileOpen(false);
    clearSelection();
    resetPage();

    if (targetFileId) {
      navigate(`/files/view/${encodeURIComponent(targetFileId)}`, {
        state: {
          notice: targetFileNo
            ? `${count} receipt(s) added to file ${targetFileNo} successfully.`
            : `${count} receipt(s) added to file successfully.`,
        },
      });
    }
  };
  /* SEND */
  const handleSend = () => {
    if (selectedReceipts.length === 0) {
      setActionWarning(SELECT_WARNING);
      return;
    }
    setActionWarning("");
    navigate("/receipts/send", {
      state: { receipts: selectedReceipts },
    });
  };
  /* CLOSED */
  const handleOpenClosed = () => {
    if (selectedReceipts.length === 0) {
      setActionWarning(SELECT_WARNING);
      return;
    }
    setActionWarning("");
    setCloseError("");
    setClosedReceiptOpen(true);
  };

  const handleCloseDialog = () => {
    if (isClosing) {
      return;
    }
    setCloseError("");
    setClosedReceiptOpen(false);
  };

  const handleConfirmClosed = async (data) => {
    if (selectedReceipts.length === 0 || isClosing) {
      return;
    }
    setIsClosing(true);
    setCloseError("");
    try {
      const closeRemarks = data.reason
        ? data.remarks
          ? `${data.reason}: ${data.remarks}`
          : data.reason
        : data.remarks || "";

      const closeItems = selectedReceipts.map((receipt) => ({
        documentId: receipt.encryptedDocumentId || receipt.documentId,
        remarks: closeRemarks,
      }));

      const response = await closeReceiptsApi(closeItems);
      if (response?.success === false) {
        setCloseError(response?.message || "Failed to close selected receipt(s).");
        return;
      }

      setClosedReceiptOpen(false);
      clearSelection();
      resetPage();
      navigate("/receipts/closed");
    } catch (error) {
      setCloseError(
        extractApiErrorMessage(error, "Unable to close selected receipt(s) on server.")
      );
    } finally {
      setIsClosing(false);
    }
  };
  return {
    actionWarning,
    clearWarning,
    closeError,
    isClosing,
    putInFileOpen,
    closedReceiptOpen,
    resetFeedback,
    handlePutInFile,
    handlePutInFileClose,
    handlePutInFileSuccess,
    handleSend,
    handleOpenClosed,
    handleCloseDialog,
    handleConfirmClosed,
  };
};
export default useCreatedReceiptActions;