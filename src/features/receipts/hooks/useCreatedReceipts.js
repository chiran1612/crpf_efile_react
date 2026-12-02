import { useEffect, useRef, useState } from "react";
import { ERRORS } from "../../../constants/messages";
import { getUserContext, USER_CONTEXT_EVENT } from "../../../api/httpClient";
import {
  extractApiErrorMessage,
  getCreatedReceiptsApi,
  normalizeCreatedReceiptsData,
} from "../api/receiptApi";

const DEFAULT_ORDER = "rec.created_on";
const DEFAULT_ORDER_DIR = "DESC";

/** Fetches a page of created receipts. Reloads when the user context changes
 * (in this tab or another) and calls `onContextChange` so the page can reset.
 */
const useCreatedReceipts = ({ currentPage, rowsPerPage, search, onContextChange }) => {
  const drawCounterRef = useRef(0);
  const onContextChangeRef = useRef(onContextChange);
  onContextChangeRef.current = onContextChange;

  const [reloadTick, setReloadTick] = useState(0);
  const [apiState, setApiState] = useState({
    key: "",
    rows: [],
    recordsTotal: 0,
    recordsFiltered: 0,
    error: "",
  });

  useEffect(() => {
    const handleContextChange = () => {
      onContextChangeRef.current?.();
      setReloadTick((tick) => tick + 1);
    };
    window.addEventListener(USER_CONTEXT_EVENT, handleContextChange);
    window.addEventListener("storage", handleContextChange);
    return () => {
      window.removeEventListener(USER_CONTEXT_EVENT, handleContextChange);
      window.removeEventListener("storage", handleContextChange);
    };
  }, []);

  const requestKey = `${currentPage}::${rowsPerPage}::${search}::${reloadTick}`;
  const hasCurrentState = apiState.key === requestKey;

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

    getCreatedReceiptsApi({
      postId: userContext.posts,
      start,
      length: rowsPerPage,
      draw,
      search,
      order: DEFAULT_ORDER,
      orderDir: DEFAULT_ORDER_DIR,
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          failWith(response?.message || ERRORS.RECEIPT.FETCH_CREATED_FAILED);
          return;
        }
        const normalized = normalizeCreatedReceiptsData(response);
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
        failWith(extractApiErrorMessage(error, ERRORS.RECEIPT.FETCH_CREATED_SERVER_ERROR));
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, rowsPerPage, search, requestKey]);

  return {
    rows: apiState.rows,
    recordsTotal: apiState.recordsTotal,
    recordsFiltered: apiState.recordsFiltered,
    error: hasCurrentState ? apiState.error : "",
    isLoading: !hasCurrentState,
    hasCurrentState,
    reload: () => setReloadTick((tick) => tick + 1),
  };
};
export default useCreatedReceipts;