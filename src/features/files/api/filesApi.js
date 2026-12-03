import {
    httpClient,
    getUserContext,
    REFERENCE_USER_CONTEXT
} from "../../../api/httpClient";
import { postApi } from "../../../api/commonApi";

export const getInboxFilesApi = async () => {
    const user = getUserContext();
    const postId = String(user.posts).trim();
    const payload = {
        postId: postId,
        start: 0,
        length: 100,
        draw: 1,
        search: ""
    };
    const response = await httpClient.post(
        "/api/file/Inbox",
        payload
    );
    const records = response.data?.data?.data || [];
    return records.map(file => ({
      ...file,
      fileNo: file.documentId
    }));
};

/*-----------File Create------------*/
export const generateFile = async (payload) => {
  const response = await httpClient.post("/api/file/Generatefile", payload);
  return response.data;
};
/* ---------- File Advance Search ---------- */
export const advanceSearchFilesApi = async (payload) => {
    const response = await httpClient.post("/api/file/AdvanceSearch", payload);
    return response.data; // { success, data: TableData }
};

export const normalizeAdvanceSearchFilesData = (response) => {
    const table = response?.data ?? response ?? {};
    const list = Array.isArray(table) ? table : table.data ?? [];
    const rows = list.map((r, index) => ({
        id: r.documentId ?? `row-${index}`,
        documentId: r.documentId,
        encryptedDocumentId: r.encryptedDocumentId,
        movementId: r.movementId ?? null,
        fileType: r.fileType,
        compNo: r.computerNumber,
        documentNumber: r.documentNumber,
        fileNo: r.documentNumber,
        subject: r.subject,
        location: r.location,
        sentOn: r.sentOn,
        currentlyWithPostId: r.currentlyWithPostId,
        currentlyWith: [r.employeeName, r.postName].filter(Boolean).join(", "),
        action: r.action,
    }));
    return {
        rows,
        recordsFiltered: Array.isArray(table) ? rows.length : table.recordsFiltered ?? rows.length,
    };
};

/* ---------- Pull Up ---------- */
export const validatePullFileApi = async (documentId, movementId) => {
    const response = await postApi("/api/file/pull/validate", {
        documentId,
        movementId: movementId ?? null,
    });
    return response; // { success, data: { allowed, message, movementId, currentlyWithPostId } }
};

export const pullFileApi = async ({ documentId, senderPostId, receiverPostId, remarks }) => {
    const response = await postApi("/api/file/pull", {
        documentId,
        senderPostId,
        receiverPostId,
        remarks,
    });
    return response;
};
/*--------- PULL BACK ----------*/
export const canPullbackApi = async (documentId, movementId) => {
  const response = await postApi("/api/movement/canPullback", {
    documentId,
    movementId: String(movementId),
  });

  return response;
};
export const pullbackApi = async ({ documentId, pullbackRemarks }) => {
  const response = await postApi("/api/movement/pullback", {
    documentId,
    pullbackRemarks,
  });

  return response;
};
export const getDraftNoteApi = async (documentId) => {
  const response = await postApi("/api/file/GetDraftNote", {
    documentId,
  });

  console.log("GetDraftNote raw API response:", response);

  return response;
};
// postApi("/api/file/close", [
//   { documentId: "ENC_DOC_ID_123", remarks: "Done" },
// ]);