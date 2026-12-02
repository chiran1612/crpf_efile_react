import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS } from "../../../constants/messages";
import { getUserContext } from "../../../api/httpClient";
import {
  extractApiErrorMessage,
  getSentReceiptsApi,
  normalizeSentReceiptsData,
} from "../api/receiptApi";
import { emptySentReceiptFilters } from "../components/ReceiptSentFilterDialog";
import useDebouncedValue from "./useDebouncedValue";
import useClosedReceiptPaging, { buildPageView } from "./useClosedReceiptPaging";
import useRowSelection from "./useRowSelection";

const DEFAULT_ORDER = "mov.sent_on";
const DEFAULT_ORDER_DIR = "DESC";

// Fields matched by "contains", case-insensitive.
const TEXT_FIELDS = ["compNo", "documentNo", "receiptNo", "subject", "sentTo"];

const containsIgnoreCase = (value, filter) =>
  String(value ?? "").toLowerCase().includes(filter.toLowerCase());

/**
 * All data, state, and actions for the Sent Receipts page.
 */
const useReceiptSent = () => {
  const navigate = useNavigate();

  /* =====================================================
     SEARCH & PAGING
  ===================================================== */
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const { currentPage, setCurrentPage, rowsPerPage, changeRowsPerPage } =
    useClosedReceiptPaging();

  /* =====================================================
     FETCH
  ===================================================== */
  const drawCounterRef = useRef(0);
  const [reloadTick, setReloadTick] = useState(0);
  const [apiState, setApiState] = useState({
    key: "",
    rows: [],
    recordsTotal: 0,
    recordsFiltered: 0,
    error: "",
  });

  const requestKey = `${currentPage}::${rowsPerPage}::${debouncedSearch}::${reloadTick}`;
  const hasCurrentState = apiState.key === requestKey;
  const isLoading = !hasCurrentState;
  const apiError = hasCurrentState ? apiState.error : "";

  useEffect(() => {
    let cancelled = false;
    drawCounterRef.current += 1;
    const draw = drawCounterRef.current;
    const userContext = getUserContext();
    const start = (currentPage - 1) * rowsPerPage;

    const failWith = (message) =>
      setApiState({
        key: requestKey,
        rows: [],
        recordsTotal: 0,
        recordsFiltered: 0,
        error: message,
      });

    getSentReceiptsApi({
      postId: userContext.posts,
      start,
      length: rowsPerPage,
      draw,
      search: debouncedSearch,
      order: DEFAULT_ORDER,
      orderDir: DEFAULT_ORDER_DIR,
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          failWith(response?.message || ERRORS.RECEIPT.FETCH_SENT_FAILED);
          return;
        }
        const normalized = normalizeSentReceiptsData(response);
        setApiState({
          key: requestKey,
          rows: normalized.rows,
          recordsTotal: normalized.recordsTotal,
          recordsFiltered: normalized.recordsFiltered,
          error: "",
        });
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        failWith(extractApiErrorMessage(error, ERRORS.RECEIPT.FETCH_SENT_SERVER_ERROR));
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, rowsPerPage, debouncedSearch, requestKey]);

  const sourceRows = apiState.rows;

  /* =====================================================
     COLUMN FILTERS (applied to the loaded page)
  ===================================================== */
  const [filters, setFilters] = useState(emptySentReceiptFilters);
  const hasActiveFilters = Object.values(filters).some((value) => value !== "");

  const filteredRows = useMemo(() => {
    return sourceRows.filter((item) => {
      const matchesText = TEXT_FIELDS.every(
        (field) => !filters[field] || containsIgnoreCase(item[field], filters[field])
      );
      const matchesPriority =
        !filters.priority ||
        String(item.priority ?? "").trim().toLowerCase() ===
          filters.priority.trim().toLowerCase();

      return matchesText && matchesPriority;
    });
  }, [sourceRows, filters]);

  /* =====================================================
     PAGE VIEW & SELECTION
  ===================================================== */
  const usesServerPaging = !apiError && !hasActiveFilters && hasCurrentState;

  const { totalRecords, totalPages, safePage, paginatedData, showingFrom, showingTo } =
    buildPageView({
      filteredRows,
      hasActiveFilters,
      usesServerPaging,
      serverTotal: apiState.recordsFiltered,
      currentPage,
      rowsPerPage,
    });

  const { selectedIds, allSelected, toggleRow, toggleAllOnPage, clearSelection } =
    useRowSelection(paginatedData);

  /* =====================================================
     USER ACTIONS
  ===================================================== */
  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const applyFilters = (next) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters(emptySentReceiptFilters);
    setCurrentPage(1);
  };

  // Refresh button: clears search, filters, and selection, then reloads.
  const reset = () => {
    setSearch("");
    setFilters(emptySentReceiptFilters);
    clearSelection();
    setCurrentPage(1);
    setReloadTick((tick) => tick + 1);
  };

  const viewReceipt = (row) => {
    const targetId = row?.encryptedDocumentId || row?.id || row;
    navigate(`/receipts/view/${encodeURIComponent(targetId)}`);
  };

  return {
    // search and paging
    search,
    handleSearchChange,
    currentPage: safePage,
    changePage: setCurrentPage,
    rowsPerPage,
    changeRowsPerPage,
    totalRecords,
    totalPages,
    showingFrom,
    showingTo,

    // data status
    isLoading,
    apiError,
    reload: () => setReloadTick((tick) => tick + 1),
    reset,

    // filters
    filters,
    hasActiveFilters,
    applyFilters,
    resetFilters,

    // rows and selection
    paginatedData,
    selectedIds,
    allSelected,
    toggleRow,
    toggleAllOnPage,

    // navigation
    viewReceipt,
  };
};

export default useReceiptSent;