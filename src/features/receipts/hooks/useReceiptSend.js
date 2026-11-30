import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getUserContext } from "../../../api/httpClient";
import {
  extractApiErrorMessage,
  getMovementActionsApi,
  getMovementHistoryApi,
  getMovementOrganisationsApi,
  getMovementPrioritiesApi,
  getMovementUsersApi,
  moveDocumentApi,
  normalizeMovementHistoryData,
  sendBackDocumentApi,
} from "../api/receiptApi";

const tabs = ["All", "Recent", "In Channel", "Subordinates", "Send Back", "Reporting Officer"];

const TAB_CONTEXTS = {
  All: "ALL_USERS",
  Recent: "RECENT_RECEIVERS",
  "In Channel": "IN_CHANNEL_USERS",
  Subordinates: "SUBORDINATES",
  "Send Back": "SEND_BACK",
  "Reporting Officer": "REPORTING_OFFICER",
};

const stripLeadingZeros = (value) => String(value ?? "").trim().replace(/^0+(?=\d)/, "");

const extractRawDocumentId = (receipt) => {
  if (!receipt) {
    return "";
  }
  const candidates = [receipt.documentId, receipt.receiptId, receipt.receiptNo];
  for (const candidate of candidates) {
    const val = String(candidate ?? "").trim();
    if (/^R/i.test(val)) {
      return val;
    }
  }
  return "";
};

const getTodayYmd = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

/**
 * All state, data loading, and actions for the Receipt Send page.
 * Reads the selected receipts from route state.
 */
