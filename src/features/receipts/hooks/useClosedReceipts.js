import { useEffect, useRef, useState } from "react";
import { ERRORS } from "../../../constants/messages";
import { getUserContext } from "../../../api/httpClient";
import {
  extractApiErrorMessage,
  getClosedReceiptsApi,
  normalizeClosedReceiptsData,
} from "../api/receiptApi";

const DEFAULT_ORDER = "";
const DEFAULT_ORDER_DIR = "DESC";

/** Fetches a page of closed receipts from the server. Exposes `reload`, which the page calls from its refresh and retry buttons.*/
const useClosedReceipts = ({ currentPage, rowsPerPage, search }) => {
  const drawCounterRef = useRef(0);
  const [reloadTick, setReloadTick] = useState(0);
  const [apiState, setApiState] = useState({
    key: "",
    rows: [],
    recordsTotal: 0,
    recordsFiltered: 0,
    error: "",
  });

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

    getClosedReceiptsApi({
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
          failWith(response?.message || ERRORS.RECEIPT.FETCH_CLOSED_FAILED);
          return;
        }
        const normalized = normalizeClosedReceiptsData(response);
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
        failWith(extractApiErrorMessage(error, ERRORS.RECEIPT.FETCH_CLOSED_SERVER_ERROR));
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
export default useClosedReceipts;