import { useCallback, useEffect, useMemo, useState } from "react";
// 18112026 START
import { useLocation, useNavigate } from "react-router-dom";
// 18112026 END
import { Alert, Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, InputAdornment, Snackbar, TextField, Tooltip } from "@mui/material";
import { CheckCircleOutlineRounded, CloseRounded, FilterAltOutlined, FolderOpenOutlined, ReceiptLongOutlined, RefreshRounded, SearchRounded, SendOutlined, VisibilityOutlined } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import "./css/FilesCreated.css";
import AttachReceiptsModal from "../components/AttachReceiptsModal";
import { commitWorkflow, readWorkflowSnapshot } from "../store/fileWorkflow";
import { getAllCreatedFilesApi } from "../api/filesApi";
import { formatDate, dayKey } from "../../../utils/dateUtils";
const DEFAULT_FILTERS = { fileType: "", category: "", dateFrom: "", dateTo: "" };
const ACTION_LABEL = { receipt: "Put in Receipt", send: "Send", close: "Close" };
const ACTION_FIELDS = {
  receipt: [
    { name: "recipient", label: "Receipt reference / recipient", type: "text", required: true },
    { name: "remarks", label: "Remarks", type: "textarea", minRows: 2 }
  ],
  send: [
    { name: "recipient", label: "Send To / Section", type: "text", required: true },
    { name: "remarks", label: "Remarks", type: "textarea", minRows: 2 }
  ],
  close: [{ name: "remarks", label: "Reason for closing", type: "textarea", required: true, minRows: 2 }]
};

