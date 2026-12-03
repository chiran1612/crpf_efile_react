
import { httpClient } from "../httpClient";

export const extractApiErrorMessage = (
  error,
  fallbackMessage = "Unable to complete the request. Please try again.",
) => {
  const data = error?.response?.data;
  const errors = Array.isArray(data?.errors)
    ? data.errors.join(", ")
    : data?.errors;

  return (
    data?.error?.message ||
    data?.message ||
    errors ||
    error?.message ||
    fallbackMessage
  );
};

/* DRAFT CRUD APIs */

export const listDraftsApi = (parentDocumentId) =>
  httpClient.post("/api/Draft/List", { parentDocumentId });

export const getDraftApi = (draftId) =>
  httpClient.get(`/api/Draft/${encodeURIComponent(draftId)}`);

export const getDraftVersionApi = (draftId, version) =>
  httpClient.get(
    `/api/Draft/${encodeURIComponent(draftId)}/version/${version}`
  );

export const getDraftVersionsApi = (draftId) =>
  httpClient.get(
    `/api/Draft/list/version/${encodeURIComponent(draftId)}`
  );

export const createDraftApi = (payload) =>
  httpClient.post("/api/Draft/Create", payload);

export const updateDraftApi = (draftId, payload) =>
  httpClient.put(
    `/api/Draft/${encodeURIComponent(draftId)}`,
    payload
  );

export const approveDraftApi = (draftId, version) =>
  httpClient.put(
    `/api/Draft/approve/${encodeURIComponent(draftId)}/version/${version}`
  );

export const removeDraftApi = (draftId) =>
  httpClient.delete(`/api/Draft/${encodeURIComponent(draftId)}`);

export const removeDraftVersionApi = (draftId, version) =>
  httpClient.delete(
    `/api/Draft/${encodeURIComponent(draftId)}/version/${version}`
  );

/* DRAFT PDF UPLOAD */

export const uploadDraftPdfApi = (formData) =>
  httpClient.post("/api/storage/uploadFile", formData);

/* MASTER DATA USED BY DRAFT FORM
   Category and Sub Category are imported from api.js.
*/

export const getCommunicationModesApi = () =>
  httpClient.post("/api/MasterData/CommunicationModes", {});

export const getGoPrefixesApi = () =>
  httpClient.post("/api/MasterData/GoPrefixes", {});

export const getLanguagesApi = () =>
  httpClient.post("/api/MasterData/Languages", {});
