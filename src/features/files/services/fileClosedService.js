
import { getClosedFilesApi } from "../api/file_closed";

export const fetchClosedFiles = async () => {
    const records = await getClosedFilesApi();
    if (!Array.isArray(records)) {
        console.warn("Unexpected Closed Files response:", records);
        return [];
    }
    return records;
};

export const mapClosedFiles = (files = []) => {
    return files.map(file => ({
        file,
        closed: {
            date: file.closedOn ?? file.createdOn,
            remarks: file.remarks,
        },
        sent: {
            priority: file.priority,
            date: file.sentOn,
            dueDate: file.dueOn,
        },
    }));
};
