
import httpClient from "../../../api/httpClient";

export const getPartFileCandidates = (payload) =>
  httpClient.post("/api/file/PartFileCandidates", payload).then((r) => r.data.data);

export const getPartFileDetails = (documentId) =>
  httpClient.post("/api/file/PartFileDetails", { documentId }).then((r) => r.data.data);

export const createPart = (payload) =>
  httpClient.post("/api/file/CreatePart", payload).then((r) => r.data);

export const errorMessage = (err) => {
  const res = err?.response?.data || {};
  return res.error?.message || res.message ||
    "Unable to complete the request. Please try again.";
};
