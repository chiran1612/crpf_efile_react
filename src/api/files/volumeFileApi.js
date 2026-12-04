import httpClient from "../httpClient";
import { ERRORS } from "../../constants/messages";

export const extractApiErrorMessage = (
  error,
  fallbackMessage = ERRORS.COMMON.REQUEST_FAILED_RETRY,
) => {
  const res = error?.response?.data || {};
  return res.error?.message || res.message || fallbackMessage;
};

export const getVolumeFileCandidatesApi = (payload) =>
  httpClient
    .post("/api/file/VolumeFileCandidates", payload)
    .then((r) => r.data.data);

export const getVolumeFileDetailsApi = (documentId) =>
  httpClient
    .post("/api/file/VolumeFileDetails", { documentId })
    .then((r) => r.data.data);

export const createVolumeApi = (payload) =>
  httpClient.post("/api/file/CreateVolume", payload).then((r) => r.data);