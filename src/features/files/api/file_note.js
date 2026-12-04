
import { httpClient } from "../../../api/httpClient";

// Load the current user's unsent Green Note for a file
export const getDraftNoteApi = async (fileId) => {
  const response = await httpClient.post("/api/file/GetDraftNote", {
    documentId: String(fileId),
  });

  return response.data;
};

// Save or update the Green Note
export const saveGreenNoteApi = async (fileId, noteContent) => {
  const response = await httpClient.post("/api/file/savegreennotes", {
    fileId: String(fileId),
    noteContent: noteContent,
  });

  return response.data;
};

// Discard the Green Note
export const discardGreenNoteApi = async (fileId, noteId) => {
  const response = await httpClient.post("/api/file/discardGreenNote", {
    fileId: String(fileId),
    noteId: String(noteId),
  });

  return response.data;
};

// Load previously saved/finalized Green Notes
export const getApprovedNotesApi = async (fileId) => {
  const response = await httpClient.post("/api/file/GetApprovedNote", {
    documentId: String(fileId),
  });

  return response.data;
};

// Save or update Yellow Note
export const saveYellowNoteApi = async (
  fileId,
  noteContent,
  createdByPostId,
  createdByName
) => {
  const response = await httpClient.post("/api/file/saveYellowNotes", {
    documentId: String(fileId),
    noteContent,
    createdByPostId: Number(createdByPostId),
    createdByName,
  });

  return response.data;
};

// Fetch Yellow Notes
export const getYellowNotesApi = async (fileId) => {
  const response = await httpClient.post("/api/file/getYellowNotes", {
    documentId: String(fileId),
  });

  return response.data;
};

// Discard Yellow Note
export const discardYellowNoteApi = async (
  yellowNoteId,
  createdByPostId,
  createdByName
) => {
  const response = await httpClient.post("/api/file/discardYellowNote", {
    yellownoteId: String(yellowNoteId),
    createdByPostId: Number(createdByPostId),
    createdByName,
  });

  return response.data;
};

// Convert Yellow Note to Green Note
export const convertYellowNoteToGreenApi = async (
  yellowNoteId,
  createdByPostId,
  createdByName
) => {
  const response = await httpClient.post(
    "/api/file/convertYellowNotesToGreenNotes",
    {
      yellownoteId: String(yellowNoteId),
      createdByPostId: Number(createdByPostId),
      createdByName,
    }
  );

  return response.data;
};
