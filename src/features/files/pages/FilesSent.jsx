import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, InputAdornment, Snackbar, TextField, Tooltip } from "@mui/material";
import { CloseRounded, FilterAltOutlined, GridViewRounded, ListAltRounded, RefreshRounded, SearchRounded, SendRounded, UndoRounded, VisibilityOutlined } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { readCreatedFiles, readFileMovements } from "../store/createdFilesStorage";
import "./css/FilesSent.css";
import { commitWorkflow, readWorkflowSnapshot, toInboxFile } from "../store/fileWorkflow";
import {getSentFilesListApi} from "../api/file_view";
const EMPTY_FILTERS = { action: "", priority: "", dateFrom: "", dateTo: "" };
const OLD_MOVEMENT_MESSAGE = "This is an old movement history and cannot be pulled back.";
const ACTIONS = ["Approved", "For Approval", "For Information", "For Payment", "Forward", "Not Approved", "Observation", "Please Discuss", "Prepare Presentation", "Put Up again", "Rejected", "Seen"];
const PRIORITIES = ["Immediate", "Most Immediate", "Out Today"];
import { formatDate ,dayKey} from "../../../utils/dateUtils";

/** One calendar month, with end-of-month clamping (Jan 31 -> Feb 28/29). */
function oneMonthAfter(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const lastDay = new Date(year, month + 2, 0).getDate();
  return new Date(year, month + 1, Math.min(date.getDate(), lastDay), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
}
function eligibleForPullback(movement, now = new Date()) {
  if (!movement || movement.action !== "send")
    return false;
  const sent = new Date(movement.date);
  return Number.isFinite(sent.getTime()) && sent <= now && now <= oneMonthAfter(sent);
}
function latestSentMovement(fileId, movements) {
  return movements.filter(item => item.fileId === fileId && item.action === "send")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] ?? null;
}

