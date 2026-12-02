
import { useCallback, useEffect, useMemo, useState } from "react";
import { ERRORS } from "../../../constants/messages";
import { fetchCreatedFiles } from "../services/fileCreatedService";
import { dayKey } from "../../../utils/dateUtils";

const DEFAULT_FILTERS = {
    fileType: "",
    category: "",
    dateFrom: "",
    dateTo: ""
};

const getFileRowId = (file) =>
    file.documentId || file.encryptedDocumentId || file.id;

export default function useFilesCreated() {
    const [allFiles, setAllFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    // Fetch Created Files
    const reload = useCallback(async () => {
        try {
            setLoading(true);
            setApiError("");

            const records = await fetchCreatedFiles();
            setAllFiles(records);

        } catch (error) {
            console.error("Failed to load Created Files:", error);
            setApiError(ERRORS.FILE.LOAD_CREATED_FAILED);
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial load and refresh when browser window gets focus
    useEffect(() => {
        reload();

        const handleFocus = () => {
            reload();
        };

        window.addEventListener("focus", handleFocus);

        return () => {
            window.removeEventListener("focus", handleFocus);
        };
    }, [reload]);

    // Created files
    const created = allFiles;

    // Available categories for filtering
    const categories = useMemo(
        () =>
            [...new Set(
                created
                    .map(file => file.mainCategory)
                    .filter(Boolean)
            )].sort(),
        [created]
    );

    // Apply search and advanced filters
    const visible = useMemo(() => {
        return created.filter(file => {
            const query = searchText.trim().toLowerCase();

            if (
                query &&
                ![
                    file.computerNumber,
                    file.subject,
                    file.documentNumber,
                    file.mainCategory,
                    file.subjectCategory,
                    file.createdOn,
                    file.remarks
                ].some(value =>
                    String(value ?? "").toLowerCase().includes(query)
                )
            ) {
                return false;
            }

            if (filters.fileType && file.fileType !== filters.fileType) {
                return false;
            }

            if (
                filters.category &&
                file.mainCategory !== filters.category
            ) {
                return false;
            }

            const date = dayKey(file.createdOn);

            if (filters.dateFrom && (!date || date < filters.dateFrom)) {
                return false;
            }

            if (filters.dateTo && (!date || date > filters.dateTo)) {
                return false;
            }

            return true;
        });
    }, [created, searchText, filters]);

    // Selected file records
    const selected = useMemo(
        () =>
            created.filter(file =>
                selectedIds.includes(getFileRowId(file))
            ),
        [created, selectedIds]
    );

    const hasFilters = Object.values(filters).some(Boolean);

    const clearFilters = () => {
        setFilters(DEFAULT_FILTERS);
        setSelectedIds([]);
    };
    return {
        allFiles,
        setAllFiles,
        loading,
        apiError,
        selectedIds,
        setSelectedIds,
        selected,
        searchText,
        setSearchText,
        filters,
        setFilters,
        clearFilters,
        created,
        categories,
        visible,
        hasFilters,
        reload,
        getFileRowId
    };
}
