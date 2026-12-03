import { ERRORS, HINTS } from "../../../constants/messages";
import { getUserContext } from "../../../api/httpClient";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// 1826 START
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
// 1826 END
import {
  getDataFormID,
  actionLabels,
  buildPdfList,
  closeFileService,
  deleteOrderService,
  extractApiError,
  extractApiFileInfo,
  fetchFileTocService,
  fetchFileViewService,
  fetchTocRowPdfBlobUrlService,
  formatDraftHtmlForNote,
  formatOrderPreviewService,
  getCreatedFileService,
  getFileMovementsService,
  getFileViewEventsService,
  getLinkedFilesService,
  getParkedFileService,
  getPendingGreenNoteService,
  hasContent,
  loadFileViewStateService,
  localDate,
  newId,
  noteDate,
  persistFileViewNotesService,
  reopenFileService,
  resolveFileForViewService,
  safeHtml,
  saveDraftContentToStorage,
  saveOrderService,
  sendBackFileService,
  sortRecentReceipts,
  toFileDetails,
  unlinkFileService,
} from "../services/fileViewService";
import reopenFileApi from "../api/file_reopen";
const EMPTY_TOC_ROWS = [];

export function useFileView({ demoTocReceipts = [], demoDraftOrders = [] } = {}) {
  const [dataFormId, setDataFormId] = useState(null);
  const { id } = useParams();
  const routeId = id ?? "";
  const [searchParams, setSearchParams] = useSearchParams();
  const section = searchParams.get("section");
  const navigate = useNavigate();
  // 1826 START
  const location = useLocation();
  // 1826 END
  const [workflowRevision, setWorkflowRevision] = useState(0);
  // Tag each response with its route ID so switching files cannot reuse the previous file's permissions.
  const [fileResponse, setFileResponse] = useState(null);
  const apiData = fileResponse?.routeId === routeId ? fileResponse.data : null;
  const [apiError, setApiError] = useState("");
  const [fileReload, setFileReload] = useState(0);
  const [apiFileInfo, setApiFileInfo] = useState(null);
  const [tocState, setTocState] = useState({ key: "", rows: [], error: "" });
  const tocBlobUrlRef = useRef("");
  const [reopenDialogOpen, setReopenDialogOpen] = useState(false);
  const [reopenRemarks, setReopenRemarks] = useState("");
  const [reopening, setReopening] = useState(false);
  // Resolve File No. aliases and Inbox IDs to the same stable local namespace.
  const resolved = useMemo(
    () => resolveFileForViewService(routeId),
    [routeId, workflowRevision]
  );
  const fileId = resolved.id;
  const pdfs = useMemo(() => buildPdfList(demoTocReceipts), [demoTocReceipts]);
  const editorRef = useRef(null);
  const splitRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(50);
  const [swapped, setSwapped] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [liveOrderPreview, setLiveOrderPreview] = useState("");
  const [notes, setNotes] = useState([]);
  const [references, setReferences] = useState([]);
  const [ready, setReady] = useState(false);
  const [workspace, setWorkspace] = useState("notes");
  const [ordinaryDraftId, setOrdinaryDraftId] = useState();
  const [ordinaryDraftRevision, setOrdinaryDraftRevision] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [versionIndex, setVersionIndex] = useState(0);
  const [dateFilter, setDateFilter] = useState("");
  const [numberFilter, setNumberFilter] = useState("");
  const [confirmedFromYellow, setConfirmedFromYellow] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [referenceKind, setReferenceKind] = useState("note");
  const [referenceTarget, setReferenceTarget] = useState("");
  const [selectedText, setSelectedText] = useState("");
  const [preview, setPreview] = useState(null);
  const [tocCategory, setTocCategory] = useState("TOC");
  const [selectedDraft, setSelectedDraft] = useState(null);
  const [draftOrders, setDraftOrders] = useState(demoDraftOrders);
  const [savedOrders, setSavedOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [draftTab, setDraftTab] = useState("order");
  const [draftText, setDraftText] = useState("");
  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("");
  const [activeAction, setActiveAction] = useState(null);
  const [workflowRemarks, setWorkflowRemarks] = useState("");
  const [workflowError, setWorkflowError] = useState("");
  const [workflowSubmitting, setWorkflowSubmitting] = useState(false);
  const fileID = apiData?.file.fileId;
  // 1826 START
  const [message, setMessage] = useState(
    () => location.state?.notice || location.state?.message || ""
  );
useEffect(() => {
    if (!fileID) return;
    getDataFormID({ fileId: fileID })
      .then((data) => setDataFormId(data))
      .catch((err) => console.error(err.message));
  }, [fileID]);

  useEffect(() => {
    if (location.state?.notice || location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);
  // 1826 END

  // UseEffect to view File & TOC
  useEffect(() => {
    if (!routeId) return;
    let cancelled = false;
    setApiError("");

    fetchFileViewService(routeId)
      .then((data) => {
        if (cancelled) return;
        setFileResponse({ routeId, data });
        // 18112026 START
        const info = extractApiFileInfo(data);
        if (info) setApiFileInfo(info);
        // 18112026 END
      })
      .catch((err) => {
        if (cancelled) return;
        setFileResponse(null);
        setApiError(err.response?.data?.errors || err.message);
      });

    // 18112026 START
    fetchFileTocService(routeId)
      .then((rows) => {
        if (cancelled) return;
        setTocState({ key: routeId, rows, error: "" });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("ViewFileToc failed:", err.response?.data || err.message);
        setTocState(previous => ({
          key: routeId,
          rows: previous.key === routeId ? previous.rows : [],
          error: err.response?.data?.message || err.message || "Could not load the file TOC.",
        }));
      });
    // 18112026 END

    return () => {
      cancelled = true;
    };
  }, [routeId, fileId, fileReload]);

  // 18112026 START
  useEffect(() => {
    return () => {
      if (tocBlobUrlRef.current) {
        URL.revokeObjectURL(tocBlobUrlRef.current);
        tocBlobUrlRef.current = "";
      }
    };
  }, []);
  // 18112026 END

  useEffect(() => {
    const refresh = () => setWorkflowRevision((value) => value + 1);
    window.addEventListener("selo-created-files-updated", refresh);
    window.addEventListener("selo-inbox-files-updated", refresh);
    window.addEventListener("selo-file-view-actions-updated", refresh);
    return () => {
      window.removeEventListener("selo-created-files-updated", refresh);
      window.removeEventListener("selo-inbox-files-updated", refresh);
      window.removeEventListener("selo-file-view-actions-updated", refresh);
    };
  }, []);

  // Load file-scoped local data whenever fileId changes
  useEffect(() => {
    setReady(false);
    setOrdinaryDraftId(undefined);
    const { saved, orders, draftContent } = loadFileViewStateService(
      fileId,
      resolved.file?.fileNo
    );
    setNotes(saved.notes);
    setReferences(saved.references);
    setSavedOrders(orders);
    setSelectedOrder(null);
    setDraftText(draftContent.draftText);
    setHeaderText(draftContent.headerText);
    setFooterText(draftContent.footerText);
    setLiveOrderPreview("");
    const pending = saved.notes.find((note) => note.type === "green" && note.sent !== true);
    setWorkspace(pending ? "green" : "notes");
    setEditingId(pending?.id ?? null);
    setNoteText(pending?.content ?? "");
    setVersionIndex(pending ? pending.versions.length - 1 : 0);
    setPreview(null);
    setTocCategory("TOC");
    setSelectedDraft(null);
    setConfirmedFromYellow(false);
    setReady(true);
  }, [fileId, resolved.file?.fileNo]);

  // Persist notes and references to localStorage
  useEffect(() => {
    if (!ready || !fileId) return;
    try {
      persistFileViewNotesService(fileId, notes, references);
    } catch {
      setMessage(ERRORS.FILE_VIEW.PERSIST_NOTES_FAILED);
    }
  }, [ready, fileId, notes, references]);

  // Listen for note reference clicks from editor
  useEffect(() => {
    const open = (event) => {
      const ref = references.find((item) => item.id === event.detail);
      if (ref) setPreview({ kind: ref.kind, target: ref.target });
    };
    window.addEventListener("file-note-reference", open);
    return () => window.removeEventListener("file-note-reference", open);
  }, [references]);

  // ---------------- Derived State ----------------
  const dataform_id = useMemo(
      () => getCreatedFileService(fileId, resolved),
      [fileId, resolved, workflowRevision]
    );
  const createdFile = useMemo(
    () => getCreatedFileService(fileId, resolved),
    [fileId, resolved, workflowRevision]
  );

  const isOrdinaryFile = apiData?.file.fileType === "E";
  const fileMovements = useMemo(
    () => getFileMovementsService(fileId),
    [fileId, workflowRevision]
  );
  const linkedFiles = useMemo(
    () => getLinkedFilesService(fileId),
    [fileId, workflowRevision]
  );
  const parkedFile = useMemo(
    () => getParkedFileService(fileId),
    [fileId, workflowRevision]
  );
  const fileViewEvents = useMemo(
    () => getFileViewEventsService(fileId),
    [fileId, workflowRevision]
  );

  const apiFile = apiData?.file;
  const apiSubject = apiData?.fileMetaDataView?.subject;
  const apiDetails = useMemo(() => (apiData ? toFileDetails(apiData) : null), [apiData]);
  const isClosed = apiFile?.state === "CLOSED" && apiFile?.isClosed === "Y";
  const isParked = apiFile ? apiFile.state === "PARK" : !!parkedFile;
  const canSend = !isParked && (!!resolved.inbox || resolved.file?.status === "Created");
  // JSP hides this action on closed and parked files. For active files, the current holder's post must match the user's post.
  const canPutInReceipt = Boolean(routeId && apiFile && !isClosed && !isParked &&
    (apiFile.state !== "ACTIVE" || String(apiFile.currentlyWithPostId) === String(getUserContext().posts)));
  const canSendBack = !isParked && !!resolved.inbox && !!resolved.inbox.sentBy.trim();
  const canClose = !isParked && !!apiFile;
  const disabledActions = {
    send: !canSend,
    sendBack: !canSendBack,
    close: !canClose,
  };

  const current = notes.find((note) => note.id === editingId);
  // Only sent/finalized Green Notes are visible in the main screen.
  const greenNotes = useMemo(
    () => notes.filter((note) => note.type === "green" && note.sent === true),
    [notes]
  );
  const pendingGreen = useMemo(
    () => notes.find((note) => note.type === "green" && note.sent !== true) ?? null,
    [notes]
  );
  const visibleNotes = useMemo(
    () =>
      greenNotes.filter(
        (note, index) =>
          (!dateFilter || noteDate(note) === dateFilter) &&
          (!numberFilter.trim() || String(index + 1) === numberFilter.trim())
      ),
    [greenNotes, dateFilter, numberFilter]
  );
  const isDirty = current
    ? safeHtml(noteText) !== safeHtml(current.content)
    : hasContent(noteText);
  const latestYellow = [...notes].reverse().find((note) => note.type === "yellow");

  // 18112026 START
  const currentToc = tocState.key === routeId ? tocState : null;
  const activeTocRows = currentToc?.rows ?? EMPTY_TOC_ROWS;

  const recentReceipts = useMemo(() => sortRecentReceipts(activeTocRows), [activeTocRows]);
  // 18112026 END

  const greenNumber = (note) => greenNotes.findIndex((item) => item.id === note.id) + 1;
  const previewNote = notes.find((n) => n.id === preview?.target);

  // 18112026 START
  const previewPdf = preview?.url
    ? { id: preview.target, label: preview.label || "Receipt PDF", url: preview.url }
    : pdfs.find((p) => p.id === preview?.target);
  // 18112026 END

  // ---------------- Split Pane Resize Handlers ----------------

  const clampWidth = (width) => Math.max(25, Math.min(75, width));

  const updateSplit = (clientX) => {
    const bounds = splitRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width <= 0) return;
    setLeftWidth(clampWidth(((clientX - bounds.left) / bounds.width) * 100));
  };

  const beginResize = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizing(true);
    updateSplit(event.clientX);
  };

  const resizeWithPointer = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      updateSplit(event.clientX);
    }
  };

  const endResize = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setResizing(false);
  };

  const resizeWithKeyboard = (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setLeftWidth((currentWidth) =>
        clampWidth(currentWidth + (event.key === "ArrowLeft" ? -5 : 5))
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      setLeftWidth(25);
    } else if (event.key === "End") {
      event.preventDefault();
      setLeftWidth(75);
    }
  };

  // ---------------- Workflow & Section Handlers ----------------

  const handleReopen = () => {
    setReopenRemarks("");
    setReopenDialogOpen(true);
  };

