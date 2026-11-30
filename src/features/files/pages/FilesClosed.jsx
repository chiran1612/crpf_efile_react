import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import { ArchiveOutlined, CloseRounded, FilterAltOutlined, GridViewRounded, ListAltRounded, RefreshRounded, SearchRounded, VisibilityOutlined } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { getClosedFilesApi } from "../api/file_view";
import { readCreatedFiles, readFileMovements } from "../store/createdFilesStorage";
import "./css/FilesClosed.css";
const EMPTY_FILTERS = { fileType: "", priority: "", closedFrom: "", closedTo: "" };
const PRIORITIES = ["Immediate", "Most Immediate", "Out Today"];
function latestMovement(fileId, action, movements) {
  return movements.filter(m => m.fileId === fileId && m.action === action)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0] ?? null;
}
function dateLabel(value) {
  if (!value)
    return "—";
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true
  }).format(d) : "—";
}
function dateKey(value) {
  if (!value)
    return "";
  const d = new Date(value);
  if (!Number.isFinite(d.getTime()))
    return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const getFileType = (type) => {
  if (type === "D") return "data-form";
  if (type === "E") return "ordinary";
  return "unknown";
};
export default function FilesClosed() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [movements, setMovements] = useState(readFileMovements);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [gridView, setGridView] = useState(false);
  const reload = useCallback(async () => {
  try {
    setLoading(true);

    const response = await getClosedFilesApi({
      start: 0,
      length: 100,
      draw: 1,
      search,
    });

    console.log("Closed Files API response:", response);

    const tableData = response?.data ?? response;
    const records = Array.isArray(tableData?.data)
      ? tableData.data
      : [];

    setFiles(records);
  } catch (error) {
    console.error("Failed to fetch closed files:", error);
    setFiles([]);
  } finally {
    setLoading(false);
  }
}, [search]);

useEffect(() => {
  reload();
}, [reload]);
  useEffect(() => {
  window.addEventListener("selo-created-files-updated", reload);

  return () => {
    window.removeEventListener("selo-created-files-updated", reload);
  };
}, [reload]);

  const allClosed = useMemo(() => files.map(file => ({
  file,
  closed: {
    date: file.createdOn,
    remarks: file.remarks,
  },
  sent: {
    priority: file.priority,
    date: file.sentOn,
    dueDate: file.dueOn,
  },
})), [files]);
  const visible = useMemo(() => allClosed.filter(row => {
    const q = search.trim().toLowerCase();
    if (q && ![
      row.file.documentId, row.file.subject, row.file.subCategory, row.file.computerNumber,row.file.senderName,
      row.closed?.remarks, row.sent?.recipient, row.sent?.priority
    ].some(value => String(value ?? "").toLowerCase().includes(q)))
      return false;
    if (filters.fileType && getFileType(row.file.fileType) !== filters.fileType) {
      return false;
    }
    if (filters.priority && row.sent?.priority !== filters.priority)
      return false;
    const closedOn = dateKey(row.closed?.date);
    if (filters.closedFrom && (!closedOn || closedOn < filters.closedFrom))
      return false;
    if (filters.closedTo && (!closedOn || closedOn > filters.closedTo))
      return false;
    return true;
  }), [allClosed, search, filters]);
  const hasFilters = Object.values(filters).some(Boolean);
  const openFile = (file) => {
  navigate(
    `/files/view/${encodeURIComponent(file.encryptedDocumentId)}`
  );
};
  const columns = [
    {
  id: "type",
  header: "Type",
  width: 56,
  render: row => {
    const type = getFileType(row.file.fileType);

    return (
      <span className={`files-closed-type ${type === "data-form" ? "data" : "ordinary"}`}>
        {type === "data-form" ? "D" : "O"}
      </span>
    );
  },
  sortValue: row => row.file.fileType
},
    { id: "file", header: "File No.", render: row => <button type="button" className="files-closed-link" onClick={() => openFile(row.file)}>{row.file.documentId}</button>, sortValue: row => row.file.documentId },
    { id: "subject", header: "Subject", render: row => <strong className="files-closed-subject">{row.file.subject || row.file.subCategory || "—"}</strong>, sortValue: row => row.file.subject || row.file.subCategory },
    { id: "priority", header: "Priority", width: 116, render: row => row.sent?.priority ? <span className="files-closed-priority">{row.sent.priority}</span> : "—", sortValue: row => row.sent?.priority ?? "" },
    { id: "sentBy", header: "Sent by", render: row => row.file.senderName || "—", sortValue: row => row.file.senderName || "" },
    { id: "sentOn", header: "Sent On", render: row => dateLabel(row.sent?.date ?? (row.file.origin === "inbox" ? row.file.createdAt : undefined)), sortValue: row => row.sent?.date ?? (row.file.origin === "inbox" ? row.file.createdAt : "") },
    { id: "readOn", header: "Read On", render: row => dateLabel(row.file.readOn ?? undefined), sortValue: row => row.file.readOn || "" },
    { id: "dueOn", header: "Due On", render: row => dateLabel(row.sent?.dueDate ?? row.file.dueOn ?? undefined), sortValue: row => row.sent?.dueDate ?? row.file.dueOn ?? "" },
    { id: "remarks", header: "Remarks", render: row => <span className="files-closed-remarks" title={row.closed?.remarks || ""}>{row.closed?.remarks || "—"}</span>, sortValue: row => row.closed?.remarks ?? "" },
    { id: "view", header: "", width: 48, render: row => <Tooltip title="Open File View"><IconButton size="small" color="primary" aria-label={`Open ${row.file.documentId}`} onClick={() => openFile(row.file)}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip> }
  ];
  const filterFields = [
    { name: "fileType", label: "File Type", type: "select", options: [{ value: "", label: "All file types" }, { value: "ordinary", label: "Ordinary File" }, { value: "data-form", label: "Data Form File" }] },
    { name: "priority", label: "Priority", type: "select", options: [{ value: "", label: "All priorities" }, ...PRIORITIES.map(value => ({ value, label: value }))] },
    { name: "closedFrom", label: "Closed From", type: "date" },
    { name: "closedTo", label: "Closed To", type: "date", validate: (value, values) => values.closedFrom && value && String(value) < String(values.closedFrom) ? "End date must not be before start date" : undefined }
  ];
  const toggleSelected = (id) => setSelectedIds(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  return <main className="files-closed-page" data-page="files-closed">
    <section className="files-closed-workspace">
      <header className="files-closed-heading">
        <div className="files-closed-heading-left">
          <span className="files-closed-heading-icon"><ArchiveOutlined /></span>
          <div><div className="files-closed-crumb">eFile <span>/</span> <strong>Closed</strong> <span className="files-closed-dots">•••</span></div>
            <h1>Closed Files</h1></div>
        </div>
        <div className="files-closed-heading-actions">
          <TextField size="small" className="files-closed-search" placeholder="Search by Subject or File No." value={search} onChange={e => setSearch(e.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>, endAdornment: search ? <InputAdornment position="end"><IconButton size="small" aria-label="Clear search" onClick={() => setSearch("")}><CloseRounded fontSize="small" /></IconButton></InputAdornment> : undefined } }} />
          <Tooltip title="Advanced filters"><IconButton className={`files-closed-tool ${hasFilters ? "active" : ""}`} aria-label="Filter closed files" onClick={() => setFilterOpen(true)}><FilterAltOutlined /></IconButton></Tooltip>

          <Tooltip title="Refresh"><IconButton className="files-closed-tool" aria-label="Refresh closed files" onClick={reload}><RefreshRounded /></IconButton></Tooltip>
        </div>
      </header>
      {hasFilters && <div className="files-closed-active-filter"><FilterAltOutlined fontSize="small" /> Filters active <button type="button" onClick={() => { setFilters(EMPTY_FILTERS); setSelectedIds([]); }}>Clear filters</button></div>}
      <div className="files-closed-record-toolbar">
        <div className="files-closed-record-count">
          <span>{visible.length} record(s) found</span>
          {selectedIds.length > 0 && <Chip className="files-closed-selected-badge" size="small" variant="outlined" color="primary" label={`${selectedIds.length} selected`} />}
        </div>
        <div className="files-closed-view-toggle" role="group" aria-label="View mode">
          <Tooltip title="Table view"><IconButton size="small" color={!gridView ? "primary" : "default"} onClick={() => setGridView(false)} aria-label="Table view"><ListAltRounded /></IconButton></Tooltip>
          <Tooltip title="Grid view"><IconButton size="small" color={gridView ? "primary" : "default"} onClick={() => setGridView(true)} aria-label="Grid view"><GridViewRounded /></IconButton></Tooltip>
        </div>
      </div>
      {!gridView ? <DataTableController className="files-closed-table" rows={visible} columns={columns} getRowId={row => row.file.documentId} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={setSelectedIds} enableSearch={false} initialPageSize={20} pageSizeOptions={[10, 20, 50]} emptyMessage={allClosed.length ? "No closed files match your search or filters." : "No closed files yet. Close a file from Created Files to see it here."} />
        : <div className="files-closed-grid-view">{visible.length ? visible.map(row => <article key={row.file.documentId} className={`files-closed-card ${selectedIds.includes(row.file.id) ? "selected" : ""}`}>
          <div className="files-closed-card-top"><span className={`files-closed-type ${row.file.fileType === "data-form" ? "data" : "ordinary"}`}>{row.file.fileType === "data-form" ? "D" : "O"}</span><Chip label="Closed" size="small" color="success" variant="outlined" /><Button size="small" variant={selectedIds.includes(row.file.id) ? "contained" : "outlined"} onClick={() => toggleSelected(row.file.id)}>{selectedIds.includes(row.file.id) ? "Selected" : "Select"}</Button></div>
          <button type="button" className="files-closed-link" onClick={() => openFile(row.file)}>{row.file.documentId}</button><h3>{row.file.subject || row.file.subCategory || "—"}</h3>
          <dl><div><dt>Comp. No.</dt><dd>{row.file.computerNumber ?? "—"}</dd></div><div><dt>Priority</dt><dd>{row.sent?.priority || "—"}</dd></div><div><dt>Sent On</dt><dd>{dateLabel(row.sent?.date)}</dd></div><div><dt>Due On</dt><dd>{dateLabel(row.sent?.dueDate)}</dd></div><div><dt>Closed On</dt><dd>{dateLabel(row.closed?.date)}</dd></div><div><dt>Remarks</dt><dd>{row.closed?.remarks || "—"}</dd></div></dl>
          <div className="files-closed-card-footer"><Button size="small" startIcon={<VisibilityOutlined />} onClick={() => openFile(row.file)}>Open File</Button></div>
        </article>) : <div className="files-closed-grid-empty">No closed files match your search or filters.</div>}</div>}
    </section>
    <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "files-closed-dialog" } }}>
      <DialogTitle><FilterAltOutlined fontSize="small" /> Filter Closed Files <IconButton aria-label="Close filters" onClick={() => setFilterOpen(false)}><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><FormController key={`closed-filters-${filterOpen}-${JSON.stringify(filters)}`} fields={filterFields} initialValues={{ ...filters }} submitLabel="Apply Filters" resetLabel="Clear" onReset={() => setFilters(EMPTY_FILTERS)} onSubmit={values => {
        setFilters({ fileType: String(values.fileType ?? ""), priority: String(values.priority ?? ""), closedFrom: String(values.closedFrom ?? ""), closedTo: String(values.closedTo ?? "") });
        setSelectedIds([]);
        setFilterOpen(false);
      }} /></DialogContent>
    </Dialog>
  </main>;
}
