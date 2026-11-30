import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// 1826 START
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
// 1826 END
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Button, TextField } from "@mui/material";
import DraftPdfViewer from "./DraftPdfViewer";
import { OrdinaryDraftWorkspace, OrdinaryDraftList } from "../components/draft/OrdinaryDraftController";
import FileToc, { demoTocReceipts } from "./FileToc";
import { AllMergedPdfs, DataFormList, LinkedFiles, PreparedList, ReferencesPanel, demoDraftOrders } from "./FileRightPanels";
import NoteEditorController from "../../../components/common/NoteEditorController/NoteEditorController";
import { FileViewHeader } from "./FileViewHeader";
import { FileViewModal } from "./FileViewModal";
import OrderDetailsPanel from "../components/OrderDetailsPanel";
import DataFormOrdersTable from "../components/DataFormOrdersTable";
import PreparedOrderTable from "../components/PreparedOrderTable";
import { readCreatedFiles, readOrders, writeOrders } from "../store/dataFormStorage";
import { formatSavedOrderPreview } from "../store/orderPreview";
import "./css/FileView.css";
import "./css/FileViewResizable.css";
import "./css/FileViewNotes.css";
import "./css/FileViewVisual.css";
import "./css/FileToc.css";
import "./css/FileRightPanels.css";
import "./css/FileViewWorkflowPanels.css";
import AttachReceiptsModal from "../components/AttachReceiptsModal";
import { findFileForView, migrateLegacyFileViewKeys, readParkedFile, readLinkedFileRecords, closeFileFromView, sendBackFileFromView, readFileViewEvents, unlinkFileFromFile } from "../store/fileWorkflow";
import { FileDetailsSection, FileMovementSection, FileLinkDialog, FileParkDialog } from "./FileViewWorkflowPanels";
import { readFileMovements } from "../store/createdFilesStorage";
import { fileViewNotesKey, getPendingGreenNote, readFileViewNotes } from "../store/fileViewMockStore";
import {getTocRowPdfApi,viewFileApi, viewFileTocApi, closeFileApi,reopenFileApi} from "../api/file_view";
const actionLabels = { movement: "Movement", details: "Details", send: "Send", sendBack: "Send Back", linkFile: "Link File", putInReceipt: "Put in Receipt", park: "Park", close: "Close" };

const pdfs = [{ id: "sample-receipt", label: "Sample Receipt PDF", url: "/documents/sample-receipt.pdf" }, ...demoTocReceipts.map(row => ({ id: row.id, label: `Receipt ${row.receiptNo}`, url: row.pdfUrl }))];
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const hasContent = (html) => !!html.replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/gi, " ").trim() || /<(img|table|video)\b/i.test(html);
const draftContentKey = (id) => `selo-draft-content:${id}`;
const readDraftContent = (id) => {
  try {
    const raw = JSON.parse(localStorage.getItem(draftContentKey(id)) || "null");
    return { headerText: raw?.headerText ?? "", draftText: raw?.draftText ?? "", footerText: raw?.footerText ?? "" };
  }
  catch {
    return { headerText: "", draftText: "", footerText: "" };
  }
};
const localDate = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const noteDate = (note) => {
  if (note.updatedDate)
    return note.updatedDate; const d = new Date(note.updatedAt); return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const safeHtml = (html) => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,iframe,object,embed,form,style,link,meta").forEach(node => node.remove());
  doc.querySelectorAll("*").forEach(node => {
    [...node.attributes].forEach(attr => {
      const key = attr.name.toLowerCase();
      if (key.startsWith("on") || (key === "href" && /^(javascript|data):/i.test(attr.value)) || (key === "src" && /^(javascript|data):/i.test(attr.value)))
        node.removeAttribute(attr.name);
    });
  });
  return doc.body.innerHTML;
};
const toFileDetails = (data) => {
  const file = data?.file ?? {};
  const meta = data?.fileMetaDataView ?? {};
  return {
    fileNo: file.fileNumber || file.fileId,
    fileType: file.fileType === "D" ? "D" : "E",
    language: meta.language,
    mainCategory: meta.category,
    subCategory: meta.subCategory,
    subject: meta.subject,
    remarks: meta.remarks,
    previousReferences: meta.previousReferences,
    laterReferences: meta.laterReferences,
  };
};

