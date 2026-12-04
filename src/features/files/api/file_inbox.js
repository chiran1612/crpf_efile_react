import { getUserContext } from "../../../api/httpClient";
import { postListApi } from "../../../api/commonApi";

export const getInboxFilesApi = async () => {
 
  const response = await postListApi(
    "/api/file/Inbox",
    {}
  );

  const records = response?.data?.data || [];

  return records.map((file) => {
    const isRead =
      String(file.read || "").trim().toUpperCase() === "Y";

    return {
      ...file,
      id: file.encryptedDocumentId || file.documentId,
      fileNo: file.documentId,
      status: isRead ? "Read" : "Unread"
    };
  });
};