const useReceiptSend = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedReceipts = useMemo(() => location.state?.receipts ?? [], [location.state]);
  const todayYmd = getTodayYmd();

  /* =====================================================
     FORM & LIST STATE
  ===================================================== */
  const [activeTab, setActiveTab] = useState("All");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [recipientPage, setRecipientPage] = useState(1);
  const [recipientRowsPerPage, setRecipientRowsPerPage] = useState(5);
  const [documentSearch, setDocumentSearch] = useState("");
  const [documentPage, setDocumentPage] = useState(1);
  const [documentRowsPerPage, setDocumentRowsPerPage] = useState(10);

  const [branch, setBranch] = useState("");
  const [branchTouched, setBranchTouched] = useState(false);
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [action, setAction] = useState("");
  const [priority, setPriority] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [remarks, setRemarks] = useState("");

  const [masterReloadTick, setMasterReloadTick] = useState(0);
  const [usersReloadTick, setUsersReloadTick] = useState(0);
  const [historyReloadTick, setHistoryReloadTick] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [masterState, setMasterState] = useState({
    key: "",
    organisations: [],
    actions: [],
    priorities: [],
    error: "",
  });
  const [usersState, setUsersState] = useState({ key: "", rows: [], error: "" });
  const [historyState, setHistoryState] = useState({ key: "", rows: [], error: "" });

  /* =====================================================
     MASTER DATA: ORGANISATIONS, ACTIONS, PRIORITIES
  ===================================================== */
  const masterRequestKey = String(masterReloadTick);
  const hasCurrentMaster = masterState.key === masterRequestKey;
  const masterLoading = !hasCurrentMaster;
  const masterError = hasCurrentMaster ? masterState.error : "";

  const branchOptions = useMemo(
    () =>
      masterState.organisations.length > 0
        ? [{ value: "0", label: "All Organizations" }, ...masterState.organisations]
        : [],
    [masterState.organisations]
  );
  const actionOptions = masterState.actions;
  const priorityOptions = masterState.priorities;

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getMovementOrganisationsApi(),
      getMovementActionsApi(),
      getMovementPrioritiesApi(),
    ])
      .then(([organisations, actions, priorities]) => {
        if (cancelled) {
          return;
        }
        setMasterState({ key: masterRequestKey, organisations, actions, priorities, error: "" });

        const userContext = getUserContext();
        const userUnitStripped = stripLeadingZeros(userContext.unitId);
        const matchedOrg =
          organisations.find((opt) => stripLeadingZeros(opt.value) === userUnitStripped) ||
          organisations[0];
        if (matchedOrg?.value) {
          setBranch((current) => current || matchedOrg.value);
        }
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setMasterState({
          key: masterRequestKey,
          organisations: [],
          actions: [],
          priorities: [],
          error: extractApiErrorMessage(error, "Unable to load organization/action/priority data."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [masterRequestKey]);

  /* =====================================================
     RECIPIENTS FOR ACTIVE TAB
  ===================================================== */
  const firstRawDocumentId = useMemo(
    () => extractRawDocumentId(selectedReceipts[0]),
    [selectedReceipts]
  );
  const activeContext = TAB_CONTEXTS[activeTab] || "ALL_USERS";
  const isSendBack = activeTab === "Send Back";
  const needsRawDoc = activeContext === "IN_CHANNEL_USERS" || activeContext === "SEND_BACK";
  const waitingForInitialOrg = activeContext === "ALL_USERS" && !branch && masterLoading;
  const missingRawDocForTab = needsRawDoc && !firstRawDocumentId;

  const usersRequestKey =
    waitingForInitialOrg || missingRawDocForTab
      ? ""
      : `${activeTab}::${activeContext === "ALL_USERS" ? branch : "ANY"}::${needsRawDoc ? firstRawDocumentId : "ALL"}::${usersReloadTick}`;

  const hasCurrentUsers = Boolean(usersRequestKey) && usersState.key === usersRequestKey;
  const usersLoading = waitingForInitialOrg || (Boolean(usersRequestKey) && !hasCurrentUsers);
  const usersError = hasCurrentUsers ? usersState.error : "";
  const tabRecipients = useMemo(
    () => (hasCurrentUsers ? usersState.rows : []),
    [hasCurrentUsers, usersState.rows]
  );

  useEffect(() => {
    if (!usersRequestKey) {
      return;
    }
    let cancelled = false;
    const userContext = getUserContext();
    const departmentId =
      activeContext === "ALL_USERS"
        ? branch || userContext.unitId || "0"
        : userContext.unitId || "0";

    getMovementUsersApi({
      context: activeContext,
      departmentId,
      documentId: needsRawDoc ? firstRawDocumentId : "ALL",
      filter: "",
    })
      .then((rows) => {
        if (cancelled) {
          return;
        }
        if (activeContext === "ALL_USERS" && rows.length === 0 && !branchTouched && branch && branch !== "0") {
          setBranch("0");
          return;
        }
        setUsersState({ key: usersRequestKey, rows, error: "" });

        if (activeTab === "Send Back" && rows.length > 0) {
          setSelectedRecipient(rows[0].postId);
          setTo(rows[0].postId);
          setCc("");
        } else if (
          (activeTab === "Subordinates" || activeTab === "Reporting Officer") &&
          rows.length > 0
        ) {
          const primary = rows.find((item) => item.assignedType === "P");
          if (primary) {
            setSelectedRecipient(primary.postId);
            setTo(primary.postId);
          }
        }
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setUsersState({
          key: usersRequestKey,
          rows: [],
          error: extractApiErrorMessage(error, "Unable to load recipients from server."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [usersRequestKey, activeTab, activeContext, branch, branchTouched, firstRawDocumentId, needsRawDoc]);

  /* =====================================================
     MOVEMENT HISTORY FOR FIRST SELECTED RECEIPT
  ===================================================== */
  const firstHistoryTarget = useMemo(
    () =>
      firstRawDocumentId ||
      selectedReceipts[0]?.encryptedDocumentId ||
      selectedReceipts[0]?.id ||
      "",
    [firstRawDocumentId, selectedReceipts]
  );
  const historyRequestKey = firstHistoryTarget ? `${firstHistoryTarget}::${historyReloadTick}` : "";
  const hasCurrentHistory = Boolean(historyRequestKey) && historyState.key === historyRequestKey;
  const historyLoading = Boolean(historyRequestKey) && !hasCurrentHistory;
  const historyError = hasCurrentHistory ? historyState.error : "";
  const historyRows = useMemo(
    () => (hasCurrentHistory ? historyState.rows : []),
    [hasCurrentHistory, historyState.rows]
  );

  useEffect(() => {
    if (!historyRequestKey || !firstHistoryTarget) {
      return;
    }
    let cancelled = false;
    getMovementHistoryApi(firstHistoryTarget)
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          setHistoryState({
            key: historyRequestKey,
            rows: [],
            error: response?.message || "Unable to load movement history.",
          });
          return;
        }
        setHistoryState({
          key: historyRequestKey,
          rows: normalizeMovementHistoryData(response),
          error: "",
        });
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setHistoryState({
          key: historyRequestKey,
          rows: [],
          error: extractApiErrorMessage(error, "Unable to fetch movement history."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [historyRequestKey, firstHistoryTarget]);

  /* =====================================================
     RECIPIENT FILTER & PAGING
  ===================================================== */
  const filteredRecipients = useMemo(() => {
    const search = recipientSearch.trim().toLowerCase();
    return tabRecipients.filter(
      (item) =>
        !search ||
        [item.userName, item.postName, item.branch, item.department, item.designation].some((value) =>
          String(value ?? "").toLowerCase().includes(search)
        )
    );
  }, [tabRecipients, recipientSearch]);

  const recipientTotalPages = Math.max(1, Math.ceil(filteredRecipients.length / recipientRowsPerPage));
  const safeRecipientPage = Math.min(recipientPage, recipientTotalPages);
  const recipientStart = (safeRecipientPage - 1) * recipientRowsPerPage;
  const paginatedRecipients = filteredRecipients.slice(
    recipientStart,
    recipientStart + recipientRowsPerPage
  );

  const dedupedRecipientOptions = useMemo(() => {
    const seen = new Set();
    const options = [];
    for (const item of tabRecipients) {
      if (!item.postId || seen.has(item.postId)) {
        continue;
      }
      seen.add(item.postId);
      options.push({
        value: item.postId,
        label: item.postName ? `${item.userName} (${item.postName})` : item.userName,
      });
    }
    return options;
  }, [tabRecipients]);

  const ccOptions = useMemo(
    () => dedupedRecipientOptions.filter((opt) => opt.value !== to),
    [dedupedRecipientOptions, to]
  );

  /* =====================================================
     DOCUMENT FILTER & PAGING
  ===================================================== */
  const filteredDocuments = useMemo(() => {
    const search = documentSearch.trim().toLowerCase();
    return selectedReceipts.filter(
      (receipt) =>
        !search ||
        [receipt.compNo, receipt.documentNo, receipt.receiptNo, receipt.subject].some((value) =>
          String(value ?? "").toLowerCase().includes(search)
        )
    );
  }, [selectedReceipts, documentSearch]);

  const documentTotalPages = Math.max(1, Math.ceil(filteredDocuments.length / documentRowsPerPage));
  const safeDocumentPage = Math.min(documentPage, documentTotalPages);
  const documentStart = (safeDocumentPage - 1) * documentRowsPerPage;
  const paginatedDocuments = filteredDocuments.slice(
    documentStart,
    documentStart + documentRowsPerPage
  );

  /* =====================================================
     HANDLERS: TABS & RECIPIENTS
  ===================================================== */
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setRecipientPage(1);
    setRecipientSearch("");
    setSelectedRecipient(null);
    setTo("");
    setCc("");
    setSubmitError("");
  };

  const handleBranchChange = (value) => {
    setBranchTouched(true);
    setBranch(value);
    if (activeTab === "All") {
      setSelectedRecipient(null);
      setTo("");
      setRecipientPage(1);
    }
    setSubmitError("");
  };

  const handleRecipientSearchChange = (value) => {
    setRecipientSearch(value);
    setRecipientPage(1);
  };

  const changeRecipientRowsPerPage = (value) => {
    setRecipientRowsPerPage(value);
    setRecipientPage(1);
  };

  const handleRecipientSelect = (recipient) => {
    setSelectedRecipient(recipient.postId);
    setTo(recipient.postId);
    if (cc && cc === recipient.postId) {
      setCc("");
    }
    setSubmitError("");
  };

  /* =====================================================
     HANDLERS: SENDING DETAILS
  ===================================================== */
  const handleToChange = (value) => {
    setTo(value);
    setSelectedRecipient(value || null);
    if (cc && cc === value) {
      setCc("");
    }
    setSubmitError("");
  };

  const handleCcChange = (value) => {
    setCc(value);
    setSubmitError("");
  };

  const handleActionChange = (value) => {
    setAction(value);
    setSubmitError("");
  };

  const handlePriorityChange = (value) => {
    setPriority(value);
    setSubmitError("");
  };

  const handleDueDateChange = (value) => {
    setDueDate(value);
    setSubmitError("");
  };

  const handleRemarksChange = (value) => {
    setRemarks(value);
  };

  /* =====================================================
     HANDLERS: DOCUMENTS
  ===================================================== */
  const handleDocumentSearchChange = (value) => {
    setDocumentSearch(value);
    setDocumentPage(1);
  };

  const changeDocumentRowsPerPage = (value) => {
    setDocumentRowsPerPage(value);
    setDocumentPage(1);
  };

  /* =====================================================
     SUBMIT
  ===================================================== */
  const handleFinalSend = async () => {
    if (isSubmitting) {
      return;
    }
    if (selectedReceipts.length === 0) {
      setSubmitError("No receipts selected for sending.");
      return;
    }
    const documentIds = selectedReceipts.map(extractRawDocumentId);
    if (documentIds.some((docId) => !docId)) {
      setSubmitError("Unable to resolve raw Receipt ID (R...) for one or more selected receipts.");
      return;
    }
    if (!to) {
      setSubmitError("Please select a recipient in To.");
      return;
    }
    const userContext = getUserContext();
    if (String(to) === String(userContext.posts)) {
      setSubmitError("Cannot send receipt to your own current post.");
      return;
    }
    if (!isSendBack && cc && cc === to) {
      setSubmitError("To and CC recipients cannot be the same.");
      return;
    }
    if (dueDate && dueDate < todayYmd) {
      setSubmitError("Due date cannot be in the past.");
      return;
    }

    const selectedRecipientObj = tabRecipients.find((item) => item.postId === to);
    const orgCandidate = selectedRecipientObj?.departmentId || branch || userContext.unitId || "0";
    const orgNum = Number(orgCandidate);

    const payload = {
      org: Number.isFinite(orgNum) ? orgNum : 0,
      to: Number(to),
      cc: isSendBack ? [] : cc ? [Number(cc)] : [],
      remarks: remarks.trim(),
      dueDate: dueDate || "",
      action: Number(action || 0),
      priority: Number(priority || 0),
      documentIds,
    };

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = isSendBack
        ? await sendBackDocumentApi(payload)
        : await moveDocumentApi(payload);
      if (response?.success === false || response?.data !== true) {
        setSubmitError(response?.message || "Document movement failed.");
        return;
      }
      navigate("/receipts/sent");
    } catch (error) {
      setSubmitError(extractApiErrorMessage(error, "Unable to send selected receipt(s)."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    selectedReceipts,
    tabs,
    todayYmd,
    isSendBack,
    isSubmitting,
    goToCreated: () => navigate("/receipts/created"),
    clearSubmitError: () => setSubmitError(""),
    submitError,
    handleFinalSend,

    // organisation
    branch,
    branchOptions,
    masterLoading,
    masterError,
    retryMaster: () => setMasterReloadTick((tick) => tick + 1),
    handleBranchChange,

    // recipients
    activeTab,
    handleTabChange,
    usersLoading,
    usersError,
    retryUsers: () => setUsersReloadTick((tick) => tick + 1),
    missingRawDocForTab,
    recipientSearch,
    handleRecipientSearchChange,
    recipientRowsPerPage,
    changeRecipientRowsPerPage,
    recipientPage: safeRecipientPage,
    recipientStart,
    recipientTotalPages,
    changeRecipientPage: setRecipientPage,
    paginatedRecipients,
    filteredRecipients,
    selectedRecipient,
    handleRecipientSelect,

    // sending details
    dedupedRecipientOptions,
    to,
    handleToChange,
    ccOptions,
    cc,
    handleCcChange,
    action,
    actionOptions,
    handleActionChange,
    priority,
    priorityOptions,
    handlePriorityChange,
    dueDate,
    handleDueDateChange,
    remarks,
    handleRemarksChange,

    // documents
    documentSearch,
    handleDocumentSearchChange,
    documentRowsPerPage,
    changeDocumentRowsPerPage,
    documentPage: safeDocumentPage,
    documentStart,
    documentTotalPages,
    changeDocumentPage: setDocumentPage,
    paginatedDocuments,
    filteredDocuments,

    // history
    historyLoading,
    historyError,
    retryHistory: () => setHistoryReloadTick((tick) => tick + 1),
    historyRows,
  };
};

export default useReceiptSend;