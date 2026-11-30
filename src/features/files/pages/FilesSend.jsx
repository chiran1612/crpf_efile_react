import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, Chip, IconButton, MenuItem, TextField, Tooltip } from "@mui/material";
import { ArrowBackRounded, AssignmentTurnedInOutlined, BusinessOutlined, DescriptionOutlined, EditNoteOutlined, LockOutlined, RefreshRounded, SearchRounded, SendRounded, VerifiedUserOutlined } from "@mui/icons-material";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { readCreatedFiles } from "../store/createdFilesStorage";
import { readInboxFiles, toSendDocument } from "../store/inboxSendBridge";
import { commitWorkflow, readWorkflowSnapshot } from "../store/fileWorkflow";
import "./css/FilesSend.css";
// Demo directory only. Replace this adapter with the organisation/recipient APIs.
const DEMO_RECIPIENTS = [
  { id: "r1", name: "KALIDASU BENDALAM", post: "PAY2-IT-DG", organisation: "DIRECTORATE GENERAL", category: "Recent" },
  { id: "r2", name: "RAM KISHOR SHARMA", post: "FO-IT-DG", organisation: "DIRECTORATE GENERAL", category: "In Channel" },
  { id: "r3", name: "VIMAL SINGH", post: "DC1-IT-DG", organisation: "DIRECTORATE GENERAL", category: "Subordinates" },
  { id: "r4", name: "SHRI NIVAS BAJPAI", post: "NFMS-IT-DG", organisation: "DIRECTORATE GENERAL", category: "Send Back" },
  { id: "r5", name: "GOPALA KRISHNA VENDRA", post: "CR1-OPS-DIGNGR", organisation: "DIRECTORATE GENERAL", category: "Reporting Officer" },
  { id: "r6", name: "ANIL KUMAR", post: "DIG-ADMIN-DG", organisation: "SPECIAL DUTY GROUP", category: "Recent" },
  { id: "r7", name: "RAJESH KUMAR", post: "AC-ESTT-DG", organisation: "FIELD HOSPITAL CHINTALNAR", category: "Subordinates" },
  { id: "r8", name: "VIKAS SHARMA", post: "DC-IT-DG", organisation: "VIP SECURITY GROUP", category: "In Channel" },
  { id: "r9", name: "AMIT SINGH", post: "AC-OPS-DG", organisation: "SPL DG CENTRAL ZONE", category: "Recent" },
  { id: "r10", name: "SANJAY KUMAR", post: "DIG-OPS-DG", organisation: "SPL DG NORTH EAST ZONE", category: "Reporting Officer" },
  { id: "r11", name: "MOOL CHAND VERMA", post: "DA2-OPS-IGNS", organisation: "PAO", category: "Send Back" },
];
const DEMO_ORGANISATIONS = [
  "DIRECTORATE GENERAL", "FIELD HOSPITAL CHINTALNAR", "FIELD HOSPITAL ELMAGUNDA",
  "FIELD HOSPITAL BASAGUDA", "FIELD HOSPITAL PAMED", "FIELD HOSPITAL BHEJI",
  "FIELD HOSPITAL KISTARAM", "SPECIAL DUTY GROUP", "VIP SECURITY GROUP",
  "COMMANDANT POL", "SPL DG CENTRAL ZONE", "SPL DG NORTH EAST ZONE", "SPL DG JK ZONE",
  "PAO5", "PAO3", "PAO4", "PAO2", "MHA", "PAO1", "PAO"
];
const TABS = ["All", "Recent", "In Channel", "Subordinates", "Send Back", "Reporting Officer"];
const ACTION_OPTIONS = [
  "Approved", "For Approval", "For Information", "For Payment", "Forward",
  "Not Approved", "Observation", "Please Discuss", "Prepare Presentation",
  "Put Up again", "Rejected", "Seen"
];
const PRIORITY_OPTIONS = ["Immediate", "Most Immediate", "Out Today"];
const human = (key) => key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, m => m.toUpperCase());
const asText = (value) => value == null || value === "" ? "—" : String(value);
const stripHtml = (value) => {
  // Render note content as plain text; no HTML is injected into the Send screen.
  if (typeof DOMParser === "undefined")
    return value.replace(/<[^>]*>/g, " ");
  return new DOMParser().parseFromString(value, "text/html").body.textContent ?? "";
};
function readGreenNote(fileId) {
  try {
    const value = JSON.parse(localStorage.getItem(`selo-file-notes-v2:${fileId}`) || "null");
    if (!value || typeof value !== "object")
      return null;
    const notes = value.notes;
    return Array.isArray(notes) ? [...notes].filter(note => note.type === "green").sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? "")))[0] ?? null : null;
  }
  catch {
    return null;
  }
}
function readLatestOrder(fileId) {
  try {
    const value = JSON.parse(localStorage.getItem(`selo-data-form-orders:${fileId}`) || "[]");
    return Array.isArray(value) ? value[value.length - 1] ?? null : null;
  }
  catch {
    return null;
  }
}
function previewOrderRows(order) {
  if (!order)
    return [];
  if (Array.isArray(order.records) && order.records.length)
    return order.records.map(row => row.values ?? {});
  return order.values && Object.keys(order.values).length ? [order.values] : [];
}
function initialIds(search, state) {
  const params = new URLSearchParams(search);
  const fromUrl = params.getAll("id").filter(Boolean);
  if (fromUrl.length)
    return fromUrl;
  const candidate = state && typeof state === "object" ? state.fileIds : null;
  return Array.isArray(candidate) ? candidate.filter((id) => typeof id === "string") : [];
}
export default function FilesSend() {
  const navigate = useNavigate();
  const location = useLocation();
  const [fileIds] = useState(() => initialIds(location.search, location.state));
  const [isInboxSource] = useState(() => new URLSearchParams(location.search).get("source") === "inbox");
  const [includeNote] = useState(() => new URLSearchParams(location.search).get("note") === "1" || (location.state && typeof location.state === "object" && location.state.includeNote === true));
  const [files, setFiles] = useState(readCreatedFiles);
  const [inboxFiles, setInboxFiles] = useState(readInboxFiles);
  const [completedInboxDocuments, setCompletedInboxDocuments] = useState([]);
  const [tab, setTab] = useState("All");
  const [organisation, setOrganisation] = useState("DIRECTORATE GENERAL");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [selectedRecipientIds, setSelectedRecipientIds] = useState([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState(fileIds[0] ?? "");
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [sending, setSending] = useState(false);
  const reload = useCallback(() => { setFiles(readCreatedFiles()); setInboxFiles(readInboxFiles()); }, []);
  const documents = useMemo(() => isInboxSource
    ? (completed ? completedInboxDocuments : inboxFiles.filter(file => fileIds.includes(file.id)).map(toSendDocument))
    : files.filter(file => fileIds.includes(file.id)), [isInboxSource, completed, completedInboxDocuments, inboxFiles, files, fileIds]);
  const pending = useMemo(() => isInboxSource ? documents : documents.filter(file => file.status === "Created"), [isInboxSource, documents]);
  const selectedRecipient = DEMO_RECIPIENTS.find(person => person.id === selectedRecipientIds[0]) ?? null;
  const activeDocument = documents.find(file => file.id === selectedDocumentId) ?? documents[0] ?? null;
  const note = activeDocument ? readGreenNote(activeDocument.id) : null;
  const order = activeDocument ? readLatestOrder(activeDocument.id) : null;
  const orderRows = previewOrderRows(order);
  const orderColumns = orderRows.length ? Object.keys(orderRows[0]).filter(key => orderRows.some(row => row[key] !== "" && row[key] !== null && row[key] !== undefined)).slice(0, 9) : [];
  const filteredRecipients = useMemo(() => {
    const q = recipientSearch.trim().toLowerCase();
    return DEMO_RECIPIENTS.filter(person => (tab === "All" || person.category === tab) && person.organisation === organisation && (!q || [person.name, person.post, person.organisation].some(value => value.toLowerCase().includes(q))));
  }, [tab, organisation, recipientSearch]);
  const recipientColumns = [
    { id: "name", header: "Receiver Name", render: row => <strong>{row.name}</strong>, sortValue: row => row.name },
    { id: "post", header: "Post Name", render: row => row.post, sortValue: row => row.post },
    { id: "organisation", header: "Organisation", render: row => row.organisation, sortValue: row => row.organisation }
  ];
  const documentColumns = [
    { id: "comp", header: "Comp. No.", render: row => row.compNo ?? "—", sortValue: row => row.compNo ?? "" },
    { id: "file", header: "File No.", render: row => <button className="file-send-document-link" type="button" onClick={() => setSelectedDocumentId(row.id)}>{row.fileNo}</button>, sortValue: row => row.fileNo },
    { id: "subject", header: "Subject", render: row => row.subject || row.subCategory || "—", sortValue: row => row.subject }
  ];
  const diaryFields = useMemo(() => [
    { name: "to", label: "To", type: "text", required: true, readOnly: true, placeholder: "Select a receiver from the table" },
    { name: "action", label: "Action", type: "select", options: [{ label: "--Select--", value: "" }, ...ACTION_OPTIONS.map(value => ({ label: value, value }))] },
    { name: "priority", label: "Priority", type: "select", options: [{ label: "--Select--", value: "" }, ...PRIORITY_OPTIONS.map(value => ({ label: value, value }))] },
    { name: "dueDate", label: "Set Due Date", type: "date" },
    { name: "remarks", label: "Remarks", type: "textarea", minRows: 2, placeholder: "Enter Remarks" }
  ], []);
  const submitSend = async (values) => {
    if (sending || completed)
      return;
    if (!selectedRecipient) {
      setMessage("Please select one recipient from the table.");
      return;
    }
    if (!pending.length || pending.length !== documents.length) {
      setMessage("Some selected files are no longer available for sending. Refresh and try again.");
      return;
    }
    if (includeNote && pending.some(file => !readGreenNote(file.id))) {
      setMessage("A saved Green Note is required for every selected file when sending with note. Go back and choose Without Note, or save the Green Note first.");
      return;
    }
    setSending(true);
    try {
      const fresh = readCreatedFiles();
      const freshInbox = isInboxSource ? readInboxFiles() : [];
      const freshPending = isInboxSource
        ? freshInbox.filter(file => fileIds.includes(file.id)).map(toSendDocument)
        : fresh.filter(file => fileIds.includes(file.id) && file.status === "Created");
      if (freshPending.length !== fileIds.length ||
        (isInboxSource && freshPending.some(file => fresh.some(saved => saved.id === file.id && saved.status !== "Created")))) {
        setMessage("Selected file status changed. Return to the list and select again.");
        reload();
        return;
      }
      const now = new Date().toISOString();
      const movements = freshPending.map(file => ({
        id: `${file.id}-send-${now}`, fileId: file.id, fileNo: file.fileNo,
        action: "send", date: now, recipient: selectedRecipient.name,
        recipientId: selectedRecipient.id, organisation: selectedRecipient.organisation,
        diaryAction: String(values.action ?? ""), priority: String(values.priority ?? ""),
        dueDate: String(values.dueDate ?? ""), remarks: String(values.remarks ?? "").trim(),
        includeNote, noteId: includeNote ? readGreenNote(file.id)?.id : undefined,
        signatureMode: "none"
      }));
      // Commit the Sent status, movement history and Inbox removal together.
      const snapshot = readWorkflowSnapshot();
      if (isInboxSource) {
        const sentDocuments = freshPending.map(file => ({ ...file, status: "Sent" }));
        const ids = new Set(fileIds);
        const sentIds = new Set(sentDocuments.map(file => file.id));
        commitWorkflow({
          files: [...snapshot.files.filter(file => !sentIds.has(file.id)), ...sentDocuments],
          movements: [...snapshot.movements, ...movements],
          inbox: {
            files: snapshot.inbox.files.filter(file => !ids.has(file.id)),
            movements: [...snapshot.inbox.movements, ...movements.map(m => ({ id: m.id, fileNo: m.fileNo, action: "send", on: m.date, to: m.recipient, remarks: m.remarks }))]
          }
        });
        setCompletedInboxDocuments(sentDocuments);
      }
      else {
        commitWorkflow({
          ...snapshot,
          files: snapshot.files.map(file => fileIds.includes(file.id) && file.status === "Created" ? { ...file, status: "Sent" } : file),
          movements: [...snapshot.movements, ...movements]
        });
      }
      setCompleted(true);
      setMessage(`${freshPending.length} file(s) sent to ${selectedRecipient.name} (local demo).`);
      reload();
    }
    catch {
      setMessage("Could not save the file movement in browser storage.");
    }
    finally {
      setSending(false);
    }
  };
  return <main className="file-send-page" data-page="files-send">
    <header className="file-send-header">
      <div className="file-send-header-title"><span className="file-send-title-icon"><SendRounded /></span><div><div className="file-send-breadcrumb">eFile <span>/</span> <strong>Send</strong></div><h1>Send eFile</h1><p>Choose a recipient and complete diary details.</p></div></div>
      <div className="file-send-header-actions"><Chip size="small" label={`${documents.length} file(s)`} variant="outlined" color="primary" /><Chip size="small" label={includeNote ? "With Green Note" : "Without Note"} color={includeNote ? "success" : "default"} variant="outlined" /><Tooltip title="Reload files"><IconButton onClick={reload} aria-label="Reload files"><RefreshRounded /></IconButton></Tooltip><Button size="small" startIcon={<ArrowBackRounded />} onClick={() => navigate(isInboxSource ? "/files/inbox" : "/files/created")}>Back to {isInboxSource ? "Inbox" : "Created"}</Button></div>
    </header>
    {message && <Alert className="file-send-notice" severity={completed ? "success" : "warning"} onClose={() => setMessage("")}>{message}</Alert>}
    {!documents.length ? <section className="file-send-no-files"><DescriptionOutlined fontSize="large" /><h2>No files selected for sending</h2><p>Select one or more files in {isInboxSource ? "Inbox" : "Created Files"}, then click Send.</p><Button variant="contained" onClick={() => navigate(isInboxSource ? "/files/inbox" : "/files/created")}>Open {isInboxSource ? "Inbox" : "Created Files"}</Button></section> : <div className="file-send-layout">
      <section className="file-send-panel file-send-recipient-panel" aria-label="Recipient details">
        <div className="file-send-panel-title"><BusinessOutlined fontSize="small" /><strong>Recipient's Details</strong><span className="file-send-demo-tag">Demo directory</span></div>
        <div className="file-send-tabs" role="tablist" aria-label="Recipient categories">{TABS.map(item => <button key={item} type="button" role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); setSelectedRecipientIds([]); }}>{item}</button>)}</div>
        <div className="file-send-recipient-filters">
          <TextField className="file-send-org" select size="small" label="Organisation" value={organisation} onChange={event => { setOrganisation(event.target.value); setSelectedRecipientIds([]); }}>
            {DEMO_ORGANISATIONS.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}
          </TextField>
          <TextField className="file-send-search" size="small" label="Search recipient" placeholder="Name or post..." value={recipientSearch} onChange={event => setRecipientSearch(event.target.value)} slotProps={{ input: { startAdornment: <SearchRounded fontSize="small" color="action" /> } }} />
        </div>
        <DataTableController className="file-send-recipient-table" rows={filteredRecipients} columns={recipientColumns} getRowId={row => row.id} selectionMode="single" selectedIds={selectedRecipientIds} onSelectionChange={setSelectedRecipientIds} enableSearch={false} initialPageSize={5} pageSizeOptions={[5, 10, 20]} emptyMessage="No recipients match this organisation or tab." />
        <div className="file-send-diary-heading"><EditNoteOutlined fontSize="small" /><strong>Diary Details</strong></div>
        <div className="file-send-diary">
          <FormController key={`diary:${selectedRecipient?.id ?? "none"}`} className="file-send-diary-form" fields={diaryFields} initialValues={{ to: selectedRecipient?.name ?? "", action: "", priority: "", dueDate: "", remarks: "" }} onSubmit={submitSend} submitLabel={sending ? "Sending..." : "Send"} resetLabel="Reset" loading={sending || completed} />
          <Tooltip title="Digital Signature Certificate integration is not configured yet. No signature will be simulated."><span className="file-send-dsc-wrap"><Button size="small" disabled variant="contained" startIcon={<VerifiedUserOutlined />}>Send with DSC sign</Button></span></Tooltip>
        </div>
      </section>
      <section className="file-send-panel file-send-documents-panel" aria-label="Documents details">
        <div className="file-send-panel-title"><DescriptionOutlined fontSize="small" /><strong>Documents Details</strong></div>
        <div className="file-send-section-heading"><AssignmentTurnedInOutlined fontSize="small" /><strong>Basic Details</strong></div>
        <DataTableController className="file-send-document-table" rows={documents} columns={documentColumns} getRowId={row => row.id} enableSearch={documents.length > 1} initialPageSize={10} pageSizeOptions={[10, 20]} emptyMessage="No documents selected" />
        <div className="file-send-section-heading file-send-current-heading"><EditNoteOutlined fontSize="small" /><strong>Current Note</strong><span>{activeDocument?.subject || activeDocument?.subCategory || ""}</span></div>
        <div className="file-send-note-preview">
          {activeDocument && <div className="file-send-preview-meta"><strong>{activeDocument.fileNo}</strong><span>{includeNote ? "Include saved Green Note when sending" : "File will be sent without attaching a note"}</span></div>}
          {note && <article className="file-send-green-note"><h3>Latest Green Note</h3><div className="file-send-note-text">{stripHtml(note.content)}</div>{includeNote && <Chip label="Included" color="success" size="small" />}</article>}
          {orderRows.length > 0 && <div className="file-send-order-preview"><h3>Order / Record Details</h3><div className="file-send-preview-scroll"><table><thead><tr><th>SL No.</th>{orderColumns.map(key => <th key={key}>{human(key)}</th>)}</tr></thead><tbody>{orderRows.map((row, index) => <tr key={index}><td>{index + 1}</td>{orderColumns.map(key => <td key={key}>{asText(row[key])}</td>)}</tr>)}</tbody></table></div></div>}
          {!note && !orderRows.length && <div className="file-send-empty-preview"><EditNoteOutlined fontSize="large" /><p>No saved Green Note or order records found for this file.</p><small>Notes and saved records from File View will appear here.</small></div>}
          {includeNote && !note && <Alert severity="info" sx={{ mt: 1 }}>No saved Green Note is available for this file. Save a Green Note in File View, or go back and choose Without Note.</Alert>}
        </div>
        {completed && <div className="file-send-completed"><LockOutlined fontSize="small" /> Local send completed. <Button size="small" onClick={() => navigate(isInboxSource ? "/files/inbox" : "/files/created")}>Back to {isInboxSource ? "Inbox" : "Created"}</Button></div>}
      </section>
    </div>}
  </main>;
}
