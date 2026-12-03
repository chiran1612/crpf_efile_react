import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS } from "../../../constants/messages";
import {
  closeReceiptsApi,
  extractApiErrorMessage,
  normalizeViewReceiptData,
  viewReceiptApi,
} from "../api/receiptApi";

/**
 * Loads one receipt for the View page and handles Send, Movement,
 * Close, Retry, and Back actions.
 *
 * @param rawId  the `id` route param, possibly URL-encoded
 */
const useReceiptView = (rawId) => {
  const navigate = useNavigate();

  /* =====================================================
     ROUTE ID
  ===================================================== */
  const routeId = useMemo(() => {
    if (!rawId) {
      return "";
    }
    try {
      return decodeURIComponent(rawId);
    } catch {
      return rawId;
    }
  }, [rawId]);

  /* =====================================================
     FETCH
  ===================================================== */
  const [apiState, setApiState] = useState({ key: "", data: null, error: "" });
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = routeId ? `${routeId}::${reloadTick}` : "";
  const hasCurrentState = Boolean(requestKey) && apiState.key === requestKey;
  const isLoading = Boolean(requestKey) && !hasCurrentState;
  const receipt = hasCurrentState ? apiState.data : null;
  const apiError = hasCurrentState ? apiState.error : "";

  useEffect(() => {
    if (!requestKey || !routeId) {
      return;
    }
    let cancelled = false;

    const failWith = (message) =>
      setApiState({ key: requestKey, data: null, error: message });

    viewReceiptApi(routeId)
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          failWith(response?.message || ERRORS.RECEIPT.FETCH_VIEW_FAILED);
          return;
        }
        const normalized = normalizeViewReceiptData(response, routeId);
        if (!normalized) {
          failWith(ERRORS.RECEIPT.NOT_FOUND_IN_RESPONSE);
          return;
        }
        setApiState({ key: requestKey, data: normalized, error: "" });
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        failWith(extractApiErrorMessage(error, ERRORS.RECEIPT.FETCH_VIEW_FAILED));
      });

    return () => {
      cancelled = true;
    };
  }, [routeId, requestKey]);

  // Release the PDF blob URL when it changes or the page unmounts.
  useEffect(() => {
    const blobUrl = apiState.data?.pdfUrl;
    return () => {
      if (blobUrl && blobUrl.startsWith("blob:")) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [apiState.data?.pdfUrl]);

  /* =====================================================
     CLOSE DIALOG
  ===================================================== */
  const [closedReceiptOpen, setClosedReceiptOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [closeError, setCloseError] = useState("");

  // Shape the dialog expects for its selectedReceipts prop.
  const closeDialogReceipts = useMemo(
    () =>
      receipt
        ? [
            {
              id: receipt.id || routeId,
              documentId: receipt.documentId || receipt.receiptId,
              encryptedDocumentId: receipt.encryptedDocumentId || routeId,
              compNo: receipt.compNo,
              receiptNo: receipt.receiptNo,
              subject: receipt.subject,
            },
          ]
        : [],
    [receipt, routeId]
  );

  const openClose = () => {
    if (!receipt) {
      return;
    }
    setCloseError("");
    setClosedReceiptOpen(true);
  };

  const closeClose = () => {
    if (isClosing) {
      return;
    }
    setCloseError("");
    setClosedReceiptOpen(false);
  };

  const confirmClose = async (data) => {
    if (!receipt || isClosing) {
      return;
    }
    setIsClosing(true);
    setCloseError("");
    try {
      const documentId = receipt.encryptedDocumentId || receipt.documentId || routeId;
      const response = await closeReceiptsApi([
        { documentId, remarks: data.remarks || "" },
      ]);
      if (response?.success === false) {
        setCloseError(response?.message || ERRORS.RECEIPT.CLOSE_FAILED);
        return;
      }
      setClosedReceiptOpen(false);
      navigate("/receipts/closed");
    } catch (error) {
      setCloseError(extractApiErrorMessage(error, ERRORS.RECEIPT.CLOSE_SERVER_ERROR));
    } finally {
      setIsClosing(false);
    }
  };

  /* =====================================================
     NAVIGATION
  ===================================================== */
  const goSend = () => {
    if (!receipt) {
      return;
    }
    navigate("/receipts/send", {
      state: {
        receipts: [
          {
            id: receipt.encryptedDocumentId || receipt.id || routeId,
            documentId: receipt.documentId || receipt.receiptId || "",
            encryptedDocumentId: receipt.encryptedDocumentId || routeId,
            compNo: receipt.compNo,
            documentNo: receipt.documentNo || receipt.receiptNo,
            receiptNo: receipt.receiptNo,
            refNo: receipt.refNo || "",
            category: receipt.categoryCode || "",
            subCategory: receipt.subCategoryCode || "",
            subject: receipt.subject,
            priority: receipt.priority || "",
            sender: receipt.contactDetails.organisation,
            sentBy: "",
            sentOn: "",
            readOn: "",
            dueOn: "",
            remarks: receipt.categoryDetails.remarks,
          },
        ],
      },
    });
  };

  const goMovement = () => {
    if (!receipt) {
      return;
    }
    const targetId = receipt.encryptedDocumentId || receipt.id || routeId;
    navigate(`/receipts/view/${encodeURIComponent(targetId)}/movement`);
  };

  const goBack = () => navigate(-1);

  const reload = () => setReloadTick((tick) => tick + 1);

  return {
    routeId,
    receipt,
    isLoading,
    apiError,
    reload,
    goBack,

    goSend,
    goMovement,

    closedReceiptOpen,
    isClosing,
    closeError,
    closeDialogReceipts,
    openClose,
    closeClose,
    confirmClose,
  };
};

export default useReceiptView;