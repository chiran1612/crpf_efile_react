import { getAllCreatedFilesApi } from "../api/file_created";

export const fetchCreatedFiles = async () => {
    const records = await getAllCreatedFilesApi();

    if (!Array.isArray(records)) {
        return [];
    }

    return records.map(file => ({
        ...file,
        id: file.documentId || file.encryptedDocumentId || file.id,
        fileNo: file.documentNumber || file.documentId,
        compNo: file.computerNumber,
        createdAt: file.createdOn
    }));
};