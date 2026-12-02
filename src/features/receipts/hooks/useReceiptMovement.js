import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS } from "../../../constants/messages";
import {
  extractApiErrorMessage,
  getMovementHistoryApi,
  normalizeMovementHistoryData,
} from "../api/receiptApi";
import useClosedReceiptPaging from "./useClosedReceiptPaging";

/**
 * Loads the movement history for one receipt and handles client-side
 * search, paging, refresh, and back navigation.
 *
 * @param rawId  the `id` route param, possibly URL-encoded
 */
const useReceiptMovement = (rawId) => {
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
     SEARCH & PAGING
  ===================================================== */
  const [search, setSearch] = useState("");
  const { currentPage, setCurrentPage, rowsPerPage, changeRowsPerPage } =
    useClosedReceiptPaging();

  /* =====================================================
     FETCH
  ===================================================== */
  const [reloadTick, setReloadTick] = useState(0);
  const [apiState, setApiState] = useState({
    key: "",
    rows: [],
    error: "",
  });

  const requestKey = routeId ? `${routeId}::${reloadTick}` : "";
  const hasCurrentState = Boolean(requestKey) && apiState.key === requestKey;
  const isLoading = Boolean(requestKey) && !hasCurrentState;
  const apiError = hasCurrentState ? apiState.error : "";

  useEffect(() => {
    if (!requestKey || !routeId) {
      return;
    }
    let cancelled = false;

    const failWith = (message) =>
      setApiState({ key: requestKey, rows: [], error: message });

    getMovementHistoryApi(routeId)
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          failWith(response?.message || ERRORS.RECEIPT.MOVEMENT_LOAD_FAILED);
          return;
        }
        setApiState({
          key: requestKey,
          rows: normalizeMovementHistoryData(response),
          error: "",
        });
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        failWith(extractApiErrorMessage(error, ERRORS.RECEIPT.MOVEMENT_FETCH_FAILED));
      });

    return () => {
      cancelled = true;
    };
  }, [routeId, requestKey]);

  const movements = useMemo(
    () => (hasCurrentState ? apiState.rows : []),
    [hasCurrentState, apiState.rows]
  );

  /* =====================================================
     CLIENT-SIDE SEARCH & PAGINATION
  ===================================================== */
  const filteredRows = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) {
      return movements;
    }
    return movements.filter((item) =>
      Object.values(item).some((field) =>
        String(field ?? "").toLowerCase().includes(value)
      )
    );
  }, [search, movements]);

  const totalRecords = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const paginatedData = filteredRows.slice(startIndex, endIndex);
  const showingFrom = totalRecords === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(endIndex, totalRecords);

  /* =====================================================
     ACTIONS
  ===================================================== */
  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const reload = () => setReloadTick((tick) => tick + 1);

  const goBack = () => navigate(-1);

  return {
    routeId,
    search,
    handleSearchChange,
    isLoading,
    apiError,
    reload,
    goBack,
    paginatedData,
    totalRecords,
    totalPages,
    safePage,
    showingFrom,
    showingTo,
    rowsPerPage,
    changeRowsPerPage,
    changePage: setCurrentPage,
  };
};

export default useReceiptMovement;