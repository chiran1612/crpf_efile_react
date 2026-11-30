import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, IconButton, InputAdornment, MenuItem, Select, Snackbar, TextField, Tooltip } from "@mui/material";
import { AccessTimeOutlined, ArrowBackIosNewRounded, ArrowForwardIosRounded, CloseRounded, DescriptionOutlined, FolderOpenOutlined, GridViewRounded, InboxOutlined, ListRounded, MarkEmailReadOutlined, ReceiptLongOutlined, RefreshRounded, SearchRounded, SendOutlined, SortRounded, TuneRounded, VisibilityOutlined } from "@mui/icons-material";
import "./css/FilesInbox.css";
import AttachReceiptsModal from "../components/AttachReceiptsModal";
import { commitWorkflow, readWorkflowSnapshot } from "../store/fileWorkflow";
import { toSendDocument } from "../store/inboxSendBridge";
import { getInboxFilesApi } from "../api/filesApi";
const INITIAL_FILES = [
  { id: "0njQUQFiQBXTWeRzeEDi9q7-K91jaA9iATs7sWQ9c0wVpx7lSTple9T96gSUSg", compNo: 428, fileNo: "F00000000000000513", subject: "CEA / HOSTEL SUBSIDY", sentBy: "SHRI NIVAS BAJPAI", sentOn: "2026-08-31T14:28:40", readOn: "2026-08-31T16:31:16", dueOn: null, remarks: "N/A", status: "Read", priority: "Normal" },
  { id: "file-488", compNo: 403, fileNo: "F00000000000000488", subject: "Education", sentBy: "GANESH BAHADUR", sentOn: "2026-08-13T15:47:12", readOn: "2026-08-27T14:23:11", dueOn: "2026-08-13T00:00:00", remarks: "N/A", status: "Overdue", priority: "High" },
  { id: "file-479", compNo: 394, fileNo: "F00000000000000479", subject: "Rum Allowance Sanction", sentBy: "VIRENDER KUMAR BHANDARI", sentOn: "2026-08-13T15:34:26", readOn: "2026-08-31T14:07:12", dueOn: "2026-08-15T00:00:00", remarks: "ok", status: "Overdue", priority: "High" },
  { id: "file-526", compNo: 441, fileNo: "F00000000000000526", subject: "Annual Administrative Review", sentBy: "ADMINISTRATION SECTION", sentOn: "2026-09-08T11:12:00", readOn: null, dueOn: null, remarks: "For examination", status: "Unread", priority: "Normal" },
  { id: "file-532", compNo: 447, fileNo: "F00000000000000532", subject: "Office Infrastructure Proposal", sentBy: "ESTABLISHMENT BRANCH", sentOn: "2026-09-12T10:05:00", readOn: "2026-09-12T12:20:00", dueOn: null, remarks: "Please review", status: "Read", priority: "Normal" },
  { id: "file-541", compNo: 456, fileNo: "F00000000000000541", subject: "Training Programme Approval", sentBy: "TRAINING BRANCH", sentOn: "2026-09-16T09:35:00", readOn: null, dueOn: null, remarks: "Priority review", status: "Unread", priority: "High" }
];
const STORAGE_KEY = "selo-files-inbox-mock-v1";
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const value = JSON.parse(raw);
      if (value && typeof value === "object" && "files" in value && Array.isArray(value.files) && "movements" in value && Array.isArray(value.movements))
        return value;
    }
  }
  catch { /* Fall back to demo data */ }
  return { files: INITIAL_FILES, movements: [] };
}
function save(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  }
  catch { /* Storage may be disabled */ }
}
function formatDate(value) {
  if (!value)
    return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true
  }).format(d);
}
//function statusClass(value) { return value.toLowerCase().replace(/\s+/g, "-"); }
function statusClass(value) {
    return String(value || "Unread")
        .toLowerCase()
        .replace(/\s+/g, "-");
}
export default function FilesInbox() {
  const navigate = useNavigate();
  const [data, setData] = useState({
    files: [],
    movements: []
  });

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [sendPromptOpen, setSendPromptOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState("list");
  const [sortKey, setSortKey] = useState("sentOn");
  const [sortDirection, setSortDirection] = useState("desc");
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [action, setAction] = useState(null);
  const [recipient, setRecipient] = useState("");
  const [remarks, setRemarks] = useState("");
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    const fetchInboxFiles = async () => {
        try {
            setLoading(true);
            setApiError("");
            console.log("Calling Inbox API...");
            const records = await getInboxFilesApi();
            console.log("Inbox records received:", records);
            setData(prev => ({
                ...prev,
                files: records
            }));
            setSelectedIds([]);
        } catch (error) {
            console.error("Error fetching Inbox files:", error);
            setApiError("Failed to load Inbox files.");
        } finally {
            setLoading(false);
        }
    };
    fetchInboxFiles();
    const handleFocus = () => {
        fetchInboxFiles();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
        window.removeEventListener("focus", handleFocus);
    };
}, []);
  const files = data.files;
  const notify = (message, severity = "info") => setNotice({ message, severity });
  const stats = useMemo(() => ({
    total: files.length, unread: files.filter(f => f.status === "Unread").length,
    read: files.filter(f => f.readOn !== null).length,
    attention: files.filter(f => f.status === "Overdue" || f.status === "Due Soon").length
  }), [files]);
  const filtered = useMemo(() => files.filter(f => {
    const q = search.trim().toLowerCase();
    return (statusFilter === "All" || f.status === statusFilter) &&
      (!q || [f.computerNumber, f.documentId, f.subject, f.sentBy, f.remarks].some(v => String(v).toLowerCase().includes(q)));
  }).sort((a, b) => {
    const av = a[sortKey] ?? "", bv = b[sortKey] ?? "";
    const diff = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
    return sortDirection === "asc" ? diff : -diff;
  }), [files, search, statusFilter, sortKey, sortDirection]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = files.filter(f => selectedIds.includes(f.id));
  const allSelected = visible.length > 0 && visible.every(f => selectedIds.includes(f.id));
  const someSelected = visible.some(f => selectedIds.includes(f.id));
  const toggle = (id) => setSelectedIds(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const togglePage = () => setSelectedIds(old => allSelected ? old.filter(id => !visible.some(f => f.id === id)) : Array.from(new Set([...old, ...visible.map(f => f.id)])));
  const changeSort = (key) => {
    if (sortKey === key)
      setSortDirection(d => d === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDirection("asc");
    } setPage(1);
  };
  const openDetails = (f) => {
    // Persist demo rows before leaving Inbox so File View resolves this file by id.
    const next = f.status === "Unread"
      ? { ...data, files: data.files.map(row => row.id === f.id ? { ...row, status: "Read", readOn: new Date().toISOString() } : row) }
      : data;
    save(next);
    if (next !== data)
      setData(next);
    console.log("navigating to:", `/files/view/${encodeURIComponent(f.encryptedDocumentId)}`);
    navigate(`/files/view/${encodeURIComponent(f.encryptedDocumentId)}`);
  };
  const openAction = (kind) => {
    if (!selected.length) {
      notify("Please select at least one file.", "warning");
      return;
    }
    if (kind === "send") {
      setSendPromptOpen(true);
      return;
    }
    if (kind === "receipt") {
      setReceiptOpen(true);
      return;
    }
    setRecipient("");
    setRemarks("");
    setAction(kind);
  };
  const continueToSend = (includeNote) => {
    if (!selected.length) {
      setSendPromptOpen(false);
      return;
    }
    // Persist demo inbox rows before navigating so a refreshed Send page can load them.
    save(data);
    const ids = selected.map(file => file.id);
    const params = new URLSearchParams({ source: "inbox", note: includeNote ? "1" : "0" });
    ids.forEach(id => params.append("id", id));
    setSendPromptOpen(false);
    navigate(`/files/send?${params.toString()}`, { state: { fileIds: ids, includeNote, source: "inbox" } });
  };
  const confirmAction = () => {
    if (action !== "close")
      return;
    if (!remarks.trim()) {
      notify("Please enter a reason for closing.", "warning");
      return;
    }
    const snapshot = readWorkflowSnapshot();
    // Initial Inbox demo rows are seeded by save(data) on selection/navigation.
    const fresh = snapshot.inbox.files.length ? snapshot.inbox.files : data.files;
    const selectedSet = new Set(selectedIds);
    const current = fresh.filter(f => selectedSet.has(f.id));
    if (current.length !== selectedSet.size) {
      notify("Inbox changed. Refresh and select again.", "warning");
      return;
    }
    if (current.some(f => snapshot.files.some(saved => saved.id === f.id && saved.status !== "Created"))) {
      notify("One or more files have already moved.", "warning");
      return;
    }
    const now = new Date().toISOString();
    const moved = current.map(f => ({ ...toSendDocument(f), status: "Closed" }));
    const movementRecords = current.map(f => ({
      id: `${f.id}-close-${now}`, fileId: f.id, fileNo: f.fileNo,
      action: "close", date: now, remarks: remarks.trim()
    }));
    try {
      commitWorkflow({
        files: [...snapshot.files.filter(f => !selectedSet.has(f.id)), ...moved],
        movements: [...snapshot.movements, ...movementRecords],
        inbox: { files: fresh.filter(f => !selectedSet.has(f.id)), movements: [...snapshot.inbox.movements, ...movementRecords.map(m => ({ id: m.id, fileNo: m.fileNo, action: "close", on: m.date, remarks: m.remarks }))] }
      });
      setData(load());
      setSelectedIds([]);
      setAction(null);
      setPage(1);
      notify(`${current.length} file(s) moved to Closed Files.`, "success");
    }
    catch {
      notify("Unable to save file closure in browser storage.", "warning");
    }
  };
  const reset = () => { setSearch(""); setStatusFilter("All"); setPage(1); setSelectedIds([]); };
  const sortHeader = (label, key) => <button type="button" className={`files-inbox-sort ${sortKey === key ? "is-active" : ""}`} onClick={() => changeSort(key)} aria-label={`Sort by ${label}`}>{label}<SortRounded fontSize="inherit" /></button>;
 const fileBadge = (f) => {
    const status = f.status || "Unread";

    return (
        <span className={`files-inbox-status ${statusClass(status)}`}>
            <span />
            {status}
        </span>
    );
};
  return <div className="files-inbox-page" data-page="files-inbox" data-component="FilesInbox">
    <header className="files-inbox-heading">
      <div className="files-inbox-heading-left"><div className="files-inbox-heading-icon"><InboxOutlined /></div><div><div className="files-inbox-breadcrumb">eFile <span>/</span> Files <span>/</span> Inbox</div><h1>Files Inbox</h1><p>Review, track and manage files received at your desk.</p></div></div>
      <div className="files-inbox-heading-actions"><Tooltip title="Reset search and filters"><IconButton className="files-inbox-icon-button" onClick={reset} aria-label="Reset filters"><RefreshRounded /></IconButton></Tooltip><span className="files-inbox-live-label"><span className="files-inbox-live-dot" /> Mock data</span></div>
    </header>
    <div className="files-inbox-stats">
      {([{ label: "Total Files", value: stats.total, sub: "In your inbox", icon: <FolderOpenOutlined />, kind: "total" },
      { label: "Unread Files", value: stats.unread, sub: "Awaiting review", icon: <InboxOutlined />, kind: "unread" },
      { label: "Read Files", value: stats.read, sub: "Already opened", icon: <MarkEmailReadOutlined />, kind: "read" },
      { label: "Needs Attention", value: stats.attention, sub: "Due soon or overdue", icon: <AccessTimeOutlined />, kind: "attention" }]).map(s => <div className="files-inbox-stat-card" key={s.kind}><div className={`files-inbox-stat-icon ${s.kind}`}>{s.icon}</div><div><span>{s.label}</span><strong>{s.value}</strong><small>{s.sub}</small></div></div>)}
    </div>
    <section className="files-inbox-panel">
      <div className="files-inbox-toolbar"><div className="files-inbox-toolbar-title"><div className="files-inbox-toolbar-icon"><DescriptionOutlined /></div><div><h2>Received Files</h2><p>{filtered.length} record(s) found</p></div></div>
        <div className="files-inbox-toolbar-controls">
          <TextField size="small" className="files-inbox-search" placeholder="Search file no., subject, sender..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> }, htmlInput: { "aria-label": "Search files" } }} />
          <Tooltip title="Filters"><IconButton className={`files-inbox-icon-button ${showFilters ? "is-active" : ""}`} onClick={() => setShowFilters(x => !x)} aria-label="Toggle filters"><TuneRounded /></IconButton></Tooltip>
          <div className="files-inbox-view-switch" role="group" aria-label="Display mode"><Tooltip title="List view"><IconButton className={view === "list" ? "is-active" : ""} onClick={() => setView("list")} aria-label="List view" aria-pressed={view === "list"}><ListRounded /></IconButton></Tooltip><Tooltip title="Grid view"><IconButton className={view === "grid" ? "is-active" : ""} onClick={() => setView("grid")} aria-label="Grid view" aria-pressed={view === "grid"}><GridViewRounded /></IconButton></Tooltip></div>
          <Button className="files-inbox-action receipt" size="small" variant="outlined" startIcon={<ReceiptLongOutlined />} disabled={!selected.length} onClick={() => openAction("receipt")}>Put in Receipt</Button>
          <Button className="files-inbox-action send" size="small" variant="contained" startIcon={<SendOutlined />} disabled={!selected.length} onClick={() => openAction("send")}>Send</Button>
          <Button className="files-inbox-action close" size="small" variant="outlined" color="error" startIcon={<CloseRounded />} disabled={!selected.length} onClick={() => openAction("close")}>Close</Button>
        </div>
      </div>
      {showFilters && <div className="files-inbox-filters"><label htmlFor="files-inbox-status-filter">File Status</label><FormControl size="small"><Select id="files-inbox-status-filter" value={statusFilter} onChange={e => { setStatusFilter(String(e.target.value)); setPage(1); }}>{["All", "Unread", "Read", "Due Soon", "Overdue"].map(x => <MenuItem key={x} value={x}>{x === "All" ? "All Statuses" : x}</MenuItem>)}</Select></FormControl><Button size="small" onClick={reset}>Clear filters</Button></div>}
      {!!selected.length && <div className="files-inbox-selection-bar"><strong>{selected.length}</strong> file(s) selected <button type="button" onClick={() => setSelectedIds([])}>Clear selection</button></div>}
      {view === "list" ? <div className="files-inbox-table-scroll"><table className="files-inbox-table"><thead><tr><th className="files-inbox-check-cell"><Checkbox size="small" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={togglePage} slotProps={{ input: { "aria-label": "Select visible files" } }} /></th><th>Type</th><th>{sortHeader("Comp. No.", "computerNumber")}</th><th>{sortHeader("File No.", "fileNo")}</th><th>{sortHeader("Subject", "subject")}</th><th>{sortHeader("Sent By", "sentBy")}</th><th>{sortHeader("Sent On", "sentOn")}</th><th>{sortHeader("Read On", "readOn")}</th><th>{sortHeader("Due On", "dueOn")}</th><th>Remarks</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map(f => <tr key={f.id} className={`${selectedIds.includes(f.id) ? "is-selected" : ""} ${f.status === "Unread" ? "is-unread" : ""}`}><td className="files-inbox-check-cell"><Checkbox size="small" checked={selectedIds.includes(f.id)} onChange={() => toggle(f.id)} slotProps={{ input: { "aria-label": `Select file ${f.fileNo}` } }} /></td><td><span className="files-inbox-file-type">D</span></td><td className="files-inbox-comp-no">{f.computerNumber}</td><td><button type="button" className="files-inbox-file-link" onClick={() => openDetails(f)}>{f.fileNo}</button></td><td><div className="files-inbox-subject">{f.subject}{f.priority === "High" && <span className="files-inbox-priority">Priority</span>}</div></td><td>{f.sentBy}</td><td>{formatDate(f.sentOn)}</td><td>{formatDate(f.readOn)}</td><td>{formatDate(f.dueOn)}</td><td className="files-inbox-remarks">{f.remarks}</td><td>{fileBadge(f)}</td><td><Tooltip title="View file"><IconButton size="small" onClick={() => openDetails(f)} aria-label={`View ${f.fileNo}`}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip></td></tr>)}</tbody></table>{!visible.length && <div className="files-inbox-empty"><InboxOutlined /><h3>No files found</h3><p>Try a different search or filter.</p><Button onClick={reset}>Reset filters</Button></div>}</div> :
        <div className="files-inbox-grid-area"><div className="files-inbox-grid-top"><Checkbox size="small" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={togglePage} slotProps={{ input: { "aria-label": "Select visible files" } }} /><span>Select all files on this page</span><span>{visible.length} displayed</span></div><div className="files-inbox-grid">{visible.map(f => <article key={f.id} className={`files-inbox-grid-card ${selectedIds.includes(f.id) ? "is-selected" : ""}`}><div className="files-inbox-grid-card-top"><span className="files-inbox-file-type">D</span>{fileBadge(f)}<Checkbox size="small" checked={selectedIds.includes(f.id)} onChange={() => toggle(f.id)} slotProps={{ input: { "aria-label": `Select file ${f.fileNo}` } }} /></div><button type="button" className="files-inbox-grid-file-no" onClick={() => openDetails(f)}>{f.fileNo}</button><h3>{f.subject}</h3>{f.priority === "High" && <span className="files-inbox-priority">Priority</span>}<dl><div><dt>Comp. No.</dt><dd>{f.computerNumber}</dd></div><div><dt>Sent by</dt><dd>{f.sentBy}</dd></div><div><dt>Sent on</dt><dd>{formatDate(f.sentOn)}</dd></div><div><dt>Due on</dt><dd>{formatDate(f.dueOn)}</dd></div></dl><div className="files-inbox-grid-card-bottom"><span>{f.remarks}</span><Button size="small" startIcon={<VisibilityOutlined />} onClick={() => openDetails(f)}>View</Button></div></article>)}</div>{!visible.length && <div className="files-inbox-empty"><InboxOutlined /><h3>No files found</h3><Button onClick={reset}>Reset filters</Button></div>}</div>}
      <footer className="files-inbox-footer"><div className="files-inbox-footer-summary">Showing <strong>{filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> entries</div><div className="files-inbox-pagination"><span>Rows per page</span><Select size="small" value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>{[10, 20, 50].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}</Select><strong className="files-inbox-page-counter">Page {currentPage} of {pages}</strong><IconButton size="small" disabled={currentPage <= 1} onClick={() => setPage(x => x - 1)} aria-label="Previous page"><ArrowBackIosNewRounded fontSize="small" /></IconButton><IconButton size="small" disabled={currentPage >= pages} onClick={() => setPage(x => x + 1)} aria-label="Next page"><ArrowForwardIosRounded fontSize="small" /></IconButton></div></footer>
    </section>
    <Dialog open={sendPromptOpen} onClose={() => setSendPromptOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { className: "files-inbox-action-dialog" } }}>
      <DialogTitle>Send Selected File{selected.length === 1 ? "" : "s"}</DialogTitle>
      <DialogContent>
        <p className="files-inbox-dialog-description">Do you want to send the file with note?</p>
        <p className="files-inbox-dialog-description">{selected.length} file(s): {selected.map(file => file.fileNo).join(", ")}</p>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1, flexWrap: "wrap" }}>
        <Button onClick={() => setSendPromptOpen(false)}>Cancel</Button>
        <Button variant="outlined" onClick={() => continueToSend(false)}>Without Note</Button>
        <Button variant="contained" color="success" onClick={() => continueToSend(true)}>With Note</Button>
      </DialogActions>
    </Dialog>
    <Dialog open={!!action} onClose={() => setAction(null)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "files-inbox-action-dialog" } }}><DialogTitle>{action === "receipt" ? "Put in Receipt" : action === "send" ? "Send Files" : "Close Files"}</DialogTitle><DialogContent><p className="files-inbox-dialog-description">{selected.length} selected file(s): {selected.map(f => f.fileNo).join(", ")}</p>{action !== "close" && <TextField fullWidth required size="small" margin="normal" label={action === "receipt" ? "Receipt number / reference" : "Recipient / section"} value={recipient} onChange={e => setRecipient(e.target.value)} />}<TextField fullWidth multiline minRows={3} size="small" margin="normal" label={action === "close" ? "Reason for closing (required)" : "Remarks (optional)"} value={remarks} onChange={e => setRemarks(e.target.value)} /><Alert severity="info" sx={{ mt: 2 }}>Demo workflow: changes are saved locally in this browser. This does not update the separate Receipt store or backend.</Alert></DialogContent><DialogActions><Button onClick={() => setAction(null)}>Cancel</Button><Button variant="contained" color={action === "close" ? "error" : "primary"} onClick={confirmAction}>Confirm {action === "receipt" ? "Put in Receipt" : action === "send" ? "Send" : "Close"}</Button></DialogActions></Dialog>
    <AttachReceiptsModal open={receiptOpen} files={selected.map(file => ({ id: file.id, fileNo: file.fileNo, subject: file.subject }))} onClose={() => setReceiptOpen(false)} onAttached={count => { setReceiptOpen(false); setSelectedIds([]); notify(`${count} receipt / file attachment(s) linked successfully.`, "success"); }} />
    <Snackbar open={!!notice} autoHideDuration={4000} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert variant="filled" severity={notice?.severity ?? "info"} onClose={() => setNotice(null)}>{notice?.message}</Alert></Snackbar>
  </div>;
}
