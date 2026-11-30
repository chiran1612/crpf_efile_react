import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserContext } from "../../../api/httpClient";
import {
  closeReceiptsApi,
  extractApiErrorMessage,
  getInboxReceiptsApi,
  normalizeInboxReceiptsData,
} from "../api/receiptApi";
import { emptyReceiptFilters } from "../components/ReceiptFilterDialog";
import { INBOX_SORT_COLUMN_MAP, isRead, needsAttention } from "../../../utils/receiptInboxUtils";
import useDebouncedValue from "./useDebouncedValue";
import useClosedReceiptPaging, { buildPageView } from "./useClosedReceiptPaging";
import useRowSelection from "./useRowSelection";

const containsIgnoreCase = (value, filter) =>
  String(value ?? "").toLowerCase().includes(filter.toLowerCase());

/* All data, state, and actions for the Receipt Inbox page.*/
const useReceiptInbox = () => {
  const navigate = useNavigate();

  /* SEARCH */
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  /* SORT */
  const [sortKey, setSortKey] = useState("sentOn");
  const [sortDirection, setSortDirection] = useState("desc");
  const orderColumn = INBOX_SORT_COLUMN_MAP[sortKey] || "mov.sent_on";
  const orderDirection = sortDirection.toUpperCase();
  /* PAGING */
  const { currentPage, setCurrentPage, rowsPerPage, changeRowsPerPage } =
    useClosedReceiptPaging();
  /* FETCH */
  const drawCounterRef = useRef(0);
  const [reloadTick, setReloadTick] = useState(0);
  const [apiState, setApiState] = useState({
    key: "",
    rows: [],
    recordsTotal: 0,
    recordsFiltered: 0,
    error: "",
  });

  const requestKey = `${currentPage}::${rowsPerPage}::${debouncedSearch}::${orderColumn}::${orderDirection}::${reloadTick}`;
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

    getInboxReceiptsApi({
      postId: userContext.posts,
      start,
      length: rowsPerPage,
      draw,
      search: debouncedSearch,
      order: orderColumn,
      orderDir: orderDirection,
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          failWith(response?.message || "Failed to fetch inbox receipts.");
          return;
        }
        const normalized = normalizeInboxReceiptsData(response);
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
        failWith(extractApiErrorMessage(error, "Unable to fetch inbox receipts from server."));
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, rowsPerPage, debouncedSearch, orderColumn, orderDirection, requestKey]);

  const sourceRows = apiState.rows;

  /* FILTERS  */
  const [filters, setFilters] = useState(emptyReceiptFilters);
  const [statusFilter, setStatusFilter] = useState("All");

  const hasActiveFilters =
    Object.values(filters).some((value) => value !== "") || statusFilter !== "All";

  const filteredRows = useMemo(() => {
    return sourceRows.filter((item) => {
      const itemPriority = String(item.priority ?? "").trim().toLowerCase();
      const filterPriority = String(filters.priority ?? "").trim().toLowerCase();
      // Priority "1" also matches the "high" and "immediate" labels.
      const matchesPriority =
        !filterPriority ||
        (filterPriority === "1"
          ? itemPriority === "1" || itemPriority === "high" || itemPriority === "immediate"
          : itemPriority === filterPriority);

      const matchesAdvanced =
        (!filters.compNo || containsIgnoreCase(item.compNo, filters.compNo)) &&
        (!filters.documentNo || containsIgnoreCase(item.documentNo, filters.documentNo)) &&
        (!filters.receiptNo || containsIgnoreCase(item.receiptNo, filters.receiptNo)) &&
        (!filters.subject || containsIgnoreCase(item.subject, filters.subject)) &&
        matchesPriority &&
        (!filters.sentBy || containsIgnoreCase(item.sentBy, filters.sentBy));

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Read" && isRead(item)) ||
        (statusFilter === "Unread" && !isRead(item)) ||
        (statusFilter === "Needs Attention" && needsAttention(item));

      return matchesAdvanced && matchesStatus;
    });
  }, [sourceRows, filters, statusFilter]);

  /* PAGE VIEW & SELECTION */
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

  const someSelected = paginatedData.some((item) => selectedIds.includes(item.id));

  const selectedReceipts = useMemo(
    () => sourceRows.filter((receipt) => selectedIds.includes(receipt.id)),
    [sourceRows, selectedIds]
  );

  /* SUMMARY STATS */
  const stats = useMemo(
    () => ({
      total: hasCurrentState && !apiError ? apiState.recordsTotal : 0,
      unread: sourceRows.filter((receipt) => !isRead(receipt)).length,
      read: sourceRows.filter(isRead).length,
      attention: sourceRows.filter(needsAttention).length,
    }),
    [hasCurrentState, apiError, apiState.recordsTotal, sourceRows]
  );

  /* ACTIONS: PUT IN FILE, SEND, CLOSED */
  const [putInFileOpen, setPutInFileOpen] = useState(false);
  const [closedReceiptOpen, setClosedReceiptOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [closeError, setCloseError] = useState("");

  const openPutInFile = () => {
    if (selectedReceipts.length) {
      setPutInFileOpen(true);
    }
  };

  const closePutInFile = () => setPutInFileOpen(false);

  const handlePutInFileSuccess = (_response, selectedFile) => {
    const count = selectedReceipts.length;
    const targetFileId =
      selectedFile?.encryptedDocumentId || selectedFile?.documentId || selectedFile?.id;
    const targetFileNo = selectedFile?.documentNumber || selectedFile?.fileNo || "";

    setPutInFileOpen(false);
    clearSelection();
    setCurrentPage(1);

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

  const sendSelected = () => {
    if (!selectedReceipts.length) {
      return;
    }
    // ReceiptSend reads location.state.receipts and commits via sendReceipts().
    navigate("/receipts/send", { state: { receipts: selectedReceipts } });
  };

  const openClosed = () => {
    if (!selectedReceipts.length) {
      return;
    }
    setCloseError("");
    setClosedReceiptOpen(true);
  };

  const closeClosed = () => {
    if (isClosing) {
      return;
    }
    setCloseError("");
    setClosedReceiptOpen(false);
  };

  const confirmClosed = async (data) => {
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
      navigate("/receipts/closed");
    } catch (error) {
      setCloseError(
        extractApiErrorMessage(error, "Unable to close selected receipt(s) on server.")
      );
    } finally {
      setIsClosing(false);
    }
  };

  /* USER ACTIONS: SEARCH, SORT, FILTER, RESET */
  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const changeSort = (key) => {
    if (key === sortKey) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const changeStatusFilter = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const applyAdvancedFilters = (next) => {
    setFilters(next);
    setCurrentPage(1);
  };
  // Advanced filter dialog reset: clears only the advanced filters.
  const resetAdvancedFilters = () => {
    setFilters(emptyReceiptFilters);
    setCurrentPage(1);
  };
  // Refresh button, "Reset filters", and "Clear filters" all use this.
  const reset = () => {
    setSearch("");
    setFilters(emptyReceiptFilters);
    setStatusFilter("All");
    clearSelection();
    setCloseError("");
    setCurrentPage(1);
    setReloadTick((tick) => tick + 1);
  };

  const openReceipt = (receipt) => {
    navigate(`/receipts/view/${encodeURIComponent(receipt.encryptedDocumentId || receipt.id)}`);
  };

  return {
    // search and paging
    search,
    handleSearchChange,
    currentPage,
    changePage: setCurrentPage,
    rowsPerPage,
    changeRowsPerPage,
    safePage,
    totalPages,
    totalRecords,
    showingFrom,
    showingTo,
    // sort
    sortKey,
    changeSort,
    // data status
    isLoading,
    apiError,
    reload: () => setReloadTick((tick) => tick + 1),
    // filters
    filters,
    statusFilter,
    hasActiveFilters,
    changeStatusFilter,
    applyAdvancedFilters,
    resetAdvancedFilters,
    reset,
    // rows and selection
    paginatedData,
    selectedIds,
    selectedReceipts,
    allSelected,
    someSelected,
    toggleRow,
    toggleAllOnPage,
    clearSelection,
    // stats
    stats,
    // actions
    putInFileOpen,
    openPutInFile,
    closePutInFile,
    handlePutInFileSuccess,
    sendSelected,
    closedReceiptOpen,
    isClosing,
    closeError,
    openClosed,
    closeClosed,
    confirmClosed,
    // navigation
    openReceipt,
  };
};
export default useReceiptInbox;