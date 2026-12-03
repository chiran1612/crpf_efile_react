import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS, HINTS } from "../../../constants/messages";
import { getErrorMessage } from "../../../api/filesParkApi";
import {
  EMPTY_FILTERS,
  fetchParkedFiles,
  filterParkedRows,
  hasActiveFilters,
  normalizeFilters,
  unparkSelectedFiles,
} from "../services/filesParkService";

const useFilesPark = () => {
  const navigate = useNavigate();

  /* STATE */
  const [result, setResult] = useState({ key: "", rows: [] });
  const [reloadTick, setReloadTick] = useState(0);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [gridView, setGridView] = useState(false);
  const [unparkOpen, setUnparkOpen] = useState(false);
  const [isUnparking, setIsUnparking] = useState(false);
  const [notice, setNotice] = useState(null); // { severity, message }

  /* LOAD PARKED FILES (setState only inside async callbacks) */
  const requestKey = String(reloadTick);

  useEffect(() => {
    let cancelled = false;
    fetchParkedFiles()
      .then((rows) => {
        if (!cancelled) {
          setResult({ key: requestKey, rows });
          setSelectedIds([]);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          // keep whatever rows were showing, just mark this request as done
          setResult((previous) => ({ ...previous, key: requestKey }));
          setNotice({
            severity: "error",
            message: getErrorMessage(error, ERRORS.FILE.FETCH_PARKED_FAILED),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const [unparkRemarks, setUnparkRemarks] = useState("");
  const rows = result.rows;
  const isLoading = result.key !== requestKey;
  const refresh = () => setReloadTick((tick) => tick + 1);

  /* DERIVED */
  const visible = useMemo(
    () => filterParkedRows(rows, search, filters),
    [rows, search, filters],
  );
  const selected = useMemo(
    () => rows.filter((row) => selectedIds.includes(row.parked.fileId)),
    [rows, selectedIds],
  );
  const hasFilters = hasActiveFilters(filters);

  /* NAVIGATION */
  const openFile = (row) =>
    navigate(`/files/view/${encodeURIComponent(row.encryptedDocumentId)}`);

  /* SELECTION */
  const toggleSelected = (id) =>
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id],
    );

  /* FILTERS */
  const openFilter = () => setFilterOpen(true);
  const closeFilter = () => setFilterOpen(false);
  const clearFilters = () => setFilters(EMPTY_FILTERS);
  const clearFiltersAndSelection = () => {
    setFilters(EMPTY_FILTERS);
    setSelectedIds([]);
  };
  const applyFilters = (values) => {
    setFilters(normalizeFilters(values));
    setSelectedIds([]);
    setFilterOpen(false);
  };

  /* UNPARK */
  const openUnpark = () => {
    setUnparkRemarks("");
    setUnparkOpen(true);
  };
  const closeUnpark = () => {
    if (!isUnparking) {
      setUnparkOpen(false);
    }
  };
  const unparkOne = (row) => {
    setSelectedIds([row.parked.fileId]);
    setUnparkRemarks("");
    setUnparkOpen(true);
  };

  const confirmUnpark = async () => {
    if (!selected.length || !unparkRemarks.trim() || isUnparking) {
      return;
    }
    setIsUnparking(true);
    try {
      const completed = await unparkSelectedFiles(selected, unparkRemarks);
      setSelectedIds([]);
      setUnparkRemarks("");
      setUnparkOpen(false);
      setNotice({
        severity: "success",
        message: HINTS.FILE.UNPARK_SUCCESS(completed),
      });
    } catch (error) {
      setNotice({
        severity: "error",
        message: getErrorMessage(error, ERRORS.FILE.UNPARK_SELECTED_FAILED),
      });
    } finally {
      setIsUnparking(false);
      refresh(); // success or failure, show what the server really has now
    }
  };

  return {
    // data
    visible,
    totalCount: rows.length,
    selected,
    selectedIds,
    isLoading,
    isUnparking,
    hasFilters,
    filters,
    search,
    gridView,
    filterOpen,
    unparkOpen,
    unparkRemarks,
    notice,
    // setters
    setSearch,
    setGridView,
    setSelectedIds,
    setNotice,
    setUnparkRemarks,
    // handlers
    refresh,
    openFile,
    toggleSelected,
    openFilter,
    closeFilter,
    clearFilters,
    clearFiltersAndSelection,
    applyFilters,
    openUnpark,
    closeUnpark,
    unparkOne,
    confirmUnpark,
  };
};

export default useFilesPark;

