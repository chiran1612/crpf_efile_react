import { httpClient } from "./httpClient";
import { ERRORS } from "../constants/messages";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);
// Build API Url safely
const buildUrl = (endpoint) => {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
};

//Common request headers
//Add authenctication/session here if required by backend
const getDefaultHeaders = () => {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
};

// Convert API response to JSON and handle errors consistently.
const handleResponse = async (response) => {
  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }
  if (!response.ok) {
    const message = data?.message || data?.error || ERRORS.COMMON.HTTP_STATUS(response.status);
    throw new Error(message);
  }
  return data;
};
/**
 * Generic POST API.
 *
 * @param {string} endpoint
 * @param {object|null} body
 * @param {object} options
 */
const post = async (endpoint, body = null, options = {}) => {
  const headers = {
    ...getDefaultHeaders(),
    ...(options.headers || {}),
  };
  const config = { method: "POST", headers };
  if (body !== null && body !== undefined) {
    config.body = JSON.stringify(body);
  }
  const response = await fetch(buildUrl(endpoint), config);
  return handleResponse(response);
};

// Generic GET API
const get = async (endpoint, options = {}) => {
  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };
  const response = await fetch(buildUrl(endpoint), { method: "GET", headers });
  return handleResponse(response);
};

//Master Data API's
export const getLanguages = async () => {
  return post("/api/MasterData/Languages", {});
};

// Add below getLanguages()

const unwrapMasterData = (response) => {
  const result = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(result) ? result : [];
};

// Categories
export const getDraftCategories = async (fileType = "E") => {
  const response = await httpClient.post(
    "/api/MasterData/SubjectCategoriesByfileType",
    { categoryType: fileType },
  );

  return unwrapMasterData(response);
};

// Subcategories
export const getDraftSubCategories = async (categoryCode) => {
  if (!categoryCode) return [];

  const response = await httpClient.post(
    "/api/MasterData/SubjectSubCategories",
    { categoryCode: Number(categoryCode) },
  );

  return unwrapMasterData(response);
};
// @param {"E"|"D"}
export const getSubjectCategoriesByFileType = async (fileType) => {
  return post("/api/MasterData/SubjectCategoriesByfileType", {
    categoryType: fileType,
  });
};
//Get subject/sub-category mappings (optionally filtered by main category code).
export const getAllSubjectSubCategories = async (categoryCode = null) => {
  return post("/api/MasterData/SubjectSubCategories", { categoryCode });
};

// Get subject based on sub-category.
// @param {string}
export const getSubjectBySubCategory = async (subCategoryCode) => {
  const query = new URLSearchParams({ subCategoryCode: subCategoryCode });
  return post(`/api/file/getSubjectBySubCategory?${query.toString()}`, {});
};

export const getApiBaseUrl = () => {
  return API_BASE_URL || window.location.origin;
};

export const api = {
  get,
  post,
  getLanguages,
  getSubjectCategoriesByFileType,
  getAllSubjectSubCategories,
  getSubjectBySubCategory,
  getDraftCategories,
  getDraftSubCategories,
};

export default api;