const PRIORITY_LABELS = { 0: "Normal", 1: "Immediate", 2: "Most Immediate", 3: "Out Today" };
// Parses "12/11/2026 05:28:33 PM" (DD/MM/YYYY) into a Date
function parseApiDate(value) {
  if (!value) return null;
  const m = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!m) {
    const fallback = new Date(value);
    return Number.isFinite(fallback.getTime()) ? fallback : null;
  }
  const [, dd, mm, yyyy, hh, min, ss = "0", period] = m;
  let hour = Number(hh) % 12;
  if (period && period.toUpperCase() === "PM") hour += 12;
  return new Date(Number(yyyy), Number(mm) - 1, Number(dd), hour, Number(min), Number(ss));
}
// Maps one API row into the { file, movement } shape the table already uses
function toSentRow(row) {
  const [name = "", ...orgParts] = String(row.currentlyWith ?? "").split(", ");
  const sentOn = parseApiDate(row.sentOn);
  const dueOn = parseApiDate(row.dueOn);
  return {
    file: {
      id: row.encryptedDocumentId || row.documentId,
      fileNo: row.documentId,
      compNo: row.computerNumber != null ? String(row.computerNumber) : "",
      subject: row.subject || "",
      subCategory: row.subjectSubCategory || "",
      fileType: row.fileType === "D" ? "data-form" : "ordinary",
    },
    movement: {
      action: "send",
      date: sentOn ? sentOn.toISOString() : "",
      dueDate: dueOn ? dueOn.toISOString() : "",
      recipient: name,
      organisation: orgParts.join(", "),
      diaryAction: row.action || "",
      priority: PRIORITY_LABELS[String(row.priority)] ?? "Normal",
    },
  };
}
// The API returns one row per movement, so keep only the latest movement for each file
function latestPerDocument(rows) {
  const byFile = new Map();
  rows.forEach(row => {
    const key = row.file.fileNo;
    const previous = byFile.get(key);
    if (!previous || String(row.movement.date) > String(previous.movement.date))
      byFile.set(key, row);
  });
  return [...byFile.values()];
}
export default function FilesSent() {
  const navigate = useNavigate();
  //const [files, setFiles] = useState(readCreatedFiles);
  const [files, setFiles] = useState([]);
  const [movements, setMovements] = useState(readFileMovements);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [gridView, setGridView] = useState(false);
  const [pullbackOpen, setPullbackOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const loadSent = useCallback(() => {
  getSentFilesListApi()
    .then(json => {
      if (json.status !== 200) throw new Error(json.errors || "Sent list request failed");
      setFiles(latestPerDocument((json.data?.data ?? []).map(toSentRow)));
    })
    .catch(err => {
      console.error("Sent list failed:", err.response?.data || err.message);
      setFiles([]);
    });
}, []);

// Movements are still local, used only by Pull Back eligibility
const reload = useCallback(() => setMovements(readFileMovements()), []);
useEffect(() => {
  loadSent();
}, [loadSent]);

useEffect(() => {
  window.addEventListener("storage", reload);
  window.addEventListener("focus", loadSent);
  window.addEventListener("selo-created-files-updated", reload);
  return () => {
    window.removeEventListener("storage", reload);
    window.removeEventListener("focus", loadSent);
    window.removeEventListener("selo-created-files-updated", reload);
  };
}, [reload, loadSent]);

  const allSent = useMemo(
  () => [...files].sort((a, b) => String(b.movement?.date ?? "").localeCompare(String(a.movement?.date ?? ""))),
  [files]
);
  const visible = useMemo(() => allSent.filter(row => {
    const { file, movement } = row;
    const q = search.trim().toLowerCase();
    if (q && ![file.fileNo, file.subject, file.subCategory, file.compNo, movement?.recipient, movement?.organisation, movement?.diaryAction]
      .some(value => String(value ?? "").toLowerCase().includes(q)))
      return false;
    if (filters.action && movement?.diaryAction !== filters.action)
      return false;
    if (filters.priority && movement?.priority !== filters.priority)
      return false;
    const date = dayKey(movement?.date);
    if (filters.dateFrom && (!date || date < filters.dateFrom))
      return false;
    if (filters.dateTo && (!date || date > filters.dateTo))
      return false;
    return true;
  }), [allSent, search, filters]);
  const selected = useMemo(() => allSent.filter(row => selectedIds.includes(row.file.id)), [allSent, selectedIds]);
  const hasFilters = Object.values(filters).some(Boolean);
  const notify = (message, severity = "warning") => setNotice({ message, severity });
  const openFile = (file) => navigate(`/files/view/${encodeURIComponent(file.id)}`);
  const openPullback = () => {
    if (!selected.length) {
      notify("Please select at least one sent file.");
      return;
    }
    if (selected.some(row => !eligibleForPullback(row.movement))) {
      notify(OLD_MOVEMENT_MESSAGE, "error");
      return;
    }
    setPullbackOpen(true);
  };
  const submitPullback = async (values) => {
    if (!selected.length)
      return;
    const freshFiles = readCreatedFiles();
    const freshMovements = readFileMovements();
    const ids = new Set(selected.map(row => row.file.id));
    const freshSelected = freshFiles.filter(file => ids.has(file.id) && file.status === "Sent");
    if (freshSelected.length !== ids.size) {
      setPullbackOpen(false);
      reload();
      setSelectedIds([]);
      notify("File status has changed. Please refresh and select again.", "error");
      return;
    }
    if (freshSelected.some(file => !eligibleForPullback(latestSentMovement(file.id, freshMovements)))) {
      setPullbackOpen(false);
      reload();
      notify(OLD_MOVEMENT_MESSAGE, "error");
      return;
    }
    const now = new Date().toISOString();
    const remarks = String(values.remarks ?? "").trim();
    const records = freshSelected.map(file => ({
      id: `${file.id}-pullback-${now}`, fileId: file.id, fileNo: file.fileNo,
      action: "pullback", date: now, remarks,
      recipient: latestSentMovement(file.id, freshMovements)?.recipient
    }));
    try {
      const snapshot = readWorkflowSnapshot();
      const returnedToInbox = freshSelected.filter(file => file.origin === "inbox");
      const inboxIds = new Set(returnedToInbox.map(file => file.id));
      commitWorkflow({
        files: snapshot.files.flatMap(file => {
          if (!ids.has(file.id) || file.status !== "Sent")
            return [file];
          return inboxIds.has(file.id) ? [] : [{ ...file, status: "Created" }];
        }),
        movements: [...snapshot.movements, ...records],
        inbox: {
          files: [...snapshot.inbox.files.filter(file => !inboxIds.has(file.id)), ...returnedToInbox.map(toInboxFile)],
          movements: [...snapshot.inbox.movements, ...records.filter(row => inboxIds.has(row.fileId)).map(row => ({ id: row.id, fileNo: row.fileNo, action: "pullback", on: row.date, remarks: row.remarks }))]
        }
      });
      setSelectedIds([]);
      setPullbackOpen(false);
      reload();
      notify(`${freshSelected.length} file(s) pulled back (${returnedToInbox.length} to Inbox, ${freshSelected.length - returnedToInbox.length} to Created).`, "success");
    }
    catch {
      notify("Could not save pullback in browser storage.", "error");
    }
  };
  const columns = [
    { id: "type", header: "Type", width: 58, render: row => <span className={`files-sent-type ${row.file.fileType === "data-form" ? "data" : "ordinary"}`}>{row.file.fileType === "data-form" ? "D" : "E"}</span>, sortValue: row => row.file.fileType },
    { id: "compNo", header: "Comp. No.", width: 100, render: row => row.file.compNo ?? "—", sortValue: row => row.file.compNo ?? "" },
    { id: "fileNo", header: "File No.", render: row => <button type="button" className="files-sent-link" onClick={() => openFile(row.file)}>{row.file.fileNo}</button>, sortValue: row => row.file.fileNo },
    { id: "subject", header: "Subject", render: row => <strong className="files-sent-subject">{row.file.subject || row.file.subCategory || "—"}</strong>, sortValue: row => row.file.subject },
    { id: "recipient", header: "Sent To", render: row => <div className="files-sent-person"><strong>{row.movement?.recipient || "—"}</strong><small>{row.movement?.organisation || ""}</small></div>, sortValue: row => row.movement?.recipient || "" },
    { id: "sentOn", header: "Sent On", render: row => formatDate(row.movement?.date), sortValue: row => row.movement?.date || "" },
    { id: "current", header: "Currently With", render: row => row.movement?.recipient ? <div className="files-sent-person"><strong>{row.movement.recipient}</strong><small>{row.movement.organisation || ""}</small></div> : "—", sortValue: row => row.movement?.recipient || "" },
    { id: "due", header: "Due On", render: row => formatDate(row.movement?.dueDate), sortValue: row => row.movement?.dueDate || "" },
    { id: "action", header: "Action", render: row => <span className="files-sent-action-label">{row.movement?.diaryAction || "—"}</span>, sortValue: row => row.movement?.diaryAction || "" },
    { id: "view", header: "", width: 48, render: row => <Tooltip title="Open File View"><IconButton size="small" color="primary" onClick={() => openFile(row.file)} aria-label={`Open ${row.file.fileNo}`}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip> }
  ];
  const filterFields = [
    { name: "action", label: "Diary Action", type: "select", options: [{ value: "", label: "All actions" }, ...ACTIONS.map(value => ({ value, label: value }))] },
    { name: "priority", label: "Priority", type: "select", options: [{ value: "", label: "All priorities" }, ...PRIORITIES.map(value => ({ value, label: value }))] },
    { name: "dateFrom", label: "Sent From", type: "date" },
    { name: "dateTo", label: "Sent To", type: "date", validate: (value, values) => values.dateFrom && value && String(value) < String(values.dateFrom) ? "End date must not be before start date" : undefined }
  ];
  return <main className="files-sent-page" data-page="files-sent">
    <section className="files-sent-workspace">
      <header className="files-sent-heading">
        <div className="files-sent-heading-left"><span className="files-sent-heading-icon"><SendRounded /></span><div><div className="files-sent-crumb">eFile <span>/</span> <strong>Sent</strong> <span className="files-sent-dots">•••</span></div><h1>Sent Files</h1></div></div>
        <div className="files-sent-heading-actions">
          <TextField size="small" className="files-sent-search" placeholder="Search by Subject or File No." value={search} onChange={event => setSearch(event.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>, endAdornment: search ? <InputAdornment position="end"><IconButton size="small" onClick={() => setSearch("")} aria-label="Clear search"><CloseRounded fontSize="small" /></IconButton></InputAdornment> : undefined } }} />
          <Tooltip title="Advanced filters"><IconButton className={`files-sent-tool ${hasFilters ? "active" : ""}`} onClick={() => setFilterOpen(true)} aria-label="Filter sent files"><FilterAltOutlined /></IconButton></Tooltip>

          <Tooltip title="Refresh"><IconButton className="files-sent-tool" onClick={reload} aria-label="Refresh sent files"><RefreshRounded /></IconButton></Tooltip>
          <span className="files-sent-toolbar-separator" />
          <Button className="files-sent-pullback" variant="contained" startIcon={<UndoRounded />} onClick={openPullback} disabled={!selected.length}>Pull Back</Button>
        </div>
      </header>
      {hasFilters && <div className="files-sent-active-filter"><FilterAltOutlined fontSize="small" /> Advanced filters active <button type="button" onClick={() => { setFilters(EMPTY_FILTERS); setSelectedIds([]); }}>Clear filters</button></div>}
      <div className="files-sent-record-toolbar">
        <div className="files-sent-record-count">
          <span>{visible.length} record(s) found</span>
          {selected.length > 0 && <Chip className="files-sent-selected-badge" size="small" variant="outlined" color="primary" label={`${selected.length} selected`} />}
        </div>
        <div className="files-sent-view-toggle" role="group" aria-label="View mode">
          <Tooltip title="Table view"><IconButton size="small" color={!gridView ? "primary" : "default"} onClick={() => setGridView(false)} aria-label="Table view"><ListAltRounded /></IconButton></Tooltip>
          <Tooltip title="Grid view"><IconButton size="small" color={gridView ? "primary" : "default"} onClick={() => setGridView(true)} aria-label="Grid view"><GridViewRounded /></IconButton></Tooltip>
        </div>
      </div>
      {!gridView ? <DataTableController className="files-sent-table" rows={visible} columns={columns} getRowId={row => row.file.id} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={setSelectedIds} enableSearch={false} initialPageSize={20} pageSizeOptions={[10, 20, 50]} emptyMessage={allSent.length ? "No sent files match your search or filters." : "No sent files yet. Send a file from Created Files to see it here."} /> : <div className="files-sent-grid-view">
        {visible.length ? visible.map(row => <article key={row.file.id} className={`files-sent-card ${selectedIds.includes(row.file.id) ? "selected" : ""}`}>
          <div className="files-sent-card-top"><span className={`files-sent-type ${row.file.fileType === "data-form" ? "data" : "ordinary"}`}>{row.file.fileType === "data-form" ? "D" : "O"}</span><Chip size="small" color="info" variant="outlined" label="Sent" /><Button size="small" variant={selectedIds.includes(row.file.id) ? "contained" : "outlined"} onClick={() => setSelectedIds(current => current.includes(row.file.id) ? current.filter(id => id !== row.file.id) : [...current, row.file.id])}>{selectedIds.includes(row.file.id) ? "Selected" : "Select"}</Button></div>
          <button type="button" className="files-sent-link" onClick={() => openFile(row.file)}>{row.file.fileNo}</button><h3>{row.file.subject || row.file.subCategory || "—"}</h3>
          <dl><div><dt>Comp. No.</dt><dd>{row.file.compNo ?? "—"}</dd></div><div><dt>Sent To</dt><dd>{row.movement?.recipient || "—"}</dd></div><div><dt>Sent On</dt><dd>{formatDate(row.movement?.date)}</dd></div><div><dt>Due On</dt><dd>{formatDate(row.movement?.dueDate)}</dd></div><div><dt>Action</dt><dd>{row.movement?.diaryAction || "—"}</dd></div></dl>
          <div className="files-sent-card-footer"><Button size="small" onClick={() => openFile(row.file)} startIcon={<VisibilityOutlined />}>Open File</Button>{eligibleForPullback(row.movement) ? <Chip size="small" color="success" variant="outlined" label="Pull Back eligible" /> : <Chip size="small" color="default" variant="outlined" label="Pull Back unavailable" />}</div>
        </article>) : <div className="files-sent-grid-empty">No sent files match your search or filters.</div>}
      </div>}
    </section>
    <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "files-sent-dialog" } }}>
      <DialogTitle><FilterAltOutlined fontSize="small" /> Filter Sent Files <IconButton onClick={() => setFilterOpen(false)} aria-label="Close filter"><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><FormController key={`sent-filter-${filterOpen}-${JSON.stringify(filters)}`} fields={filterFields} initialValues={{ ...filters }} submitLabel="Apply Filters" resetLabel="Clear" onReset={() => setFilters(EMPTY_FILTERS)} onSubmit={values => { setFilters({ action: String(values.action ?? ""), priority: String(values.priority ?? ""), dateFrom: String(values.dateFrom ?? ""), dateTo: String(values.dateTo ?? "") }); setSelectedIds([]); setFilterOpen(false); }} /></DialogContent>
    </Dialog>
    <Dialog open={pullbackOpen} onClose={() => setPullbackOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { className: "files-sent-dialog files-sent-pullback-dialog" } }}>
      <DialogTitle><UndoRounded fontSize="small" /> Pull Back File <IconButton onClick={() => setPullbackOpen(false)} aria-label="Close pullback"><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><p className="files-sent-dialog-description">Pull back {selected.length} selected file(s) to Created Files. A movement history entry will be saved.</p>
        <FormController key={`pullback-${selected.map(row => row.file.id).join("-")}`} fields={[{ name: "remarks", label: "Remarks", type: "textarea", minRows: 3, placeholder: "Enter remarks" }]} initialValues={{ remarks: "" }} resetLabel="Cancel / Clear" submitLabel="Pull Back" onSubmit={submitPullback} />
      </DialogContent>
    </Dialog>
    <Snackbar open={!!notice} autoHideDuration={4500} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert variant="filled" severity={notice?.severity || "warning"} onClose={() => setNotice(null)}>{notice?.message}</Alert></Snackbar>
  </main>;
}
