import httpClient from "../../../api/httpClient"; 

export const getVolumeFileCandidates = (payload) =>
  httpClient.post("/api/file/VolumeFileCandidates", payload).then((r) => r.data.data);

export const getVolumeFileDetails = (documentId) =>
  httpClient.post("/api/file/VolumeFileDetails", { documentId }).then((r) => r.data.data);

export const createVolume = (payload) =>
  httpClient.post("/api/file/CreateVolume", payload).then((r) => r.data);

export const errorMessage = (err) => {
  const res = err?.response?.data || {};
  return res.error?.message || res.message || "Unable to complete the request. Please try again.";
};