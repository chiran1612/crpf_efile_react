import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS, HINTS } from "../../../constants/messages";
import { extractApiErrorMessage } from "../../receipts/api/receiptApi";
import {
  EMPTY_SEARCH_STATE,
  INITIAL_FILE_SEARCH,
  INITIAL_RECEIPT_SEARCH,
  buildFileRequestKey,
  buildReceiptRequestKey,
  paginateRows,
  prepareFileCriteria,
  prepareReceiptCriteria,
  pullUpFile,
  searchFiles,
  searchReceipts,
  validatePullUp,
   validatePullback,
} from "../services/advanceSearchService";

/* ---------- FILE SEARCH ---------- */
const useFileSearch = ({ showAlert }) => {
  const drawRef = useRef(0);
  const [search, setSearch] = useState(INITIAL_FILE_SEARCH);
  const [applied, setApplied] = useState(null);
  const [tick, setTick] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [apiState, setApiState] = useState(EMPTY_SEARCH_STATE);

  const requestKey = buildFileRequestKey(applied, tick);
  const hasCurrentState = Boolean(requestKey) && apiState.key === requestKey;
  const isLoading = Boolean(requestKey) && !hasCurrentState;
  const error = hasCurrentState ? apiState.error : "";
  const results = useMemo(
    () => (hasCurrentState ? apiState.rows : []),
    [hasCurrentState, apiState.rows],
  );

  useEffect(() => {
    if (!requestKey || !applied) {
      return;
    }
    let cancelled = false;
    drawRef.current += 1;

    searchFiles(applied, drawRef.current)
      .then(({ rows }) => {
        if (!cancelled) {
          setApiState({ key: requestKey, rows, total: rows.length, error: "" });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setApiState({
            key: requestKey,
            rows: [],
            total: 0,
            error: extractApiErrorMessage(err, ERRORS.SEARCH.FILE_SEARCH_SERVER_ERROR),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, applied]);

  const { safePage, pageRows } = paginateRows(results, page, pageSize);

  const updateField = (field, value) =>
    setSearch((previous) => ({ ...previous, [field]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const { criteria, error: validationError } = prepareFileCriteria(search);
    if (validationError) {
      showAlert(validationError, "warning");
      return;
    }
    setApplied(criteria);
    setPage(1);
    setSelectedId(null);
    setTick((value) => value + 1);
  };

  const reset = () => {
    setSearch(INITIAL_FILE_SEARCH);
    setApplied(null);
    setPage(1);
    setSelectedId(null);
  };

  const refresh = () => {
    if (applied) {
      setTick((value) => value + 1);
    }
  };

  const changePageSize = (size) => {
    setPageSize(Number(size));
    setPage(1);
  };

  return {
    search,
    isLoading,
    error,
    results,
    pageRows,
    page: safePage,
    pageSize,
    total: results.length,
    hasSearched: Boolean(applied),
    selectedId,
    setSelectedId,
    clearSelection: () => setSelectedId(null),
    setPage,
    changePageSize,
    updateField,
    handleSubmit,
    reset,
    retry: () => setTick((value) => value + 1),
    refresh,
  };
};

/* ---------- RECEIPT SEARCH ---------- */
const useReceiptSearch = ({ showAlert }) => {
  const drawRef = useRef(0);
  const [search, setSearch] = useState(INITIAL_RECEIPT_SEARCH);
  const [applied, setApplied] = useState(null);
  const [tick, setTick] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [apiState, setApiState] = useState(EMPTY_SEARCH_STATE);

  const requestKey = buildReceiptRequestKey(applied, page, pageSize, tick);
  const hasCurrentState = Boolean(requestKey) && apiState.key === requestKey;
  const isLoading = Boolean(requestKey) && !hasCurrentState;
  const error = hasCurrentState ? apiState.error : "";
  const rows = useMemo(
    () => (hasCurrentState ? apiState.rows : []),
    [hasCurrentState, apiState.rows],
  );
  const total = hasCurrentState ? apiState.total : 0;

  useEffect(() => {
    if (!requestKey || !applied) {
      return;
    }
    let cancelled = false;
    drawRef.current += 1;

    searchReceipts(applied, { page, pageSize, draw: drawRef.current })
      .then(({ rows: found, recordsFiltered }) => {
        if (!cancelled) {
          setApiState({ key: requestKey, rows: found, total: recordsFiltered, error: "" });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setApiState({
            key: requestKey,
            rows: [],
            total: 0,
            error: extractApiErrorMessage(err, ERRORS.SEARCH.RECEIPT_SEARCH_SERVER_ERROR),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, applied, page, pageSize]);

  const updateField = (field, value) =>
    setSearch((previous) => ({ ...previous, [field]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const { criteria, error: validationError } = prepareReceiptCriteria(search);
    if (validationError) {
      showAlert(validationError, "warning");
      return;
    }
    setApplied(criteria);
    setPage(1);
    setSelectedId(null);
    setTick((value) => value + 1);
  };

  const reset = () => {
    setSearch(INITIAL_RECEIPT_SEARCH);
    setApplied(null);
    setPage(1);
    setSelectedId(null);
  };

  const changePageSize = (size) => {
    setPageSize(Number(size));
    setPage(1);
  };

  return {
    search,
    isLoading,
    error,
    rows,
    total,
    page,
    pageSize,
    hasSearched: Boolean(applied),
    selectedId,
    setSelectedId,
    setPage,
    changePageSize,
    updateField,
    handleSubmit,
    reset,
    retry: () => setTick((value) => value + 1),
  };
};

/* ---------- PULL UP ---------- */
const usePullUp = ({ fileSearch, showAlert }) => {
  const [isValidating, setIsValidating] = useState(false);
  const [dialog, setDialog] = useState(null); 
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [isPulling, setIsPulling] = useState(false);

  const handlePullUp = async () => {
    if (isValidating) {
      return;
    }
    if (fileSearch.selectedId === null) {
      showAlert(ERRORS.SEARCH.SELECT_FILE_TO_PULL_UP, "info");
      return;
    }
    const file = fileSearch.results.find((row) => row.id === fileSearch.selectedId);
    if (!file || !file.documentId) {
      showAlert(ERRORS.SEARCH.SELECTED_FILE_UNAVAILABLE, "warning");
      return;
    }

    setIsValidating(true);
    try {
      const result = await validatePullUp(file);
      if (!result.allowed) {
        showAlert(result.message, "warning");
        return;
      }
      setRemarks("");
      setError("");
      setDialog({ file, validation: result.validation });
    } catch (err) {
      showAlert(extractApiErrorMessage(err, ERRORS.SEARCH.VALIDATE_PULL_UP_FAILED), "error");
    } finally {
      setIsValidating(false);
    }
  };

  const closeDialog = () => {
    if (!isPulling) {
      setDialog(null);
      setError("");
    }
  };

  const changeRemarks = (value) => {
    setRemarks(value);
    if (error) {
      setError("");
    }
  };

  const confirm = async () => {
    if (!dialog || isPulling) {
      return;
    }
    if (!remarks.trim()) {
      setError(ERRORS.COMMON.ENTER_REMARKS);
      return;
    }
    setIsPulling(true);
    setError("");
    try {
      await pullUpFile({ file: dialog.file, validation: dialog.validation, remarks });
      setDialog(null);
      setRemarks("");
      fileSearch.clearSelection();
      showAlert(HINTS.SEARCH.PULL_UP_SUCCESS, "success");
      fileSearch.refresh();
    } catch (err) {
      setError(extractApiErrorMessage(err, ERRORS.SEARCH.UNABLE_TO_PULL_FILE));
    } finally {
      setIsPulling(false);
    }
  };

  return {
    isValidating,
    isPulling,
    isOpen: Boolean(dialog),
    target: dialog
      ? {
          fileLabel: dialog.file.documentNumber || dialog.file.fileNo,
          subject: dialog.file.subject || "—",
        }
      : null,
    remarks,
    error,
    handlePullUp,
    closeDialog,
    changeRemarks,
    confirm,
  };
};
/*--------------------------------- PULL BACK --------------------*/


export const usePullBack = ({ selected, showAlert,setPullbackOpen, }) => {
  //console.log("usePullBack showAlert:", typeof showAlert);
  const [isValidating, setIsValidating] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [isPulling, setIsPulling] = useState(false);

  const handlePullBack = async () => {
    if (isValidating) return;

    if (!selected.length) {
      //console.log("usePullBack showAlert:", typeof showAlert);
      showAlert(ERRORS.SEARCH.SELECT_FILE_TO_PULL_BACK, "info");
      return;
    }

    const file = selected[0];
     //console.log("SELECTED FILE FOR API:", file);
    setIsValidating(true);

    try {
      const result = await validatePullback(file);

      if (!result.allowed) {
        showAlert(result.message, "warning");
        return;
      }

      setRemarks("");
      setError("");

      setPullbackOpen(true);

    } catch (err) {
      showAlert(
        extractApiErrorMessage(err, ERRORS.SEARCH.VALIDATE_PULL_BACK_FAILED),
        "error"
      );
    } finally {
      setIsValidating(false);
    }
  };

  return {
    isValidating,
    isPulling,
    isOpen: Boolean(dialog),
    remarks,
    error,
    handlePullBack,
  };
};
/* ---------- PAGE HOOK ---------- */
const useAdvanceSearch = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("file");
  const [alert, setAlert] = useState(null); // { message, severity }

  const showAlert = (message, severity) => setAlert({ message, severity });
  const closeAlert = (_, reason) => {
    if (reason !== "clickaway") {
      setAlert(null);
    }
  };

  const file = useFileSearch({ showAlert });
  const receipt = useReceiptSearch({ showAlert });
  const pullUp = usePullUp({ fileSearch: file, showAlert });

  const openReceipt = (row) => {
    const targetId = row.encryptedDocumentId || row.documentId;
    if (targetId) {
      navigate(`/receipts/view/${encodeURIComponent(targetId)}`);
    }
  };
  const openFile = (row) => {
    const targetId = row.encryptedDocumentId || row.documentId;
    if (targetId) {
      navigate(`/files/view/${encodeURIComponent(targetId)}`);
    }
  };

  return {
    activeTab,
    setActiveTab,
    alert,
    closeAlert,
    file,
    receipt,
    pullUp,
    openReceipt,
    openFile,
  };
};

export default useAdvanceSearch;