const handleConfirmReopen = async (remarks) => {
  const trimmedRemarks = String(remarks ?? "").trim();

  if (!trimmedRemarks) return;

  if (!fileId) {
    alert(ERRORS.COMMON.ENCRYPTED_DOC_ID_NOT_FOUND);
    return;
  }

  try {
    setReopening(true);

    const response = await reopenFileApi(fileId, trimmedRemarks);

    console.log("Reopen file response:", response);

    setReopenDialogOpen(false);

    setFileReload((value) => value + 1);

    window.dispatchEvent(
      new Event("selo-created-files-updated")
    );

    window.dispatchEvent(
      new Event("selo-inbox-files-updated")
    );

    alert(HINTS.FILE_VIEW.REOPEN_SUCCESS);

  } catch (error) {
    console.error("Failed to reopen file:", error);

    alert(
      error?.response?.data?.message ||
      error?.response?.data?.errors ||
      error?.message ||
      ERRORS.FILE_VIEW.REOPEN_FAILED
    );
  } finally {
    setReopening(false);
  }
};

  const openSection = (next) => {
    setActiveAction(null);
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);
      params.set("section", next);
      return params;
    });
  };

  const closeSection = () =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        params.delete("section");
        return params;
      },
      { replace: true }
    );

  const openSendScreen = (includeNote) => {
    if (isParked) {
      setActiveAction(null);
      setMessage(ERRORS.FILE_VIEW.UNPARK_BEFORE_SEND);
      return;
    }
    if (workspace === "green" && isDirty) {
      setActiveAction(null);
      setMessage(ERRORS.FILE_VIEW.SAVE_GREEN_BEFORE_SEND);
      return;
    }
    if (!includeNote && getPendingGreenNoteService(fileId)) {
      setActiveAction(null);
      setMessage(
        ERRORS.FILE_VIEW.PENDING_GREEN_BEFORE_SEND
      );
      return;
    }
    const statusFile = resolved.file;
    if (!statusFile || (statusFile.status !== "Created" && !resolved.inbox)) {
      setMessage(ERRORS.FILE_VIEW.NOT_AVAILABLE_FOR_SEND);
      return;
    }
    const params = new URLSearchParams({ note: includeNote ? "1" : "0" });
    if (resolved.inbox) params.set("source", "inbox");
    params.append("id", fileId);
    setActiveAction(null);
    navigate(`/files/send?${params.toString()}`, {
      state: {
        fileIds: [fileId],
        includeNote,
        source: resolved.inbox ? "inbox" : "created",
      },
    });
  };

  const handleFileAction = (action) => {
    // Guard callbacks too: a hidden action must not run on a parked file.
    // Apply the same rule at the click handler as at the toolbar.
    if (action === "putInReceipt" && !canPutInReceipt) return;
    if (isParked && !["movement", "details", "linkFile", "park"].includes(action)) {
      setActiveAction(null);
      setMessage(ERRORS.FILE_VIEW.PARKED_ACTION_BLOCKED);
      return;
    }
    if (disabledActions[action]) {
      setMessage(ERRORS.FILE_VIEW.ACTION_UNAVAILABLE(actionLabels[action]));
      return;
    }
    if (action === "movement" || action === "details") {
      openSection(action);
    } else {
      setWorkflowRemarks("");
      setWorkflowError("");
      setActiveAction(action);
    }
  };

  


