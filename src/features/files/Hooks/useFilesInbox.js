import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ERRORS } from "../../../constants/messages";

import {
    fetchFilesInbox,
    getFilesInboxStats,
    filterFilesInbox,
    getFilesInboxPagination
} from "../services/fileInboxService";

import {
    closeSelectedFiles
} from "../services/fileWorkflowService";

export default function useFilesInbox() {
    const navigate = useNavigate();

    // Inbox data
    const [data, setData] = useState({
        files: []
    });

    // Loading and error state
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    // Dialog state
    const [sendPromptOpen, setSendPromptOpen] = useState(false);
    const [receiptOpen, setReceiptOpen] = useState(false);
    const [action, setAction] = useState(null);

    // Search and filter state
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showFilters, setShowFilters] = useState(false);

    // View and sorting state
    const [view, setView] = useState("list");
    const [sortKey, setSortKey] = useState("sentOn");
    const [sortDirection, setSortDirection] = useState("desc");

    // Selection and pagination state
    const [selectedIds, setSelectedIds] = useState([]);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Action form state
    const [recipient, setRecipient] = useState("");
    const [remarks, setRemarks] = useState("");

    const [closeSubmitting, setCloseSubmitting] = useState(false);
    const [closeError, setCloseError] = useState("");

    // Snackbar state
    const [notice, setNotice] = useState(null);

    // Show notification
    const notify = (message, severity = "info") => {
        setNotice({ message, severity });
    };

    // Fetch Inbox files
    const loadInboxFiles = useCallback(async () => {
        try {
            setLoading(true);
            setApiError("");

            const records = await fetchFilesInbox();

            setData({
                files: records
            });

            setSelectedIds([]);

        } catch (error) {
            console.error("Error fetching Inbox files:", error);
            setApiError(ERRORS.FILE.LOAD_INBOX_FAILED);
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial load and refresh when browser window gets focus
    useEffect(() => {
        loadInboxFiles();

        const handleFocus = () => {
            loadInboxFiles();
        };

        window.addEventListener("focus", handleFocus);

        return () => {
            window.removeEventListener("focus", handleFocus);
        };
    }, [loadInboxFiles]);

    const files = data.files;

    // Inbox statistics
    const stats = useMemo(
        () => getFilesInboxStats(files),
        [files]
    );

    // Search, filter and sorting
    const filtered = useMemo(
        () => filterFilesInbox(
            files,
            search,
            statusFilter,
            sortKey,
            sortDirection
        ),
        [files, search, statusFilter, sortKey, sortDirection]
    );

    // Pagination
    const {
        pages,
        currentPage,
        visible
    } = useMemo(
        () => getFilesInboxPagination(
            filtered,
            page,
            pageSize
        ),
        [filtered, page, pageSize]
    );

    // Selected files
    const selected = useMemo(
        () => files.filter(file => selectedIds.includes(file.id)),
        [files, selectedIds]
    );

    // Select all state for current page
    const allSelected =
        visible.length > 0 &&
        visible.every(file => selectedIds.includes(file.id));

    const someSelected = visible.some(
        file => selectedIds.includes(file.id)
    );

    // Select or deselect an individual file
    const toggle = (id) => {
    setSelectedIds(old =>
        old.includes(id) ? [] : [id]
    );
};

    // Select or deselect all visible files
    const togglePage = () => {
        setSelectedIds(old =>
            allSelected
                ? old.filter(
                    id => !visible.some(file => file.id === id)
                )
                : Array.from(
                    new Set([
                        ...old,
                        ...visible.map(file => file.id)
                    ])
                )
        );
    };

    // Change sorting
    const changeSort = (key) => {
        if (sortKey === key) {
            setSortDirection(direction =>
                direction === "asc" ? "desc" : "asc"
            );
        } else {
            setSortKey(key);
            setSortDirection("asc");
        }

        setPage(1);
    };

    // Open File View
    const openDetails = (file) => {
      
        if (file.status === "Unread") {
            setData(previous => ({
                ...previous,
                files: previous.files.map(row =>
                    row.id === file.id
                        ? {
                            ...row,
                            status: "Read",
                            readOn: new Date().toISOString()
                        }
                        : row
                )
            }));
        }

        navigate(
            `/files/view/${encodeURIComponent(file.encryptedDocumentId)}`
        );
    };

    // Open an action
    const openAction = (kind) => {
        if (!selected.length) {
            notify(ERRORS.FILE.SELECT_AT_LEAST_ONE, "warning");
            return;
        }

        if (kind === "send") {
            setSendPromptOpen(true);
            return;
        }

        if (kind === "receipt") {
            setReceiptOpen(true);
            // Repeat the toolbar check here so this handler only opens the dialog for one usable target.
            if (selected.length !== 1 || !selected[0].encryptedDocumentId) return;
            return;
        }

       setRecipient("");
       setRemarks("");
       setCloseError("");
       setAction(kind);
    };

    // Continue to Send page
    const continueToSend = (includeNote) => {
        if (!selected.length) {
            setSendPromptOpen(false);
            return;
        }

        const ids = selected.map(file => file.id);

        const params = new URLSearchParams({
            source: "inbox",
            note: includeNote ? "1" : "0"
        });

        ids.forEach(id => params.append("id", id));

        setSendPromptOpen(false);

        navigate(
            `/files/send?${params.toString()}`,
            {
                state: {
                    fileIds: ids,
                    includeNote,
                    source: "inbox"
                }
            }
        );
    };

    // Confirm Close Files using backend API
    

const confirmAction = async ({ remarks: submittedRemarks }) => {
    if (action !== "close") {
        return;
    }

    const workflowRemarks = String(submittedRemarks ?? "").trim();

    if (!workflowRemarks) {
        setCloseError(ERRORS.COMMON.ENTER_REMARKS);
        return;
    }

    try {
        setCloseSubmitting(true);
        setCloseError("");

        await closeSelectedFiles(selected, workflowRemarks);

        setSelectedIds([]);
        setAction(null);

        navigate("/files/closed");
        return;

    } catch (error) {
        console.error("Error closing Inbox files:", error);

        setCloseError(
            error.response?.data?.message ||
            error.message ||
            ERRORS.FILE.CLOSE_SELECTED_FAILED
        );

    } finally {
        setCloseSubmitting(false);
    }
};



    // Reset search, filters and selection
    const reset = () => {
        setSearch("");
        setStatusFilter("All");
        setPage(1);
        setSelectedIds([]);
    };

    return {
        data,
        files,

        loading,
        apiError,
        loadInboxFiles,

        stats,
        filtered,
        pages,
        currentPage,
        visible,

        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        showFilters,
        setShowFilters,

        view,
        setView,
        sortKey,
        sortDirection,
        changeSort,

        selectedIds,
        setSelectedIds,
        selected,
        allSelected,
        someSelected,
        toggle,
        togglePage,

        page,
        setPage,
        pageSize,
        setPageSize,

        sendPromptOpen,
        setSendPromptOpen,
        receiptOpen,
        setReceiptOpen,
        action,
        setAction,

        recipient,
        setRecipient,
        remarks,
        setRemarks,

        closeSubmitting,
        closeError,
        setCloseError,

        notice,
        setNotice,
        notify,

        openDetails,
        openAction,
        continueToSend,
        confirmAction,
        reset
    };
}
