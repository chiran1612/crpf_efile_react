
import axios from "axios";
import {
  API_BASE_URL,
  getUserContextHeaders
} from "../../../api/httpClient";

const reopenFileApi = async (encryptedDocumentId, remarks) => {
  const response = await axios({
    method: "POST",
    url: `${API_BASE_URL}/api/file/reopen`,
    headers: {
      ...getUserContextHeaders(),
      "Content-Type": "application/json"
    },
    data: {
      documentId: encryptedDocumentId,
      remarks: String(remarks ?? "").trim()
    },
    timeout: 30000
  });

  return response.data;
};

export default reopenFileApi;
