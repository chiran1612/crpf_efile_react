import httpClient from "../httpClient";
import { ERRORS } from "../../constants/messages";

export const extractApiErrorMessage = (
  error,
  fallbackMessage = ERRORS.COMMON.REQUEST_FAILED_RETRY,
) => {
  const res = error?.response?.data || {};
  return res.error?.message || res.message || fallbackMessage;
};

export const getPartFileCandidatesApi = (payload) =>
  httpClient
    .post("/api/file/PartFileCandidates", payload)
    .then((r) => r.data.data);

export const getPartFileDetailsApi = (documentId) =>
  httpClient
    .post("/api/file/PartFileDetails", { documentId })
    .then((r) => r.data.data);

export const createPartApi = (payload) =>
  httpClient.post("/api/file/CreatePart", payload).then((r) => r.data);