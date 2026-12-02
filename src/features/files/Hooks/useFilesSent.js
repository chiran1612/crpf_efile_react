
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ERRORS, HINTS } from "../../../constants/messages";

import { dayKey } from "../../../utils/dateUtils";

import {
  fetchSentFiles,
  eligibleForPullback,
  pullbackSentFiles,
} from "../services/fileSentService";
import {
  submitPullbackToBackend,
} from "../../advance-search/services/advanceSearchService";
import { readFileMovements } from "../store/createdFilesStorage";

export const EMPTY_FILTERS = {
  action: "",
  priority: "",
  dateFrom: "",
  dateTo: "",
};

const OLD_MOVEMENT_MESSAGE = ERRORS.FILE.OLD_MOVEMENT_PULLBACK;

export const ACTIONS = [
  "Approved",
  "For Approval",
  "For Information",
  "For Payment",
  "Forward",
  "Not Approved",
  "Observation",
  "Please Discuss",
  "Prepare Presentation",
  "Put Up again",
  "Rejected",
  "Seen",
];

export const PRIORITIES = [
  "Immediate",
  "Most Immediate",
  "Out Today",
];
//console.log("ACTIVE HOOK FILE: useFilesSent - TEST 123");
export default function useFilesSent() {
   //console.log("LATEST useFilesSent hook is running");
  const [files, setFiles] = useState([]);
  const [movements, setMovements] = useState(readFileMovements);
  const [loading, setLoading] = useState(false);

  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const [filterOpen, setFilterOpen] = useState(false);
  const [gridView, setGridView] = useState(false);
  const [pullbackOpen, setPullbackOpen] = useState(false);
  const [notice, setNotice] = useState(null);

  /* LOAD SENT FILES */
  const loadSent = useCallback(async () => {
    setLoading(true);

    try {
      const records = await fetchSentFiles();
      setFiles(records);
    } catch (error) {
      console.error(
        "Sent list failed:",
        error.response?.data || error.message
      );

      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* REFRESH SENT FILES AND LOCAL MOVEMENTS */
  const reload = useCallback(() => {
    setMovements(readFileMovements());
    loadSent();
  }, [loadSent]);

  useEffect(() => {
    loadSent();
  }, [loadSent]);

  /* LISTEN FOR UPDATES */
  useEffect(() => {
    const reloadMovements = () => {
      setMovements(readFileMovements());
    };

    window.addEventListener("storage", reloadMovements);
    window.addEventListener("focus", loadSent);
    window.addEventListener(
      "selo-created-files-updated",
      reloadMovements
    );

    return () => {
      window.removeEventListener("storage", reloadMovements);
      window.removeEventListener("focus", loadSent);
      window.removeEventListener(
        "selo-created-files-updated",
        reloadMovements
      );
    };
  }, [loadSent]);

  /* SORT SENT FILES */
  const allSent = useMemo(
    () =>
      [...files].sort((a, b) =>
        String(b.movement?.date ?? "").localeCompare(
          String(a.movement?.date ?? "")
        )
      ),
    [files]
  );

  /* SEARCH AND FILTER */
  const visible = useMemo(
    () =>
      allSent.filter((row) => {
        const { file, movement } = row;
        const q = search.trim().toLowerCase();

        if (
          q &&
          ![
            file.fileNo,
            file.subject,
            file.subCategory,
            file.compNo,
            movement?.recipient,
            movement?.organisation,
            movement?.diaryAction,
          ].some((value) =>
            String(value ?? "").toLowerCase().includes(q)
          )
        ) {
          return false;
        }

        if (
          filters.action &&
          movement?.diaryAction !== filters.action
        ) {
          return false;
        }

        if (
          filters.priority &&
          movement?.priority !== filters.priority
        ) {
          return false;
        }

        const date = dayKey(movement?.date);

        if (filters.dateFrom && (!date || date < filters.dateFrom)) {
          return false;
        }

        if (filters.dateTo && (!date || date > filters.dateTo)) {
          return false;
        }

        return true;
      }),
    [allSent, search, filters]
  );

  /* SELECTED FILES */
  const selected = useMemo(
    () => allSent.filter((row) => selectedIds.includes(row.file.id)),
    [allSent, selectedIds]
  );

  const hasFilters = Object.values(filters).some(Boolean);

  /* NOTIFICATION */
  const notify = useCallback((message, severity = "warning") => {
    setNotice({ message, severity });
  }, []);
  //console.log("notify inside useFilesSent:", typeof notify);
  /* OPEN PULL-BACK DIALOG */
  const openPullback = useCallback(() => {
    //console.log("Selected file for Pull Back:", selected[0]);
    if (!selected.length) {
      notify(ERRORS.FILE.SELECT_SENT_FILE);
      return;
    }

    if (selected.some((row) => !eligibleForPullback(row.movement))) {
      notify(OLD_MOVEMENT_MESSAGE, "error");
      return;
    }

    setPullbackOpen(true);
  }, [selected, notify]);

  /* SUBMIT PULL-BACK */
  const submitPullback = useCallback(
  async (values) => {
    //console.log("SUBMIT PULLBACK CALLED", values);
    if (!selected.length) return;

    try {
      const result = await submitPullbackToBackend({
        file: selected[0].file,
        remarks: values.remarks || "",
      });

      setSelectedIds([]);
      setPullbackOpen(false);
      await reload();

      notify(HINTS.FILE.PULLBACK_SUCCESS, "success");
    } catch (error) {
      console.error("Pull Back failed:", error);
      notify(
        error.message || ERRORS.FILE.PULLBACK_FAILED,
        "error"
      );
    }
  },
  [selected, reload, notify]
);

  /* CLEAR FILTERS */
  const clearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setSelectedIds([]);
  }, []);

  return {
    loading,
    allSent,
    visible,
    selected,
    selectedIds,
    setSelectedIds,
    search,
    setSearch,
    filters,
    setFilters,
    clearFilters,
    hasFilters,
    filterOpen,
    setFilterOpen,
    gridView,
    setGridView,
    pullbackOpen,
    setPullbackOpen,
    notice,
    setNotice,
    reload,
    openPullback,
    submitPullback,
    notify,
  };
}