const submitWorkflowDecision = async ({ remarks: dialogRemarks } = {}) => {
  if (activeAction !== "sendBack" && activeAction !== "close") {
    return;
  }

  if (isParked) {
    setActiveAction(null);
    setMessage(ERRORS.FILE_VIEW.UNPARK_BEFORE_SENDBACK_CLOSE);
    return;
  }

  // CloseFileDialog supplies remarks through its onConfirm object.
  // Send Back continues using workflowRemarks from its TextField.
  const remarks = String(
    activeAction === "close" ? dialogRemarks ?? "" : workflowRemarks
  ).trim();

  if (!remarks) {
    setWorkflowError(ERRORS.COMMON.REMARKS_REQUIRED);
    return;
  }

  if (activeAction === "close" && !fileId) {
    setWorkflowError(ERRORS.COMMON.ENCRYPTED_DOC_ID_NOT_FOUND);
    return;
  }

  setWorkflowSubmitting(true);
  setWorkflowError("");

  try {
    if (activeAction === "sendBack") {
      const result = await sendBackFileService(fileId, remarks);

      setMessage(
        HINTS.FILE_VIEW.SENDBACK_SUCCESS(result.fileNo, result.recipient)
      );
    } else {
      setActiveAction(null);
      setWorkflowRemarks("");
      setWorkflowError("");
      navigate("/files/closed");
      return;
    }

    setActiveAction(null);
    setWorkflowRemarks("");
    setWorkflowError("");

  } catch (error) {
    setWorkflowError(
      extractApiError(error, ERRORS.FILE_VIEW.WORKFLOW_UPDATE_FAILED)
    );
  } finally {
    setWorkflowSubmitting(false);
  }
};




  // ---------------- Note & Reference Handlers ----------------

  const startNote = (type, note) => {
    if (type === "green") {
      if (!canSend) {
        setMessage(ERRORS.FILE_VIEW.NOTE_DESK_UNAVAILABLE);
        return;
      }
      if (note?.sent) {
        setMessage(ERRORS.FILE_VIEW.GREEN_NOTE_READONLY);
        return;
      }
      if (pendingGreen && pendingGreen.id !== note?.id) {
        note = pendingGreen;
        setMessage(
          HINTS.FILE_VIEW.RESUMED_PENDING_GREEN
        );
      }
    }
    setWorkspace(type);
    setEditingId(note?.id ?? null);
    setConfirmedFromYellow(false);
    setNoteText(note?.content ?? "");
    setVersionIndex(note ? note.versions.length - 1 : 0);
    setPreview(null);
  };

  const persist = (type, leave = false) => {
    if (type === "green" && !canSend) {
      setMessage(ERRORS.FILE_VIEW.NOTE_DESK_EDIT_UNAVAILABLE);
      return false;
    }
    if (type === "green" && (current?.sent || (pendingGreen && current?.id !== pendingGreen.id))) {
      setMessage(ERRORS.FILE_VIEW.GREEN_NOTE_PENDING_RESUME);
      return false;
    }
    const html = safeHtml(editorRef.current?.getContent() ?? noteText);
    if (!hasContent(html)) {
      setMessage(ERRORS.FILE_VIEW.EMPTY_NOTE);
      return false;
    }

    const now = new Date().toLocaleString();
    const updatedDate = localDate();
    const versions = current
      ? current.content === html
        ? current.versions
        : [...current.versions, html]
      : [html];
    const nextId = current?.id ?? newId();
    const nextNote = current
      ? { ...current, type, content: html, versions, updatedAt: now, updatedDate, sent: false }
      : {
          id: nextId,
          type,
          content: html,
          versions,
          createdAt: now,
          updatedAt: now,
          updatedDate,
          sent: false,
        };
    const nextNotes = current
      ? notes.map((item) => (item.id === current.id ? nextNote : item))
      : [...notes, nextNote];

    try {
      persistFileViewNotesService(fileId, nextNotes, references);
    } catch {
      setMessage(ERRORS.FILE_VIEW.SAVE_GREEN_NOTE_FAILED);
      return false;
    }

    setNotes(nextNotes);
    setEditingId(nextId);
    setVersionIndex(versions.length - 1);
    setNoteText(html);
    setMessage(
      type === "green"
        ? HINTS.FILE_VIEW.GREEN_NOTE_SAVED
        : HINTS.FILE_VIEW.YELLOW_NOTE_SAVED
    );
    if (leave) {
      setWorkspace("notes");
      setEditingId(null);
    }
    return true;
  };

  const confirm = () => {
    if (workspace !== "yellow" || !current || !ready) return;
    const html = safeHtml(editorRef.current?.getContent() ?? noteText);
    if (!hasContent(html)) {
      setMessage(ERRORS.FILE_VIEW.EMPTY_YELLOW_NOTE);
      return;
    }

    const now = new Date().toLocaleString();
    const updatedDate = localDate();
    const existingGreen = pendingGreen ?? getPendingGreenNoteService(fileId);
    const nextGreen = existingGreen
      ? {
          ...existingGreen,
          content: html,
          versions:
            existingGreen.content === html
              ? existingGreen.versions
              : [...existingGreen.versions, html],
          updatedAt: now,
          updatedDate,
          sent: false,
        }
      : {
          ...current,
          type: "green",
          content: html,
          versions:
            current.content === html ? current.versions : [...current.versions, html],
          updatedAt: now,
          updatedDate,
          sent: false,
        };

    const nextNotes = existingGreen
      ? notes
          .filter((item) => item.id !== current.id)
          .map((item) => (item.id === existingGreen.id ? nextGreen : item))
      : notes.map((item) => (item.id === current.id ? nextGreen : item));

    try {
      persistFileViewNotesService(fileId, nextNotes, references);
    } catch {
      setMessage(ERRORS.FILE_VIEW.CONFIRM_YELLOW_FAILED);
      return;
    }

    setNotes(nextNotes);
    setWorkspace("green");
    setEditingId(nextGreen.id);
    setNoteText(html);
    setVersionIndex(nextGreen.versions.length - 1);
    setConfirmedFromYellow(true);
    setMessage(
      existingGreen
        ? HINTS.FILE_VIEW.YELLOW_CONFIRMED_UPDATED
        : HINTS.FILE_VIEW.YELLOW_CONFIRMED_NEW
    );
  };

  const discard = () => {
    if (!window.confirm(HINTS.FILE_VIEW.DISCARD_NOTE_CONFIRM)) return;
    if (editingId) {
      setNotes((items) => items.filter((item) => item.id !== editingId));
    }
    setEditingId(null);
    setNoteText("");
    setWorkspace("notes");
    setConfirmedFromYellow(false);
    setMessage(HINTS.FILE_VIEW.NOTE_DISCARDED);
  };

  const openReference = () => {
    const selected = editorRef.current?.getSelectedText() ?? "";
    if (!selected) {
      setMessage(ERRORS.FILE_VIEW.SELECT_TEXT_FOR_REF);
      return;
    }
    editorRef.current?.rememberSelection();
    setSelectedText(selected);
    setReferenceKind("note");
    setReferenceTarget("");
    setReferenceOpen(true);
  };

  const attachReference = () => {
    if (!referenceTarget) {
      setMessage(ERRORS.FILE_VIEW.SELECT_NOTE_OR_PDF);
      return;
    }
    const refId = newId();
    const label =
      referenceKind === "note"
        ? `Green Note ${greenNotes.findIndex((n) => n.id === referenceTarget) + 1}`
        : pdfs.find((p) => p.id === referenceTarget)?.label ?? "PDF";
    if (!editorRef.current?.insertReference(refId, label)) {
      setMessage(ERRORS.FILE_VIEW.SELECTION_LOST);
      setReferenceOpen(false);
      return;
    }
    setReferences((items) => [
      ...items,
      { id: refId, kind: referenceKind, target: referenceTarget, label },
    ]);
    setNoteText(editorRef.current.getContent());
    setReferenceOpen(false);
    setMessage(HINTS.FILE_VIEW.REF_ATTACHED);
  };

  const showReference = (event) => {
    const anchor = event.target.closest("a[data-file-reference]");
    const ref = references.find(
      (item) => item.id === anchor?.getAttribute("data-file-reference")
    );
    if (ref) {
      event.preventDefault();
      setPreview({ kind: ref.kind, target: ref.target });
    }
  };

  // ---------------- TOC, Draft, Order & Linked Files Handlers ----------------

  // 18112026 START
  const handleOpenTocPdf = async (row) => {
    if (!row?.childId) {
      setPreview({ kind: "pdf", target: row.id });
      return;
    }
    try {
      const blobUrl = await fetchTocRowPdfBlobUrlService(row);
      if (!blobUrl) {
        setMessage(ERRORS.FILE_VIEW.TOC_PDF_UNAVAILABLE);
        return;
      }
      if (tocBlobUrlRef.current) {
        URL.revokeObjectURL(tocBlobUrlRef.current);
      }
      tocBlobUrlRef.current = blobUrl;
      setPreview({
        kind: "pdf",
        target: row.id,
        label: `Receipt ${row.receiptNo}`,
        url: blobUrl,
      });
    } catch {
      setMessage(ERRORS.FILE_VIEW.TOC_PDF_LOAD_FAILED);
    }
  };
  // 18112026 END

  const updateLiveOrderPreview = useCallback((value) => {
    setLiveOrderPreview((previous) => (previous === value ? previous : value));
  }, []);

  const openDraftOrder = (draft) => {
    setSelectedDraft(draft);
    setLiveOrderPreview("");
    setDraftText(draft.body);
    setWorkspace("draft");
    setDraftTab("prepared");
    setPreview(null);
    setMessage(HINTS.FILE_VIEW.DRAFT_OPENED_MOCK(draft.orderNo));
  };

  const saveOrder = (row) => {
    const { ok, next } = saveOrderService(fileId, savedOrders, row);
    if (!ok) {
      setMessage(ERRORS.FILE_VIEW.SAVE_ORDER_FAILED);
      return false;
    }
    setSavedOrders(next);
    setSelectedOrder(row);
    const body = formatOrderPreviewService(row, createdFile?.subCategory ?? "Data Form");
    setLiveOrderPreview(body);
    setSelectedDraft({
      id: row.id,
      orderNo: row.orderNo,
      subject: row.subject,
      status: row.status,
      approvedBy: row.approvedBy,
      updatedOn: new Date(row.updatedOn).toLocaleString(),
      body,
    });
    setMessage(HINTS.FILE_VIEW.ORDER_SAVED(row.orderNo));
    return true;
  };

  const openSavedOrder = (row) => {
    setSelectedOrder(row);
    const body = formatOrderPreviewService(row, createdFile?.subCategory ?? "Data Form");
    setLiveOrderPreview(body);
    setSelectedDraft({
      id: row.id,
      orderNo: row.orderNo,
      subject: row.subject,
      status: row.status,
      approvedBy: row.approvedBy,
      updatedOn: new Date(row.updatedOn).toLocaleString(),
      body,
    });
    setWorkspace("draft");
    setDraftTab("prepared");
    setPreview(null);
  };

  const editSavedOrder = (row) => {
    setSelectedOrder(row);
    setLiveOrderPreview(
      formatOrderPreviewService(row, createdFile?.subCategory ?? "Data Form")
    );
    setWorkspace("draft");
    setDraftTab("order");
    setPreview(null);
  };

  const saveDraftContent = () => {
    try {
      saveDraftContentToStorage(fileId, { headerText, draftText, footerText });
      setMessage(HINTS.FILE_VIEW.DRAFT_SAVED_BROWSER);
    } catch {
      setMessage(ERRORS.FILE_VIEW.SAVE_DRAFT_FAILED);
    }
  };

  const deleteSavedOrder = (row) => {
    if (!window.confirm(HINTS.FILE_VIEW.DELETE_ORDER_CONFIRM(row.orderNo))) return;
    const { ok, next } = deleteOrderService(fileId, savedOrders, row.id);
    if (!ok) {
      setMessage(ERRORS.FILE_VIEW.DELETE_ORDER_FAILED);
      return;
    }
    setSavedOrders(next);
    if (selectedOrder?.id === row.id) {
      setSelectedOrder(null);
      setSelectedDraft(null);
      setLiveOrderPreview("");
    }
    setMessage(HINTS.FILE_VIEW.ORDER_DELETED);
  };

  const copyDraftToNote = () => {
    if (!selectedDraft) return;
    if (!canSend) {
      setMessage(ERRORS.FILE_VIEW.NOT_AVAILABLE_FOR_GREEN_NOTE);
      return;
    }
    if (pendingGreen) {
      setWorkspace("green");
      setEditingId(pendingGreen.id);
      setNoteText(pendingGreen.content);
      setVersionIndex(pendingGreen.versions.length - 1);
      setMessage(
        HINTS.FILE_VIEW.PENDING_GREEN_BEFORE_COPY
      );
      return;
    }
    setEditingId(null);
    setConfirmedFromYellow(false);
    setVersionIndex(0);
    setNoteText(
      formatDraftHtmlForNote(selectedDraft.orderNo, liveOrderPreview, draftText)
    );
    setWorkspace("green");
    setMessage(HINTS.FILE_VIEW.DRAFT_COPIED_TO_NOTE);
  };

  const unlinkFile = (row) => {
    if (!window.confirm(HINTS.FILE_VIEW.UNLINK_FILE_CONFIRM(row.fileNo))) return;
    try {
      const removed = unlinkFileService(fileId, row.id);
      if (removed) {
        setMessage(HINTS.FILE_VIEW.FILE_UNLINKED(row.fileNo));
      }
    } catch {
      setMessage(ERRORS.FILE_VIEW.UNLINK_FAILED);
    }
  };

  const openLinkedFile = (row) => {
    const record = getLinkedFilesService(fileId).find((item) => item.id === row.id);
    navigate(`/files/view/${encodeURIComponent(record?.targetId || row.fileNo)}`);
  };

  const handleBackFromWorkspace = () => {
    if (
      isDirty &&
      (workspace === "green" || workspace === "yellow") &&
      !window.confirm(
        HINTS.FILE_VIEW.UNSAVED_CHANGES_CONFIRM
      )
    ) {
      return;
    }
    setWorkspace("notes");
    setEditingId(null);
    setNoteText("");
    setConfirmedFromYellow(false);
    if (pendingGreen) {
      setMessage(
        HINTS.FILE_VIEW.PENDING_GREEN_BACK_NOTICE
      );
    }
  };

  const handleTocCategoryChange = (next) => {
    setTocCategory(next);
    setPreview(next === "All" && pdfs.length ? { kind: "pdf", target: pdfs[0].id } : null);
  };

  const removeMockDraftOrder = (row) => {
    if (!window.confirm(HINTS.FILE_VIEW.REMOVE_MOCK_DRAFT_CONFIRM(row.orderNo))) return;
    setDraftOrders((items) => items.filter((item) => item.id !== row.id));
    setMessage(HINTS.FILE_VIEW.DRAFT_REMOVED_MOCK);
  };

  return {
    dataFormId,
    // Route & section
    section,
    fileId,
    resolved,
    closeSection,
    // API & file metadata
    apiData,
    apiFile,
    apiSubject,
    apiDetails,
    apiFileInfo,
    apiError,
    createdFile,
    isOrdinaryFile,
    fileMovements,
    fileViewEvents,
    linkedFiles,
    parkedFile,
    isClosed,
    isParked,
    disabledActions,
    canPutInReceipt,
    receiptTargetId: routeId,
    setFileReload,

    // Reopen dialog
    reopenDialogOpen,
    setReopenDialogOpen,
    reopenRemarks,
    setReopenRemarks,
    reopening,
    handleReopen,
    handleConfirmReopen,

    // Split pane
    splitRef,
    editorRef,
    leftWidth,
    setLeftWidth,
    swapped,
    setSwapped,
    resizing,
    beginResize,
    resizeWithPointer,
    endResize,
    resizeWithKeyboard,

    // Notes & workspace
    workspace,
    setWorkspace,
    ordinaryDraftId,
    setOrdinaryDraftId,
    ordinaryDraftRevision,
    setOrdinaryDraftRevision,
    editingId,
    noteText,
    setNoteText,
    versionIndex,
    setVersionIndex,
    dateFilter,
    setDateFilter,
    numberFilter,
    setNumberFilter,
    confirmedFromYellow,
    current,
    greenNotes,
    pendingGreen,
    visibleNotes,
    isDirty,
    latestYellow,
    greenNumber,
    startNote,
    persist,
    confirm,
    discard,
    handleBackFromWorkspace,

    // References & previews
    references,
    referenceOpen,
    setReferenceOpen,
    referenceKind,
    setReferenceKind,
    referenceTarget,
    setReferenceTarget,
    selectedText,
    openReference,
    attachReference,
    showReference,
    preview,
    setPreview,
    previewNote,
    previewPdf,

    // TOC & PDFs
    pdfs,
    tocCategory,
    setTocCategory,
    activeTocRows,
    tocError: currentToc?.error,
    recentReceipts,
    handleOpenTocPdf,
    handleTocCategoryChange,

    // Drafts & orders
    draftTab,
    setDraftTab,
    draftText,
    setDraftText,
    liveOrderPreview,
    setLiveOrderPreview,
    updateLiveOrderPreview,
    headerText,
    setHeaderText,
    footerText,
    setFooterText,
    selectedDraft,
    draftOrders,
    savedOrders,
    selectedOrder,
    setSelectedOrder,
    openDraftOrder,
    saveOrder,
    openSavedOrder,
    editSavedOrder,
    saveDraftContent,
    deleteSavedOrder,
    copyDraftToNote,
    removeMockDraftOrder,

    // Linked files & workflow actions
    unlinkFile,
    openLinkedFile,
    activeAction,
    setActiveAction,
    workflowRemarks,
    setWorkflowRemarks,
    workflowError,
    setWorkflowError,
    workflowSubmitting,
    message,
    setMessage,
    handleFileAction,
    submitWorkflowDecision,
    openSendScreen,
  };
}