export default function FileView() {
  const { id } = useParams();
  const routeId = id ?? "";
  const [searchParams, setSearchParams] = useSearchParams();
  const section = searchParams.get("section");
  const [workflowRevision, setWorkflowRevision] = useState(0);
  const [apiData, setApiData] = useState(null);
  const [apiError, setApiError] = useState("");
  const [fileReload, setFileReload] = useState(0);
  const [apiFileInfo, setApiFileInfo] = useState(null);
  const [tocState, setTocState] = useState({ key: "", rows: [] });
  const tocBlobUrlRef = useRef("");
  const [reopenDialogOpen, setReopenDialogOpen] = useState(false);
  const [reopenRemarks, setReopenRemarks] = useState("");
  const [reopening, setReopening] = useState(false);

  const handleReopen = () => {
  setReopenRemarks("");
  setReopenDialogOpen(true);
};
  
const handleConfirmReopen = async () => {
  const remarks = reopenRemarks.trim();

  if (!remarks) {
    alert("Please enter remarks.");
    return;
  }

  // fileId is the encrypted document ID from the URL.
  const encryptedId = fileId;

  if (!encryptedId) {
    alert("Encrypted document ID not found.");
    return;
  }

  try {
    setReopening(true);

    const response = await reopenFileApi(encryptedId, remarks);

    console.log("Reopen file response:", response);

    setReopenDialogOpen(false);
    setReopenRemarks("");

    // Refresh ViewFile API data.
    setFileReload(value => value + 1);

    // Refresh file listings.
    window.dispatchEvent(new Event("selo-created-files-updated"));
    window.dispatchEvent(new Event("selo-inbox-files-updated"));

    alert("File reopened successfully.");

  } catch (error) {
    console.error("Failed to reopen file:", error);

    alert(
      error?.response?.data?.message ||
      error?.response?.data?.errors ||
      error?.message ||
      "Failed to reopen file."
    );
  } finally {
    setReopening(false);
  }
};

  // UseEffect to view File
  useEffect(() => {
    if (!routeId) return;
    let cancelled = false;
    setApiError("");

    viewFileApi(routeId)
      .then(json => {
        if (cancelled) return;
        if (json.status !== 200) throw new Error(json.errors || "ViewFile failed");
        setApiData(json.data);
        // 18112026 START
      const fileData = json?.data?.file;
      const meta = json?.data?.fileMetaDataView;
      if (fileData || meta) {
        setApiFileInfo({
          fileNo: meta?.file_code || fileData?.fileId || fileData?.fileNumber || "",
          subject: meta?.subject || "",
        });
      }
      // 18112026 END
      })
      .catch(err => {
        if (cancelled) return;
        setApiData(null);
        setApiError(err.response?.data?.errors || err.message);
      });
// 18112026 START
  viewFileTocApi(fileId)
    .then((json) => {
      if (cancelled) return;
      const list = Array.isArray(json?.data?.tocList) ? json.data.tocList : [];
      setTocState({
        key: fileId,
        rows: list.map((row, idx) => ({
          id: String(row.id ?? row.childId ?? `toc-${idx}`),
          childId: row.childId || "",
          childDocumentType: row.childDocumentType || "R",
          pdfDoc: row.pdfDoc || "",
          childPdfDoc: row.childPdfDoc || "",
          receiptNo: row.childId || row.childDocumentNumber || "—",
          subject: row.childPdfSubject || "—",
          marked: row.markedAs || row.childDocumentNumber || "—",
          attachedBy: row.createdByName || "—",
          attachedOn: row.enclosedOn || row.createdOn || "—",
          issuedOn: row.issuedOn || "—",
          pages:
            row.startPage != null && row.endPage != null
              ? Math.max(1, Number(row.endPage) - Number(row.startPage) + 1)
              : 1,
          remarks: row.remarks || "—",
        })),
      });
    })
    .catch((err) => {
      if (cancelled) return;
      console.error("ViewFileToc failed:", err.response?.data || err.message);
      setTocState({ key: fileId, rows: [] });
    });
  // 18112026 END
    return () => { cancelled = true; };
  }, [routeId, fileReload]);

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
    const refresh = () => setWorkflowRevision(value => value + 1);
    window.addEventListener("selo-created-files-updated", refresh);
    window.addEventListener("selo-inbox-files-updated", refresh);
    window.addEventListener("selo-file-view-actions-updated", refresh);
    return () => {
      window.removeEventListener("selo-created-files-updated", refresh);
      window.removeEventListener("selo-inbox-files-updated", refresh);
      window.removeEventListener("selo-file-view-actions-updated", refresh);
    };
  }, []);

  // Resolve File No. aliases and Inbox IDs to the same stable local namespace.
  const resolved = useMemo(() => findFileForView(routeId), [routeId, workflowRevision]);
  const fileId = resolved.id;
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const splitRef = useRef(null);
  const [leftWidth, setLeftWidth] = useState(50);
  const [swapped, setSwapped] = useState(false);
  const [resizing, setResizing] = useState(false);
  const clampWidth = (width) => Math.max(25, Math.min(75, width));
  const updateSplit = (clientX) => {
    const bounds = splitRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width <= 0)
      return;
    setLeftWidth(clampWidth(((clientX - bounds.left) / bounds.width) * 100));
  };
  const beginResize = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0)
      return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizing(true);
    updateSplit(event.clientX);
  };
  const resizeWithPointer = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      updateSplit(event.clientX);
  };
  const endResize = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    setResizing(false);
  };
  const resizeWithKeyboard = (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setLeftWidth(current => clampWidth(current + (event.key === "ArrowLeft" ? -5 : 5)));
    }
    else if (event.key === "Home") {
      event.preventDefault();
      setLeftWidth(25);
    }
    else if (event.key === "End") {
      event.preventDefault();
      setLeftWidth(75);
    }
  };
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
  const createdFile = useMemo(() => readCreatedFiles().find(file => file.id === fileId)
    ?? (resolved.inbox ? { ...resolved.file, status: "Created" } : null), [fileId, resolved, workflowRevision]);
  const isOrdinaryFile = createdFile?.fileType === "ordinary";
  const fileMovements = useMemo(() => readFileMovements().filter(item => item.fileId === fileId)
    .sort((a, b) => String(b.date).localeCompare(String(a.date))), [fileId, workflowRevision]);
  const openSendScreen = (includeNote) => {
    if (isParked) {
      setActiveAction(null);
      setMessage("Unpark this file before sending it.");
      return;
    }
    if (workspace === "green" && isDirty) {
      setActiveAction(null);
      setMessage("Save your Green Note changes before sending the file.");
      return;
    }
    if (!includeNote && getPendingGreenNote(fileId)) {
      setActiveAction(null);
      setMessage("A Green Note is pending. Choose With Green Note to finalize it on Send, or discard the note first.");
      return;
    }
    const statusFile = resolved.file;
    if (!statusFile || (statusFile.status !== "Created" && !resolved.inbox)) {
      setMessage("This file is not available for sending from this desk.");
      return;
    }
    const params = new URLSearchParams({ note: includeNote ? "1" : "0" });
    if (resolved.inbox)
      params.set("source", "inbox");
    params.append("id", fileId);
    setActiveAction(null);
    navigate(`/files/send?${params.toString()}`, { state: { fileIds: [fileId], includeNote, source: resolved.inbox ? "inbox" : "created" } });
  };