export default function FilesCreated() {
  const navigate = useNavigate();
  // 18112026 START
  const location = useLocation();
  // 18112026 END
  const [allFiles, setAllFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [action, setAction] = useState(null);
  const [sendPromptOpen, setSendPromptOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  // 18112026 START
  const [notice, setNotice] = useState(() =>
    location.state?.putInFileNotice
      ? { text: location.state.putInFileNotice, severity: "success" }
      : null
  );
  // 18112026 END
  const reload = useCallback(async () => {
    try {
        setLoading(true);
        setApiError("");
        const records = await getAllCreatedFilesApi();
        setAllFiles(records);
    } catch (error) {
        setApiError("Failed to load created files.");
    } finally {
        setLoading(false);
    }
}, []);
 useEffect(() => {
    reload();

    const handleFocus = () => {
        reload();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
        window.removeEventListener("focus", handleFocus);
    };
}, [reload]);
  // 18112026 START
  useEffect(() => {
    if (location.state?.putInFileNotice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);
  // 18112026 END
  //const created = useMemo(() => allFiles.filter(file => file.status === "YETTOPUTUP"), [allFiles]);
  const created = allFiles;
  const categories = useMemo(() => [...new Set(created.map(file => file.mainCategory).filter(Boolean))].sort(), [created]);
  const visible = useMemo(() => created.filter(file => {
    const q = searchText.trim().toLowerCase();
    if (q && ![file.computerNumber,file.subject, file.documentNumber, file.mainCategory, file.subjectCategory, file.createdOn, file.remarks].some(value => String(value ?? "").toLowerCase().includes(q)))
      return false;
    if (filters.fileType && file.fileType !== filters.fileType)
      return false;
    if (filters.category && file.mainCategory !== filters.category)
      return false;
    const date = dayKey(file.createdOn);
    if (filters.dateFrom && (!date || date < filters.dateFrom))
      return false;
    if (filters.dateTo && (!date || date > filters.dateTo))
      return false;
    return true;
  }), [created, searchText, filters]);
  // 18112026 START
  const getFileRowId = (file) => file.documentId || file.encryptedDocumentId || file.id;
  const selected = useMemo(() => created.filter(file => selectedIds.includes(getFileRowId(file))), [created, selectedIds]);
  // 18112026 END
  const hasFilters = Object.values(filters).some(Boolean);
  const notify = (text, severity = "success") => setNotice({ text, severity });
  const openAction = (next) => {
    if (!selected.length) {
      notify("Select at least one file first.", "warning");
      return;
    }
    if (next === "send") {
      setSendPromptOpen(true);
      return;
    }
    if (next === "receipt") {
      setReceiptOpen(true);
      return;
    }
    setAction(next);
  };
  const continueToSend = (includeNote) => {
    if (!selected.length) {
      setSendPromptOpen(false);
      return;
    }
    const params = new URLSearchParams();
    selected.forEach(file => params.append("id", file.id));
    params.set("note", includeNote ? "1" : "0");
    setSendPromptOpen(false);
    navigate(`/files/send?${params.toString()}`, { state: { fileIds: selected.map(file => file.id), includeNote } });
  };
  const confirmAction = async (values) => {
    if (!action || !selected.length)
      return;
    const recipient = String(values.recipient ?? "").trim();
    const remarks = String(values.remarks ?? "").trim();
    const now = new Date().toISOString();
    const ids = new Set(selected.map(file => file.id));
    const nextStatus = action === "send" ? "Sent" : action === "close" ? "Closed" : "In Receipt";
    const movements = selected.map(file => ({
      id: `${file.id}-${action}-${now}`, fileId: file.id, fileNo: file.fileNo,
      action, date: now, recipient: recipient || undefined, remarks
    }));
    try {
      // Re-check current statuses and commit both status and history together.
      const snapshot = readWorkflowSnapshot();
      const current = snapshot.files.filter(file => ids.has(file.id) && file.status === "Created");
      if (current.length !== ids.size) {
        notify("File status changed. Refresh and select again.", "error");
        reload();
        return;
      }
      commitWorkflow({
        ...snapshot,
        files: snapshot.files.map(file => ids.has(file.id) && file.status === "Created" ? { ...file, status: nextStatus } : file),
        movements: [...snapshot.movements, ...movements]
      });
      reload();
      setSelectedIds([]);
      setAction(null);
      notify(`${selected.length} file(s) ${action === "send" ? "sent" : action === "close" ? "closed" : "moved to receipt"} in local storage.`);
    }
    catch {
      notify("Unable to save changes to browser storage.", "error");
    }
  };
  const openFile = (file) => navigate(`/files/view/${encodeURIComponent(file.encryptedDocumentId)}`);
  const columns = [
    { id: "type", header: "Type", width: 64, render: file => <span className={`created-type ${file.fileType === "data-form" ? "data" : "ordinary"}`} title={file.fileType === "data-form" ? "Data Form File" : "Ordinary File"}>{file.fileType === "data-form" ? "D" : "O"}</span>, searchValue: file => file.fileType },
    { id: "compNo", header: "Comp. No.", width: 105, render: file => file.computerNumber ?? "—", sortValue: file => file.computerNumber ?? "" },
    { id: "fileNo", header: "File No.", render: file => <button className="created-file-link" type="button" onClick={() => openFile(file)}>{file.documentNumber}</button>, sortValue: file => file.documentNumber },
    { id: "subject", header: "Subject", render: file => <strong className="created-subject">{file.subject || file.subCategory || "—"}</strong>, sortValue: file => file.subject },
    { id: "category", header: "Subject / Main Category", render: file => <span>{file.subjectCategory || "—"}</span>, sortValue: file => file.subjectCategory },
    { id: "created", header: "Created On", render: file => formatDate(file.createdOn), sortValue: file => file.createdOn },
    { id: "remarks", header: "Remarks", render: file => <span className="created-remarks" title={file.remarks}>{file.remarks || "—"}</span>, searchValue: file => file.remarks },
    { id: "action", header: "Action", width: 85, render: file => <Tooltip title="Open File View"><IconButton size="small" color="primary" aria-label={`Open ${file.documentNumber}`} onClick={() => openFile(file)}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip> }
  ];
  const filterFields = [
    { name: "fileType", label: "File Type", type: "select", options: [{ label: "All types", value: "" }, { label: "Ordinary File", value: "ordinary" }, { label: "Data Form File", value: "data-form" }] },
    { name: "category", label: "Main Category", type: "select", options: [{ label: "All categories", value: "" }, ...categories.map(category => ({ label: category, value: category }))] },
    { name: "dateFrom", label: "Created From", type: "date" },
    { name: "dateTo", label: "Created To", type: "date", validate: (value, values) => values.dateFrom && value && String(value) < String(values.dateFrom) ? "End date cannot be before start date" : undefined }
  ];
  return <main className="files-created-page" data-page="files-created">
    <section className="created-workspace" aria-label="Created files">
      <header className="created-heading">
        <div className="created-heading-identity">
          <span className="created-heading-icon"><FolderOpenOutlined /></span>
          <div className="created-heading-title">
            <div className="created-breadcrumb">eFile <span>/</span> <strong>Created</strong><span className="created-dots">•••</span></div>
            <h1>Created Files</h1>
          </div>
        </div>
        <div className="created-heading-tools">
          <TextField size="small" className="created-search" placeholder="Search by Subject or File No." value={searchText} onChange={event => setSearchText(event.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>, endAdornment: searchText ? <InputAdornment position="end"><IconButton size="small" onClick={() => setSearchText("")} aria-label="Clear search"><CloseRounded fontSize="small" /></IconButton></InputAdornment> : undefined } }} />
          <Tooltip title="Advanced filters"><IconButton className={`created-tool-icon ${hasFilters ? "active" : ""}`} onClick={() => setFilterOpen(true)} aria-label="Advanced filters"><FilterAltOutlined /></IconButton></Tooltip>
          <Tooltip title="Refresh"><IconButton className="created-tool-icon" onClick={reload} aria-label="Refresh created files"><RefreshRounded /></IconButton></Tooltip>
          <span className="created-heading-divider" />
          <Button className="created-action receipt" variant="outlined" size="small" startIcon={<ReceiptLongOutlined />} disabled={!selected.length} onClick={() => openAction("receipt")}>Put in Receipt</Button>
          <Button className="created-action send" variant="contained" size="small" startIcon={<SendOutlined />} disabled={!selected.length} onClick={() => openAction("send")}>Send</Button>
          <Button className="created-action close" variant="outlined" size="small" startIcon={<CloseRounded />} disabled={!selected.length} onClick={() => openAction("close")}>Close</Button>
        </div>
      </header>
      {hasFilters && <div className="created-active-filters"><FilterAltOutlined fontSize="small" /> Advanced filters applied <button type="button" onClick={() => { setFilters(DEFAULT_FILTERS); setSelectedIds([]); }}>Clear filters</button></div>}
      <div className="created-table-container">
        {selected.length > 0 && <Chip className="created-table-selected-count" size="small" color="primary" variant="outlined" label={`${selected.length} selected`} />}
        {/* Loading message */}
{loading && (
    <Alert severity="info">
        Loading created files...
    </Alert>
)}

{/* API error message */}
{apiError && (
    <Alert severity="error">
        {apiError}
    </Alert>
)}

{/* Existing table */}
        {/* 18112026 START */}
        <DataTableController rows={visible} columns={columns} getRowId={getFileRowId} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={setSelectedIds} enableSearch={false} enableGridView initialPageSize={10} pageSizeOptions={[10, 20, 50]} emptyMessage={created.length ? "No created files match your search or filters." : "No files created yet. Generate a new eFile to see it here."} className="created-files-table" renderGridCard={(file, isSelected, toggle) => <article className={`created-grid-card ${isSelected ? "selected" : ""}`}>
          <div className="created-grid-card-top"><span className={`created-type ${file.fileType === "data-form" ? "data" : "ordinary"}`}>{file.fileType === "data-form" ? "D" : "O"}</span><Chip size="small" label="Created" color="success" variant="outlined" /><Button size="small" variant={isSelected ? "contained" : "outlined"} onClick={toggle}>{isSelected ? "Selected" : "Select"}</Button></div>
          <button type="button" className="created-grid-file-link" onClick={() => openFile(file)}>{file.fileNo}</button>
          <h3>{file.subject || file.subCategory || "Untitled"}</h3><p>{file.mainCategory || "—"}</p>
          <dl><div><dt>Comp. No.</dt><dd>{file.compNo ?? "—"}</dd></div><div><dt>Created On</dt><dd>{formatDate(file.createdAt)}</dd></div><div><dt>Remarks</dt><dd>{file.remarks || "—"}</dd></div></dl>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => openFile(file)}>Open File</Button>
        </article>} />
        {/* 18112026 END */}
      </div>
    </section>
    <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "created-dialog" } }}>
      <DialogTitle><FilterAltOutlined fontSize="small" /> Filter Created Files <IconButton onClick={() => setFilterOpen(false)} aria-label="Close filters"><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><FormController key={`filters-${filterOpen}-${JSON.stringify(filters)}`} fields={filterFields} initialValues={{ ...filters }} submitLabel="Apply Filters" resetLabel="Clear" onReset={() => setFilters(DEFAULT_FILTERS)} onSubmit={values => { setFilters({ fileType: String(values.fileType ?? ""), category: String(values.category ?? ""), dateFrom: String(values.dateFrom ?? ""), dateTo: String(values.dateTo ?? "") }); setSelectedIds([]); setFilterOpen(false); }} /></DialogContent>
    </Dialog>
    <Dialog open={sendPromptOpen} onClose={() => setSendPromptOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { className: "created-dialog created-send-prompt" } }}>
      <DialogTitle><SendOutlined fontSize="small" /> Send eFile <IconButton onClick={() => setSendPromptOpen(false)} aria-label="Close send prompt"><CloseRounded /></IconButton></DialogTitle>
      <DialogContent>
        <p className="created-dialog-intro"><strong>Do you want to send the file with note?</strong></p>
        <p className="created-dialog-intro">{selected.length} file(s) selected. Choose whether to include the saved Green Note, then select a recipient on the Send screen.</p>
        <div className="created-send-prompt-actions">
          <Button variant="text" onClick={() => setSendPromptOpen(false)}>Cancel</Button>
          <Button variant="outlined" onClick={() => continueToSend(false)}>Without Note</Button>
          <Button variant="contained" color="success" startIcon={<SendOutlined />} onClick={() => continueToSend(true)}>With Note</Button>
        </div>
      </DialogContent>
    </Dialog>
    <Dialog open={!!action} onClose={() => setAction(null)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "created-dialog" } }}>
      <DialogTitle><CheckCircleOutlineRounded fontSize="small" /> {action ? ACTION_LABEL[action] : ""} <IconButton onClick={() => setAction(null)} aria-label="Close action"><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><p className="created-dialog-intro">{selected.length} file(s) selected. {selected.map(file => file.fileNo).join(", ")}</p>
        {action && <FormController key={action} fields={ACTION_FIELDS[action]} initialValues={{ recipient: "", remarks: "" }} submitLabel={`Confirm ${ACTION_LABEL[action]}`} onSubmit={confirmAction} />}
        <Alert severity="info" sx={{ mt: 2 }}>Local browser workflow. Actual Send / Receipt / Close APIs are not connected yet.</Alert>
      </DialogContent>
    </Dialog>
    <AttachReceiptsModal open={receiptOpen} files={selected.map(file => ({ id: file.id, fileNo: file.fileNo, subject: file.subject }))} onClose={() => setReceiptOpen(false)} onAttached={count => { setReceiptOpen(false); setSelectedIds([]); notify(`${count} receipt / file attachment(s) linked successfully.`); }} />
    <Snackbar open={!!notice} autoHideDuration={3500} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert severity={notice?.severity ?? "success"} variant="filled" onClose={() => setNotice(null)}>{notice?.text}</Alert></Snackbar>
  </main>;
}
