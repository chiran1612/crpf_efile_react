
import httpClient from "./httpClient";
import { ERRORS } from "../constants/messages";

export const getErrorMessage = (error, fallback = ERRORS.COMMON.GENERIC) => {
    const data = error?.response?.data;
    const errors = Array.isArray(data?.errors) ? data.errors.join(", ") : data?.errors;
    return data?.message || errors || error?.message || fallback;
};
// 1. Fetch parked files
export const getParkedFiles = async (params = {}) => {
    const response = await httpClient.post(
        "/api/file/Park_view",
        params
    );

    return response.data;
};

// 2. Park a file
export const parkFile = async (fileId, dueDate, remark) => {
    const response = await httpClient.post(
        "/api/file/park",
        {
            fileId,
            dueDate,
            remark
        }
    );

    return response.data;
};

// 3. Unpark a file
export const unparkFile = async (
    encryptedDocumentId,
    remarks = ""
) => {
    const response = await httpClient.post(
        "/api/file/unpark",
        {
            documentId: encryptedDocumentId,
            remarks
        }
    );

    return response.data;
};

