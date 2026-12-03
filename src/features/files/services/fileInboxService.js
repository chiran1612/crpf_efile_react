import { getInboxFilesApi } from "../api/file_inbox";
import { closeSelectedFiles } from "./fileWorkflowService";

export const fetchFilesInbox = async () => {
    return await getInboxFilesApi();
};

export const getFilesInboxStats = (files = []) => ({
    total: files.length,

    unread: files.filter(
        file => file.status === "Unread"
    ).length,

    read: files.filter(
        file => file.status === "Read"
    ).length,

    attention: files.filter(
        file =>
            file.status === "Overdue" ||
            file.status === "Due Soon"
    ).length
});

export const filterFilesInbox = (
    files,
    search,
    statusFilter,
    sortKey,
    sortDirection
) => {
    const query = search.trim().toLowerCase();

    return files
        .filter(file => {
            return (
                (statusFilter === "All" ||
                    file.status === statusFilter) &&

                (
                    !query ||
                    [
                        file.computerNumber,
                        file.documentId,
                        file.subject,
                        file.sentBy,
                        file.remarks
                    ].some(value =>
                        String(value).toLowerCase().includes(query)
                    )
                )
            );
        })
        .sort((a, b) => {
            const av = a[sortKey] ?? "";
            const bv = b[sortKey] ?? "";

            const difference =
                typeof av === "number" && typeof bv === "number"
                    ? av - bv
                    : String(av).localeCompare(String(bv));

            return sortDirection === "asc"
                ? difference
                : -difference;
        });
};

export const getFilesInboxPagination = (
    filtered,
    page,
    pageSize
) => {
    const pages = Math.max(
        1,
        Math.ceil(filtered.length / pageSize)
    );

    const currentPage = Math.min(page, pages);

    const visible = filtered.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    return {
        pages,
        currentPage,
        visible
    };
};