const linkedFiles = useMemo(() => readLinkedFileRecords(fileId), [fileId, workflowRevision]);
  const parkedFile = useMemo(() => readParkedFile(fileId), [fileId, workflowRevision]);
  const fileViewEvents = useMemo(() => readFileViewEvents(fileId), [fileId, workflowRevision]);
  const openSection = (next) => {
    setActiveAction(null);
    setSearchParams(previous => { const params = new URLSearchParams(previous); params.set("section", next); return params; });
  };
  const closeSection = () => setSearchParams(previous => {
    const params = new URLSearchParams(previous);
    params.delete("section");
    return params;
  }, { replace: true });
  const apiFile = apiData?.file;                                        // ADD
  const apiSubject = apiData?.fileMetaDataView?.subject; 
  const isClosed = apiFile?.state === "CLOSED" && apiFile?.isClosed === "Y";
   const isParked = apiFile ? apiFile.state === "PARK" : !!parkedFile; 
  const canSend = !isParked && (!!resolved.inbox || resolved.file?.status === "Created");
  const canSendBack = !isParked && !!resolved.inbox && !!resolved.inbox.sentBy.trim();
  const canClose = !isParked && !!apiFile;
  const disabledActions = {
    send: !canSend,
    sendBack: !canSendBack,
    close: !canClose
  };
  const handleFileAction = (action) => {
    // Guard callbacks too: a hidden action must not run on a parked file.
    if (isParked && !["movement", "details", "linkFile", "park"].includes(action)) {
      setActiveAction(null);
      setMessage("This file is parked. Unpark it before using this action.");
      return;
    }
    if (disabledActions[action]) {
      setMessage(`${actionLabels[action]} is not available for this file at the current desk.`);
      return;
    }
    if (action === "movement" || action === "details")
      openSection(action);
    else {
      setWorkflowRemarks("");
      setWorkflowError("");
      setActiveAction(action);
    }
  };
  const [draftTab, setDraftTab] = useState("order");
  const [draftText, setDraftText] = useState("");
  const [liveOrderPreview, setLiveOrderPreview] = useState("");
  const updateLiveOrderPreview = useCallback((value) => {
    setLiveOrderPreview(previous => previous === value ? previous : value);
  }, []);
  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("");
  const [activeAction, setActiveAction] = useState(null);
  const [workflowRemarks, setWorkflowRemarks] = useState("");
  const [workflowError, setWorkflowError] = useState("");
  const [workflowSubmitting, setWorkflowSubmitting] = useState(false);
  // 1826 START
  const location = useLocation();
  const [message, setMessage] = useState(() => location.state?.notice || location.state?.message || "");

  useEffect(() => {
    if (location.state?.notice || location.state?.message) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);
  // 1826 END
  const submitWorkflowDecision = async () => {
    if (activeAction !== "sendBack" && activeAction !== "close") {
        return;
    }
    if (isParked) {
        setActiveAction(null);
        setMessage("Unpark this file before sending it back or closing it.");
        return;
    }
    if (!workflowRemarks.trim()) {
        setWorkflowError("Remarks are required.");
        return;
    }
    setWorkflowSubmitting(true);
    try {
        if (activeAction === "sendBack") {
            const result = sendBackFileFromView(fileId, workflowRemarks);
            setMessage(
                `${result.fileNo} sent back to ${result.recipient}. The file is now in Sent Files.`
            );
        } else {
            const encryptedDocumentId = fileId;
            if (!encryptedDocumentId) {
                throw new Error("Encrypted document ID not found.");
            }
            await closeFileApi(encryptedDocumentId, workflowRemarks);
            setMessage("File closed successfully. The file is now in Closed Files.");
            setFileReload(value => value + 1);
            window.dispatchEvent(new Event("selo-created-files-updated"));
            window.dispatchEvent(new Event("selo-inbox-files-updated"));
        }
        setActiveAction(null);
        setWorkflowRemarks("");
        setWorkflowError("");
    } catch (error) {
        setWorkflowError(
            error.response?.data?.message ||
            error.response?.data?.errors ||
            error.message ||
            "Unable to update file workflow."
        );
    } finally {
        setWorkflowSubmitting(false);
    }
};


  const current = notes.find(note => note.id === editingId);
  // Only sent/finalized Green Notes are visible in the main screen.
  const greenNotes = useMemo(() => notes.filter(note => note.type === "green" && note.sent === true), [notes]);
  const pendingGreen = useMemo(() => notes.find(note => note.type === "green" && note.sent !== true) ?? null, [notes]);
  const visibleNotes = useMemo(() => greenNotes.filter((note, index) => (!dateFilter || noteDate(note) === dateFilter) && (!numberFilter.trim() || String(index + 1) === numberFilter.trim())), [greenNotes, dateFilter, numberFilter]);
  const isDirty = current ? safeHtml(noteText) !== safeHtml(current.content) : hasContent(noteText);
  const latestYellow = [...notes].reverse().find(note => note.type === "yellow");
  // 18112026 START
  const activeTocRows = useMemo(
    () => (tocState.key === fileId && tocState.rows.length > 0 ? tocState.rows : demoTocReceipts),
    [tocState, fileId]
  );
  // Recent shows the most recently attached correspondences first
  const recentReceipts = useMemo(() => [...activeTocRows].sort((a, b) => {
    const toTime = (value) => {
      const str = String(value || "").trim();
      const match = str.match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s*(am|pm)$/i);
      if (match) {
        const [, day, month, year, hour, minute, period] = match;
        return new Date(Number(year), Number(month) - 1, Number(day), Number(hour) % 12 + (period.toLowerCase() === "pm" ? 12 : 0), Number(minute)).getTime();
      }
      const parsed = Date.parse(str);
      return Number.isNaN(parsed) ? 0 : parsed;
    };
    return toTime(b.attachedOn) - toTime(a.attachedOn);
  }), [activeTocRows]);
  // 18112026 END
  useEffect(() => {
    setReady(false);
    setOrdinaryDraftId(undefined);
    migrateLegacyFileViewKeys(fileId, resolved.file?.fileNo);
    const saved = readFileViewNotes(fileId);
    setNotes(saved.notes);
    setReferences(saved.references);
    setSavedOrders(readOrders(fileId));
    setSelectedOrder(null);
    const draftContent = readDraftContent(fileId);
    setDraftText(draftContent.draftText);
    setHeaderText(draftContent.headerText);
    setFooterText(draftContent.footerText);
    setLiveOrderPreview("");
    const pending = saved.notes.find(note => note.type === "green" && note.sent !== true);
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
  useEffect(() => {
    if (!ready || !fileId)
      return;
    try {
      localStorage.setItem(fileViewNotesKey(fileId), JSON.stringify({ notes, references }));
    }
    catch {
      setMessage("Unable to persist note changes in browser storage.");
    }
  }, [ready, fileId, notes, references]);
  useEffect(() => {
    const open = (event) => {
      const ref = references.find(item => item.id === event.detail);
      if (ref)
        setPreview({ kind: ref.kind, target: ref.target });
    };
    window.addEventListener("file-note-reference", open);
    return () => window.removeEventListener("file-note-reference", open);
  }, [references]);
  const startNote = (type, note) => {
    if (type === "green") {
      if (!canSend) {
        setMessage("This file is not at your desk for editing. Sent Green Notes are read-only.");
        return;
      }
      if (note?.sent) {
        setMessage("This Green Note was sent and is read-only.");
        return;
      }
      if (pendingGreen && pendingGreen.id !== note?.id) {
        note = pendingGreen;
        setMessage("Continue the pending Green Note. A new Green Note is available only after Send.");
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
      setMessage("This file is no longer available for editing at your desk.");
      return false;
    }
    if (type === "green" && (current?.sent || (pendingGreen && current?.id !== pendingGreen.id))) {
      setMessage("A Green Note is already pending or finalized. Resume the pending note instead.");
      return false;
    }
    const html = safeHtml(editorRef.current?.getContent() ?? noteText);
    if (!hasContent(html)) {
      setMessage("Please write a note before saving.");
      return false;
    }
    const now = new Date().toLocaleString();
    const updatedDate = localDate();
    const versions = current ? (current.content === html ? current.versions : [...current.versions, html]) : [html];
    const id = current?.id ?? newId();
    const nextNote = current
      ? { ...current, type, content: html, versions, updatedAt: now, updatedDate, sent: false }
      : { id, type, content: html, versions, createdAt: now, updatedAt: now, updatedDate, sent: false };
    const nextNotes = current
      ? notes.map(item => item.id === current.id ? nextNote : item)
      : [...notes, nextNote];
    try {
      // Save synchronously so the Send screen always reads the latest editor content.
      localStorage.setItem(fileViewNotesKey(fileId), JSON.stringify({ notes: nextNotes, references }));
    }
    catch {
      setMessage("Unable to save the Green Note in browser storage. Please try again.");
      return false;
    }
    setNotes(nextNotes);
    setEditingId(id);
    setVersionIndex(versions.length - 1);
    setNoteText(html);
    setMessage(type === "green" ? "Green Note saved · Not Sent. It stays in the editor until the file is sent." : "Yellow note saved.");
    if (leave) {
      setWorkspace("notes");
      setEditingId(null);
    }
    return true;
  };
  const confirm = () => {
    if (workspace !== "yellow" || !current || !ready)
      return;
    // Confirming a Yellow Draft updates the existing pending Green Note.
    // Keep the Green Note ID and its previous versions; consume the Yellow Draft.
    const html = safeHtml(editorRef.current?.getContent() ?? noteText);
    if (!hasContent(html)) {
      setMessage("Please write a Yellow Note before confirming.");
      return;
    }
    const now = new Date().toLocaleString();
    const updatedDate = localDate();
    const existingGreen = pendingGreen ?? getPendingGreenNote(fileId);
    const nextGreen = existingGreen
      ? {
        ...existingGreen,
        content: html,
        versions: existingGreen.content === html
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
        versions: current.content === html
          ? current.versions
          : [...current.versions, html],
        updatedAt: now,
        updatedDate,
        sent: false,
      };
    const nextNotes = existingGreen
      ? notes
        .filter(item => item.id !== current.id)
        .map(item => item.id === existingGreen.id ? nextGreen : item)
      : notes.map(item => item.id === current.id ? nextGreen : item);
    // Persist the replacement atomically, before switching the editor.
    try {
      localStorage.setItem(fileViewNotesKey(fileId), JSON.stringify({ notes: nextNotes, references }));
    }
    catch {
      setMessage("Unable to confirm the Yellow Note. Your saved notes are unchanged.");
      return;
    }
    setNotes(nextNotes);
    setWorkspace("green");
    setEditingId(nextGreen.id);
    setNoteText(html);
    setVersionIndex(nextGreen.versions.length - 1);
    setConfirmedFromYellow(true);
    setMessage(existingGreen
      ? "Yellow Note confirmed. Pending Green Note text updated; previous Green versions are preserved. Send is still pending."
      : "Yellow Note confirmed as a pending Green Note. Send the file to finalize it.");
  };
  const discard = () => {
    if (!window.confirm("Discard this note? This will remove its saved versions."))
      return;
    if (editingId)
      setNotes(items => items.filter(item => item.id !== editingId));
    setEditingId(null);
    setNoteText("");
    setWorkspace("notes");
    setConfirmedFromYellow(false);
    setMessage("Note discarded.");
  };
  const openReference = () => {
    const selected = editorRef.current?.getSelectedText() ?? "";
    if (!selected) {
      setMessage("Please select the text you want to attach a reference to.");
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
      setMessage("Please select a note or PDF.");
      return;
    }
    const id = newId();
    const label = referenceKind === "note" ? `Green Note ${greenNotes.findIndex(n => n.id === referenceTarget) + 1}` : (pdfs.find(p => p.id === referenceTarget)?.label ?? "PDF");
    if (!editorRef.current?.insertReference(id, label)) {
      setMessage("Text selection was lost. Please select it again.");
      setReferenceOpen(false);
      return;
    }
    setReferences(items => [...items, { id, kind: referenceKind, target: referenceTarget, label }]);
    setNoteText(editorRef.current.getContent());
    setReferenceOpen(false);
    setMessage("Reference attached to selected text.");
  };
  const showReference = (event) => {
    const target = event.target;
    const anchor = target.closest("a[data-file-reference]");
    const ref = references.find(item => item.id === anchor?.getAttribute("data-file-reference"));
    if (ref) {
      event.preventDefault();
      setPreview({ kind: ref.kind, target: ref.target });
    }
  };
  const greenNumber = (note) => greenNotes.findIndex(item => item.id === note.id) + 1;
  const previewNote = notes.find(n => n.id === preview?.target);
  // 18112026 START
    const previewPdf = preview?.url
      ? { id: preview.target, label: preview.label || "Receipt PDF", url: preview.url }
      : pdfs.find(p => p.id === preview?.target);
  
    const handleOpenTocPdf = async (row) => {
      if (!row?.childId) {
        setPreview({ kind: "pdf", target: row.id });
        return;
      }
      try {
        const res = await getTocRowPdfApi({
          childId: row.childId,
          childDocumentType: row.childDocumentType || "R",
          pdfDoc: row.pdfDoc || "",
          childPdfDoc: row.childPdfDoc || "",
        });
        const blobUrl = base64PdfToBlobUrl(res?.data?.pdfBase64);
        if (!blobUrl) {
          setMessage("PDF is unavailable for this correspondence.");
          return;
        }
        if (tocBlobUrlRef.current) {
          URL.revokeObjectURL(tocBlobUrlRef.current);
        }
        tocBlobUrlRef.current = blobUrl;
        setPreview({ kind: "pdf", target: row.id, label: `Receipt ${row.receiptNo}`, url: blobUrl });
      } catch {
        setMessage("Unable to load PDF for this correspondence.");
      }
    };
    // 18112026 END
  const openDraftOrder = (draft) => {
    setSelectedDraft(draft);
    setLiveOrderPreview("");
    setDraftText(draft.body);
    setWorkspace("draft");
    setDraftTab("prepared");
    setPreview(null);
    setMessage(`Opened ${draft.orderNo} (mock draft).`);
  };
  const saveOrder = (row) => {
    const next = savedOrders.some(item => item.id === row.id) ? savedOrders.map(item => item.id === row.id ? row : item) : [...savedOrders, row];
    if (!writeOrders(fileId, next)) {
      setMessage("Unable to save Order Details in browser storage.");
      return false;
    }
    setSavedOrders(next);
    setSelectedOrder(row);
    const body = formatSavedOrderPreview(row, createdFile?.subCategory ?? "Data Form");
    setLiveOrderPreview(body);
    setSelectedDraft({ id: row.id, orderNo: row.orderNo, subject: row.subject, status: row.status, approvedBy: row.approvedBy, updatedOn: new Date(row.updatedOn).toLocaleString(), body });
    setMessage(`${row.orderNo} saved successfully.`);
    return true;
  };
  const openSavedOrder = (row) => {
    setSelectedOrder(row);
    const body = formatSavedOrderPreview(row, createdFile?.subCategory ?? "Data Form");
    setLiveOrderPreview(body);
    setSelectedDraft({ id: row.id, orderNo: row.orderNo, subject: row.subject, status: row.status, approvedBy: row.approvedBy, updatedOn: new Date(row.updatedOn).toLocaleString(), body });
    setWorkspace("draft");
    setDraftTab("prepared");
    setPreview(null);
  };
  const editSavedOrder = (row) => {
    setSelectedOrder(row);
    setLiveOrderPreview(formatSavedOrderPreview(row, createdFile?.subCategory ?? "Data Form"));
    setWorkspace("draft");
    setDraftTab("order");
    setPreview(null);
  };
  const saveDraftContent = () => {
    try {
      localStorage.setItem(draftContentKey(fileId), JSON.stringify({ headerText, draftText, footerText }));
      setMessage("Draft content saved in this browser. Order records are saved using Add Record.");
    }
    catch {
      setMessage("Unable to save draft content in browser storage.");
    }
  };
  const deleteSavedOrder = (row) => {
    if (!window.confirm(`Delete ${row.orderNo}?`))
      return;
    const next = savedOrders.filter(item => item.id !== row.id);
    if (!writeOrders(fileId, next)) {
      setMessage("Unable to delete Order Details.");
      return;
    }
    setSavedOrders(next);
    if (selectedOrder?.id === row.id) {
      setSelectedOrder(null);
      setSelectedDraft(null);
      setLiveOrderPreview("");
    }
    setMessage("Order deleted from local mock storage.");
  };
  const copyDraftToNote = () => {
    if (!selectedDraft)
      return;
    if (!canSend) {
      setMessage("This file is not available for creating a Green Note.");
      return;
    }
    if (pendingGreen) {
      setWorkspace("green");
      setEditingId(pendingGreen.id);
      setNoteText(pendingGreen.content);
      setVersionIndex(pendingGreen.versions.length - 1);
      setMessage("A Green Note is pending. Send or discard it before copying another draft to a new note.");
      return;
    }
    const escaped = [liveOrderPreview, draftText].filter(Boolean).join("\n\n").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br />");
    setEditingId(null);
    setConfirmedFromYellow(false);
    setVersionIndex(0);
    setNoteText(`<p><strong>${selectedDraft.orderNo}</strong></p><p>${escaped}</p>`);
    setWorkspace("green");
    setMessage("Draft copied into a new Green Note. Click Save to retain it.");
  };
  const unlinkFile = (row) => {
    if (!window.confirm(`Unlink ${row.fileNo} from this file?`))
      return;
    const record = readLinkedFileRecords(fileId).find(item => item.id === row.id);
    if (!record)
      return;
    try {
      unlinkFileFromFile(fileId, record.targetId);
      setMessage(`${row.fileNo} unlinked successfully.`);
    }
    catch {
      setMessage("Unable to unlink file from browser storage.");
    }
  };
  const apiDetails = useMemo(() => (apiData ? toFileDetails(apiData) : null), [apiData]);
  if (section === "details")
    return <div className="file-view-page" data-page="file-view-details">
      <FileDetailsSection
        file={apiDetails ?? createdFile ?? resolved.file}
        fileId={fileId}
        onBack={closeSection}
      />
    </div>;
  if (section === "movement")
    return <div className="file-view-page" data-page="file-view-movement">
      <FileMovementSection fileNo={createdFile?.fileNo || resolved.file?.fileNo || fileId} sentBy={resolved.file?.sentBy} movements={fileMovements} events={fileViewEvents} onBack={closeSection} />
    </div>;
  return <div className="file-view-page" data-page="file-view">
    <div className="file-view-header-shell">
      {/* 18112026 START */}
      <FileViewHeader
        fileId={apiFileInfo?.fileNo || createdFile?.fileNo || resolved.file?.fileNo || fileId}
        subject={apiFileInfo?.subject || createdFile?.subject || resolved.file?.subject || ""}
        parked={isParked}
        disabledActions={disabledActions}
        fileState={apiData?.file?.state}
        isClosed={isClosed}
        onAction={handleFileAction}
      />
      {isClosed && (
  <Button
  type="button"
  onClick={handleReopen}
  className="file-view-action file-view-action-send"
  disabled={reopening}
>
  <span className="file-view-action-icon" aria-hidden="true">
    ↶
  </span>
  <span>Reopen</span>
</Button>
)}
      <button type="button" className="file-view-swap-btn" title="Swap left and right panels" aria-label="Swap left and right panels" onClick={() => setSwapped(value => !value)}>
        <span aria-hidden="true">⇄</span> Swap
      </button>
    </div>
    {apiError && <Alert severity="error" sx={{ m: 1 }}>Could not load file: {apiError}</Alert>}
    <main ref={splitRef} className={`file-view-split file-view-resizable${swapped ? " is-swapped" : ""}${resizing ? " is-resizing" : ""}`} style={{ "--file-left-width": `${leftWidth}%` }}>
      {workspace === "draft" && isOrdinaryFile ? (<div className="file-view-ordinary-draft-host">
        <OrdinaryDraftWorkspace key={`${fileId}:${ordinaryDraftId ?? "new"}`} fileId={fileId} fileNo={createdFile?.fileNo || resolved.file?.fileNo || fileId} fileSubject={createdFile?.subject || resolved.file?.subject || ""} category={createdFile?.mainCategory} subCategory={createdFile?.subCategory} draftId={ordinaryDraftId} currentUser="Current Desk" onBack={() => {
          setWorkspace("notes");
          setOrdinaryDraftId(undefined);
          setTocCategory("Draft List");
        }} onChanged={() => setOrdinaryDraftRevision(value => value + 1)} />
      </div>) : <>
        <section className="file-view-pane file-view-primary-pane" aria-label="Notes and draft workspace">
          <div className="file-view-pane-heading file-note-heading">
            <div className="file-view-toolbar file-note-actions">
              {workspace === "notes" ? <>
                <label className="file-note-filter-field" title="Filter Green Notes by date"><span>Date</span><input type="date" aria-label="Filter by date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} /></label>
                <label className="file-note-filter-field file-note-number-filter" title="Filter Green Notes by note number"><span>Note No.</span><input type="number" min="1" step="1" aria-label="Filter by note number" placeholder="All" value={numberFilter} onChange={e => setNumberFilter(e.target.value)} /></label>
                {(dateFilter || numberFilter) && <button type="button" title="Clear filters" onClick={() => { setDateFilter(""); setNumberFilter(""); }}>Clear</button>}
                <button type="button" className="file-view-green-btn" onClick={() => startNote("green", pendingGreen ?? undefined)}>{pendingGreen ? "✎ Continue Green Note" : "＋ Green Note"}</button>
                <button type="button" className="file-view-yellow-btn" onClick={() => startNote("yellow", latestYellow)} title={latestYellow ? "Resume saved Yellow Note draft" : "Create Yellow Note"}>{latestYellow ? "✎ Yellow Draft" : "＋ Yellow Note"}</button>
                <button type="button" className="file-view-dark-btn" onClick={() => {
                  if (isOrdinaryFile)
                  setOrdinaryDraftId(undefined);
                  setWorkspace("draft");
                }}>＋ Draft</button>
              </> : <>
                <button type="button" title="Back to Green Notes" onClick={() => {
                  if (isDirty && (workspace === "green" || workspace === "yellow") && !window.confirm("You have unsaved changes. Leave editor without saving those changes? Previously saved notes will remain safe."))
                    return;
                  setWorkspace("notes");
                  setEditingId(null);
                  setNoteText("");
                  setConfirmedFromYellow(false);
                  if (pendingGreen)
                    setMessage("Your pending Green Note is saved safely. You can view older notes, work on a Yellow Draft or check drafts. Select Continue Green Note to resume.");
                }}>← Back</button>
                {workspace === "draft" ? <>
                  {selectedDraft && <span className="file-draft-context-actions"><button type="button" title="Copy draft content to a new Green Note" onClick={copyDraftToNote}>✓ Copy To Note</button><button type="button" title="Edit draft header, body and footer" onClick={() => { setDraftTab("content"); setMessage("Draft editor is ready. Changes update the left preview."); }}>✎ Edit</button></span>}
                  <button type="button" className="file-view-save-btn" onClick={saveDraftContent}>▣ Save</button>
                </> : <>
                  {workspace === "yellow" && current && <select title="Saved versions" aria-label="Saved versions" value={versionIndex} onChange={e => { const i = Number(e.target.value); setVersionIndex(i); setNoteText(current.versions[i] ?? ""); }}>
                    {current.versions.map((_, i) => <option value={i} key={i}>Version {i + 1}</option>)}
                  </select>}
                  {current && workspace === "yellow" && <button type="button" className="file-note-confirm" title="Confirm Yellow Note and open Green Editor" onClick={confirm}>✓ Confirm</button>}
                  {current && <button type="button" className="file-view-green-btn" title="Attach reference to selected text" onMouseDown={e => e.preventDefault()} onClick={openReference}>↗ Reference</button>}
                  {(!current || isDirty || (workspace === "green" && confirmedFromYellow)) && <button type="button" className="file-view-save-btn" title="Save current note" onClick={() => persist(workspace)}>▣ Save</button>}
                  {current && <button type="button" className="file-note-discard" title="Discard note" onClick={discard}>✕ Discard</button>}
                </>}
              </>}
            </div>
          </div>
          {message && <div className="file-note-message" role="status">{message}<button type="button" aria-label="Dismiss message" onClick={() => setMessage("")}>×</button></div>}
          <div className={`file-view-scroll ${workspace === "draft" ? "file-view-scroll-draft" : ""}`}>
            {workspace === "notes" && <div className="file-view-note-list">{visibleNotes.length ? visibleNotes.map(note => <article className="file-view-note file-view-note-green" key={note.id}>
              <div className="file-note-card-top"><b>Green Note {greenNumber(note)}</b><span>Version {note.versions.length} · {note.legacyFinalized ? "Legacy · Read only" : "Sent · Read only"}</span></div>
              <div className="file-view-saved-note-content" onClick={showReference} dangerouslySetInnerHTML={{ __html: safeHtml(note.content) }} />
              <div className="file-note-card-bottom"><small>{note.sentAt ? `Sent: ${new Date(note.sentAt).toLocaleString()}` : `Updated: ${note.updatedAt}`}</small><span style={{ fontSize: 12, fontWeight: 600, color: "#55758b" }}>🔒 Finalized</span></div>
            </article>) : <div className="file-view-empty">{pendingGreen ? "Your Green Note is saved in the editor and will appear here only after a successful Send." : "No sent Green Notes match your filters."}</div>}</div>}
            {workspace === "green" && current && !current.sent && <div role="status" style={{ padding: "9px 12px", background: "#fff5da", color: "#815600", borderBottom: "1px solid #f3d999", fontSize: 12, fontWeight: 600 }}>Saved · Not Sent — You can go Back and resume this Green Note later. It appears in the main list only after Send.</div>}
            {workspace === "yellow" && pendingGreen && <div role="status" style={{ padding: "9px 12px", background: "#fff5da", color: "#815600", borderBottom: "1px solid #f3d999", fontSize: 12, fontWeight: 600 }}>A Green Note is pending. You may save this Yellow Draft separately. Confirm will replace the pending Green Note text with this Yellow Note, preserving the Green Note's previous versions.</div>}
            {(workspace === "green" || workspace === "yellow") && <div className={`file-view-editor file-view-editor-${workspace}`} data-component={`${workspace}-note-editor`}>
              <NoteEditorController key={`${editingId ?? "new"}-${workspace}-${versionIndex}`} ref={editorRef} variant={workspace} value={noteText} onChange={setNoteText} height="calc(100dvh - 295px)" />
            </div>}
            {workspace === "draft" && <DraftPdfViewer fileId={fileId} subject={createdFile?.subject ?? selectedDraft?.subject ?? "Draft"} headerText={[liveOrderPreview, headerText].filter(Boolean).join("\n\n")} bodyText={draftText} footerText={footerText} onBodyChange={setDraftText} />}
          </div>
        </section>
        <div className="file-view-resize-handle" role="separator" aria-label="Resize left and right panels" aria-orientation="vertical" aria-valuemin={25} aria-valuemax={75} aria-valuenow={Math.round(leftWidth)} tabIndex={0} title="Drag to resize · Double-click to reset · Arrow keys to adjust" onPointerDown={beginResize} onPointerMove={resizeWithPointer} onPointerUp={endResize} onPointerCancel={endResize} onDoubleClick={() => setLeftWidth(50)} onKeyDown={resizeWithKeyboard}><span className="file-view-grip" aria-hidden="true"><i /><i /><i /><i /><i /></span></div>
        <section className="file-view-pane file-view-secondary-pane" aria-label="Correspondence and draft details">
          <div className="file-view-pane-heading file-note-right-heading">
            <strong>{workspace === "draft" ? "Draft Details" : "Table of Correspondences (TOC)"}</strong>
            {preview ? <button type="button" title="Return to selected correspondence view" onClick={() => setPreview(null)}>← Back to {tocCategory === "All" ? "All Merged PDFs" : tocCategory}</button> : workspace !== "draft" ? <select className="file-note-toc-select" aria-label="Correspondence category" title="Choose correspondence view" value={tocCategory} onChange={e => { const next = e.target.value; setTocCategory(next); setPreview(next === "All" && pdfs.length ? { kind: "pdf", target: pdfs[0].id } : null); }}>
              <option value="TOC">TOC</option><option value="Recent">Recent</option><option value="All">All</option><option value="Previous Notes">Previous Notes</option>{isOrdinaryFile ? <option value="Draft List">Draft List</option> : <option value="Data Form List">Data Form List</option>}<option value="References">References</option><option value="Linked Files">Linked Files</option>
            </select> : null}
          </div>
          <div className="file-view-scroll">
            {preview?.kind === "note" ? previewNote ? <div className={`file-note-preview file-note-preview-${previewNote.type}`}><b>{previewNote.type === "green" ? `Green Note ${greenNumber(previewNote)}` : "Yellow Draft"} · Version {previewNote.versions.length}</b><div onClick={showReference} dangerouslySetInnerHTML={{ __html: safeHtml(previewNote.content) }} /><small>{previewNote.updatedAt}</small></div> : <div className="file-view-empty">Referenced note is no longer available.</div>
              : preview?.kind === "pdf" ? previewPdf ? <div className="file-toc-pdf-view"><div className="file-toc-pdf-toolbar"><strong>{previewPdf.label}</strong><a href={previewPdf.url} target="_blank" rel="noopener noreferrer" title="Open PDF in new tab">↗ Open PDF</a></div><iframe className="file-toc-pdf-frame" title={previewPdf.label} src={`${previewPdf.url}#toolbar=1&navpanes=1`} /></div> : <div className="file-view-empty">PDF is unavailable.</div>
                : workspace === "draft" ? <div className="file-view-draft-details">
                  <div className="file-view-tabs" role="tablist" aria-label="Draft details">{[["order", "Order Details"], ["prepared", "Prepared List"], ["content", "A Content"], ["copy", "Copy To"]].map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={draftTab === value} className={draftTab === value ? "active" : ""} onClick={() => setDraftTab(value)}>{label}</button>)}</div>
                  {draftTab === "order" && <OrderDetailsPanel file={createdFile} orders={savedOrders} editingOrder={selectedOrder} onSave={saveOrder} onPreviewChange={updateLiveOrderPreview} onCancelEdit={() => { setSelectedOrder(null); setLiveOrderPreview(""); }} />}
                  {draftTab === "prepared" && (createdFile ? <PreparedOrderTable orders={savedOrders} order={selectedOrder} onOpen={openSavedOrder} onEdit={editSavedOrder} /> : <PreparedList draft={selectedDraft} />)}
                  {draftTab === "content" && <div className="file-view-content-editors"><label htmlFor="draft-header">A Header Content</label><textarea id="draft-header" value={headerText} onChange={e => setHeaderText(e.target.value)} placeholder="Type header content..." /><label htmlFor="draft-footer">A Footer Content</label><textarea id="draft-footer" value={footerText} onChange={e => setFooterText(e.target.value)} placeholder="Type footer content..." /><p>Changes appear in the draft preview.</p></div>}
                  {draftTab === "copy" && <div className="file-view-placeholder"><h3>Copy To</h3><p>Use Copy To Note above to insert the selected draft into a new Green Note. Recipient API integration is pending.</p></div>}
                </div>
                  /* 18112026 START */
                  : tocCategory === "TOC" ? <FileToc rows={activeTocRows} onOpenPdf={handleOpenTocPdf} />
                    : tocCategory === "Recent" ? <FileToc rows={recentReceipts} onOpenPdf={handleOpenTocPdf} />
                  /* 18112026 END */
                      : tocCategory === "All" ? <AllMergedPdfs pdfs={pdfs} onOpen={pdf => setPreview({ kind: "pdf", target: pdf.id })} />
                        : tocCategory === "Previous Notes" ? <div className="file-note-previous-list">{greenNotes.length ? greenNotes.map(note => <article key={note.id} className="file-note-preview file-note-preview-green"><b>Green Note {greenNumber(note)} · Version {note.versions.length}</b><div onClick={showReference} dangerouslySetInnerHTML={{ __html: safeHtml(note.content) }} /><small>Updated: {note.updatedAt}</small></article>) : <div className="file-view-empty">No previous Green Notes available.</div>}</div>
                          : tocCategory === "Draft List" && isOrdinaryFile ?
                            <OrdinaryDraftList key={`${fileId}:${ordinaryDraftRevision}`} fileId={fileId} onOpen={draftId => {
                              setOrdinaryDraftId(draftId);
                              setPreview(null);
                              setWorkspace("draft");
                            }} />
                            : tocCategory === "Data Form List" ? createdFile ? <DataFormOrdersTable rows={savedOrders} onOpen={openSavedOrder} onEdit={editSavedOrder} onDelete={deleteSavedOrder} /> : <DataFormList rows={draftOrders} onOpen={openDraftOrder} onDelete={row => {
                              if (!window.confirm(`Remove ${row.orderNo} from this mock list?`))
                                return; setDraftOrders(items => items.filter(item => item.id !== row.id)); setMessage("Draft removed from the current mock session only.");
                            }} />
                              : tocCategory === "References" ? <ReferencesPanel rows={references} onOpen={row => setPreview({ kind: row.kind, target: row.target })} />
                                : tocCategory === "Linked Files" ? <LinkedFiles rows={linkedFiles} onOpen={row => {
                                  const record = readLinkedFileRecords(fileId).find(item => item.id === row.id);
                                  navigate(`/files/view/${encodeURIComponent(record?.targetId || row.fileNo)}`);
                                }} onUnlink={unlinkFile} />
                                  : <div className="file-view-empty">No records available.</div>}
          </div>
        </section>
      </>}
    </main>

<Dialog
  open={reopenDialogOpen}
  onClose={() => {
    if (!reopening) setReopenDialogOpen(false);
  }}
  fullWidth
  maxWidth="sm"
>
  <DialogTitle>Reopen File Confirmation</DialogTitle>

  <DialogContent dividers>
    <p>Do you want to reopen the following file?</p>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 12,
        padding: 13,
        border: "1px solid #d7e3ef",
        borderRadius: 7,
        background: "#f5f9fe",
        marginBottom: 16
      }}
    >
      <div>
        <small>Comp. No.</small>
        <div>{apiFile?.computerNumber || "—"}</div>
      </div>

      <div>
        <small>File No.</small>
        <div>{apiFile?.fileNumber || "—"}</div>
      </div>

      <div>
        <small>Subject</small>
        <div>{apiSubject || "—"}</div>
      </div>
    </div>

    <TextField
      label="Remarks"
      required
      multiline
      minRows={3}
      fullWidth
      value={reopenRemarks}
      onChange={event =>
        setReopenRemarks(event.target.value.slice(0, 1000))
      }
      placeholder="Enter reason for reopening..."
    />
  </DialogContent>

  <DialogActions>
    <Button
      variant="outlined"
      disabled={reopening}
      onClick={() => setReopenDialogOpen(false)}
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      disabled={reopening || !reopenRemarks.trim()}
      onClick={handleConfirmReopen}
    >
      {reopening ? "Reopening..." : "OK"}
    </Button>
  </DialogActions>
</Dialog>

    <Dialog open={referenceOpen} onClose={() => setReferenceOpen(false)} fullWidth maxWidth="sm" className="file-reference-dialog"><DialogTitle>Select Reference {selectedText && <small>“{selectedText.slice(0, 65)}{selectedText.length > 65 ? "…" : ""}”</small>}</DialogTitle><DialogContent dividers><p>Select one note or PDF for the reference.</p><div className="file-reference-radio"><label><input type="radio" name="reference-kind" checked={referenceKind === "note"} onChange={() => { setReferenceKind("note"); setReferenceTarget(""); }} /> Note</label><label><input type="radio" name="reference-kind" checked={referenceKind === "pdf"} onChange={() => { setReferenceKind("pdf"); setReferenceTarget(""); }} /> PDF</label></div><label className="file-reference-select-label" htmlFor="reference-target">Select {referenceKind === "note" ? "Note" : "PDF"}</label><select id="reference-target" className="file-reference-select" value={referenceTarget} onChange={e => setReferenceTarget(e.target.value)}><option value="">--Select {referenceKind === "note" ? "Note" : "PDF"}--</option>{referenceKind === "note" ? greenNotes.filter(note => note.id !== editingId).map(note => <option key={note.id} value={note.id}>Green Note {greenNumber(note)} · Version {note.versions.length}</option>) : pdfs.map(pdf => <option key={pdf.id} value={pdf.id}>{pdf.label}</option>)}</select>{referenceKind === "note" && !greenNotes.some(note => note.id !== editingId) && <p className="file-reference-hint">Save another note first to reference it.</p>}</DialogContent><DialogActions><Button onClick={() => setReferenceOpen(false)}>Cancel</Button><Button variant="contained" disabled={!referenceTarget} onMouseDown={e => e.preventDefault()} onClick={attachReference}>Attach Reference</Button></DialogActions></Dialog>
    <AttachReceiptsModal open={activeAction === "putInReceipt"} files={[{ id: fileId, fileNo: createdFile?.fileNo || fileId, subject: createdFile?.subject || "eFile" }]} onClose={() => setActiveAction(null)} onAttached={count => { setActiveAction(null); setMessage(`${count} receipt / file attachment(s) linked successfully.`); }} />
    <FileLinkDialog open={activeAction === "linkFile"} fileId={fileId} onClose={() => setActiveAction(null)} onLinked={count => {
      setActiveAction(null);
      setTocCategory("Linked Files");
      setMessage(`${count} file(s) linked successfully.`);
    }} />
    <FileParkDialog
      open={activeAction === "park"}
      documentId={apiFile?.fileId}
      encryptedDocumentId={fileId}
      fileNo={createdFile?.fileNo || apiFile?.fileNumber || fileId}
      subject={createdFile?.subject || apiSubject || resolved.file?.subject || "—"}
      compNo={resolved.file?.compNo ?? apiFile?.computerNumber}
      parked={isParked ? (parkedFile ?? { dueDate: "—", remarks: "—" }) : null}
      onClose={() => setActiveAction(null)}
      onChanged={notice => { setActiveAction(null); setMessage(notice); setFileReload(v => v + 1); }}
    />
    <Dialog open={activeAction === "sendBack" || activeAction === "close"} onClose={() => {
      if (!workflowSubmitting)
        setActiveAction(null);
    }} fullWidth maxWidth="sm" aria-labelledby="file-workflow-decision-title">
      <DialogTitle id="file-workflow-decision-title" sx={{ background: "#0877c9", color: "white", fontWeight: 700, fontSize: 16 }}>
        {activeAction === "sendBack" ? "Send Back File" : "Close File"}
      </DialogTitle>
      <DialogContent dividers sx={{ pt: "18px !important" }}>
        <p style={{ margin: "0 0 14px", fontSize: 13 }}>
          {activeAction === "sendBack"
            ? "The file will be returned to its original sender and appear in Sent Files."
            : "The file will be moved to Closed Files and removed from this desk."}
        </p>
        
         {activeAction === "close" ? (
    <div
        style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 12,
            padding: 13,
            borderRadius: 7,
            border: "1px solid #d7e3ef",
            background: "#f5f9fe",
            marginBottom: 16,
            color: "#213d5c"
        }}
    >
        <div>
            <small style={{ color: "#6883a1" }}>Comp. No.</small>
            <div style={{ fontSize: 13, fontWeight: 650 }}>
                {apiFile?.computerNumber ?? "—"}
            </div>
        </div>

        <div>
            <small style={{ color: "#6883a1" }}>File No.</small>
            <div style={{ fontSize: 13, fontWeight: 650 }}>
                {apiFile?.fileNumber || "—"}
            </div>
        </div>

        <div>
            <small style={{ color: "#6883a1" }}>Subject</small>
            <div style={{ fontSize: 13, fontWeight: 650 }}>
                {apiSubject || "—"}
            </div>
        </div>
    </div>
) : (
    <div
        style={{
            display: "grid",
            gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
            gap: 12,
            padding: 13,
            borderRadius: 7,
            border: "1px solid #d7e3ef",
            background: "#f5f9fe",
            marginBottom: 16,
            color: "#213d5c"
        }}
    >
        <div>
            <small style={{ color: "#6883a1" }}>File No.</small>
            <div style={{ fontSize: 13, fontWeight: 650 }}>
                {apiFile?.fileNumber || "—"}
            </div>
        </div>

        <div>
            <small style={{ color: "#6883a1" }}>Send Back To</small>
            <div style={{ fontSize: 13, fontWeight: 650 }}>
                {resolved.inbox?.sentBy || "—"}
            </div>
        </div>
    </div>
)}
          
        <TextField label="Remarks" required multiline minRows={3} fullWidth value={workflowRemarks} onChange={event => { setWorkflowRemarks(event.target.value.slice(0, 1000)); setWorkflowError(""); }} placeholder={activeAction === "sendBack" ? "Reason for sending back..." : "Reason for closing this file..."} helperText={`${1000 - workflowRemarks.length} characters left`} />
        {workflowError && <Alert severity="error" sx={{ mt: 1.5 }}>{workflowError}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 2, py: 1.5, gap: 1 }}>
        <Button variant="outlined" disabled={workflowSubmitting} onClick={() => setActiveAction(null)}>Cancel</Button>
        <Button variant="contained" color={activeAction === "sendBack" ? "primary" : "error"} disabled={workflowSubmitting || !workflowRemarks.trim()} onClick={submitWorkflowDecision}>
          {workflowSubmitting ? "Saving..." : activeAction === "sendBack" ? "Confirm Send Back" : "Confirm Close"}
        </Button>
      </DialogActions>
    </Dialog>
    <FileViewModal open={activeAction !== null && !["putInReceipt", "linkFile", "park", "details", "movement", "sendBack", "close"].includes(activeAction)} title={activeAction ? actionLabels[activeAction] : ""} onClose={() => setActiveAction(null)}>
      {activeAction === "send" ? <>
        <p>Send <strong>{createdFile?.fileNo || fileId}</strong> using the shared recipient and diary workflow.</p>
        <p>Do you want to send the file with note?</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "flex-end" }}>
          <Button onClick={() => setActiveAction(null)}>Cancel</Button>
          <Button variant="outlined" disabled={!!pendingGreen} onClick={() => openSendScreen(false)}>Without Note</Button>
          <Button variant="contained" color="success" disabled={!pendingGreen && !greenNotes.length} onClick={() => openSendScreen(true)}>With Green Note</Button>
        </div>
        {pendingGreen && <p>Your pending Green Note will move to the read-only main list only after Send succeeds.</p>}
        {!pendingGreen && !greenNotes.length && <p>No saved Green Note is available. You can send without a note.</p>}
      </> : <p>This action is not yet connected to a backend. No status change has been made.</p>}
    </FileViewModal>
  </div>;
}
