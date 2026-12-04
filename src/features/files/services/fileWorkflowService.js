
import { ERRORS } from "../../../constants/messages";
import { closeFileApi } from "../api/file_closed";

export const closeSelectedFiles = async (selectedFiles, remarks) => {
    if (!selectedFiles || !selectedFiles.length) {
        throw new Error(ERRORS.RECEIPT.PUT_IN_FILE_SELECT_FILE);
    }

    const workflowRemarks = String(remarks ?? "").trim();

    if (!workflowRemarks) {
        throw new Error(ERRORS.COMMON.REMARKS_REQUIRED);
    }

    // Validate encrypted IDs before sending the request
    const filesWithoutEncryptedId = selectedFiles.filter(
        file => !file.encryptedDocumentId
    );

    if (filesWithoutEncryptedId.length) {
        throw new Error(ERRORS.COMMON.ENCRYPTED_DOC_ID_NOT_FOUND);
    }

    // Backend expects List<Document>
    const payload = selectedFiles.map(file => ({
        documentId: file.encryptedDocumentId,
        remarks: workflowRemarks
    }));

    // Send ONE POST request containing the complete list
    return await closeFileApi(payload);
};
