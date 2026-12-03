
import { useCallback, useEffect, useMemo, useState } from "react";

import { fetchClosedFiles, mapClosedFiles } from "../services/fileClosedService";

const EMPTY_FILTERS = {
    fileType: "",
    priority: "",
    closedFrom: "",
    closedTo: "",
};

const getFileType = (type) => {
    if (type === "D") return "data-form";
    if (type === "E") return "ordinary";

    return "unknown";
};

const dateKey = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "";
    }

    return `${date.getFullYear()}-${String(
        date.getMonth() + 1
    ).padStart(2, "0")}-${String(
        date.getDate()
    ).padStart(2, "0")}`;
};

export default function useFilesClosed() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState(EMPTY_FILTERS);

    const reload = useCallback(async () => {
        try {
            setLoading(true);

            const records = await fetchClosedFiles({
                start: 0,
                length: 100,
                draw: 1,
                search,
            });

            setFiles(records);

        } catch (error) {
            console.error(
                "Failed to fetch closed files:",
                error
            );

            setFiles([]);

        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        reload();
    }, [reload]);

    // Reload when another page announces a file update.
    useEffect(() => {
        window.addEventListener(
            "selo-created-files-updated",
            reload
        );

        return () => {
            window.removeEventListener(
                "selo-created-files-updated",
                reload
            );
        };
    }, [reload]);

    const allClosed = useMemo(
        () => mapClosedFiles(files),
        [files]
    );

    const visible = useMemo(() => {
        return allClosed.filter(row => {
            const q = search.trim().toLowerCase();

            if (q && ![
                row.file.documentId,
                row.file.subject,
                row.file.subCategory,
                row.file.computerNumber,
                row.file.senderName,
                row.closed?.remarks,
                row.sent?.recipient,
                row.sent?.priority,
            ].some(value =>
                String(value ?? "").toLowerCase().includes(q)
            )) {
                return false;
            }

            if (
                filters.fileType &&
                getFileType(row.file.fileType) !== filters.fileType
            ) {
                return false;
            }

            if (
                filters.priority &&
                row.sent?.priority !== filters.priority
            ) {
                return false;
            }

            const closedOn = dateKey(row.closed?.date);

            if (
                filters.closedFrom &&
                (!closedOn || closedOn < filters.closedFrom)
            ) {
                return false;
            }

            if (
                filters.closedTo &&
                (!closedOn || closedOn > filters.closedTo)
            ) {
                return false;
            }

            return true;
        });
    }, [allClosed, search, filters]);

    const clearFilters = () => {
        setFilters(EMPTY_FILTERS);
        setSelectedIds([]);
    };

    return {
        files,
        loading,
        reload,
        allClosed,
        visible,
        search,
        setSearch,
        filters,
        setFilters,
        clearFilters,
        selectedIds,
        setSelectedIds,
        hasFilters: Object.values(filters).some(Boolean),
    };
}
