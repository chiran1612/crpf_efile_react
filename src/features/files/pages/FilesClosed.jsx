import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { useNavigate } from "react-router-dom";
import { Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import { ArchiveOutlined, CloseRounded, FilterAltOutlined, GridViewRounded, ListAltRounded, RefreshRounded, SearchRounded, VisibilityOutlined } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { formatDate, dayKey } from "../../../utils/dateUtils";
import useFilesClosed from "../hooks/useFilesClosed";
import "./css/FilesClosed.css";
const PRIORITIES = ["Immediate", "Most Immediate", "Out Today"];

const getFileType = (type) => {
  if (type === "D") return "data-form";
  if (type === "E") return "ordinary";
  return "unknown";
};
export default function FilesClosed() {
  const { t } = useAppTranslation();
  const navigate = useNavigate();

  const [filterOpen, setFilterOpen] = useState(false);
  const [gridView, setGridView] = useState(false);

  const {
    files,
    loading,
    reload,
    allClosed,
    visible,
    search,
    setSearch,
    filters,
    setFilters,
    clearFilters,
    selectedIds,
    setSelectedIds,
    hasFilters,
  } = useFilesClosed();
  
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
    { id: "sentOn", header: "Sent On", render: row => formatDate(row.sent?.date ?? (row.file.origin === "inbox" ? row.file.createdAt : undefined)), sortValue: row => row.sent?.date ?? (row.file.origin === "inbox" ? row.file.createdAt : "") },
    { id: "readOn", header: "Read On", render: row => formatDate(row.file.readOn ?? undefined), sortValue: row => row.file.readOn || "" },
    { id: "dueOn", header: "Due On", render: row => formatDate(row.sent?.dueDate ?? row.file.dueOn ?? undefined), sortValue: row => row.sent?.dueDate ?? row.file.dueOn ?? "" },
    { id: "remarks", header: "Remarks", render: row => <span className="files-closed-remarks" title={row.closed?.remarks || ""}>{row.closed?.remarks || "—"}</span>, sortValue: row => row.closed?.remarks ?? "" },
    { id: "view", header: "", width: 48, render: row => <Tooltip title={t("ui.open_file_view")}><IconButton size="small" color="primary" aria-label={`Open ${row.file.documentId}`} onClick={() => openFile(row.file)}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip> }
  ];
  const filterFields = [
    { name: "fileType", label: "File Type", type: "select", options: [{ value: "", label: "All file types" }, { value: "ordinary", label: "Ordinary File" }, { value: "data-form", label: "Data Form File" }] },
    { name: "priority", label: "Priority", type: "select", options: [{ value: "", label: "All priorities" }, ...PRIORITIES.map(value => ({ value, label: value }))] },
    { name: "closedFrom", label: "Closed From", type: "date" },
    { name: "closedTo", label: "Closed To", type: "date", validate: (value, values) => values.closedFrom && value && String(value) < String(values.closedFrom) ? ERRORS.COMMON.END_NOT_BEFORE_START : undefined }
  ];
  const toggleSelected = (id) => setSelectedIds(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  return <main className="files-closed-page" data-page="files-closed">
    <section className="files-closed-workspace">
      <header className="files-closed-heading">
        <div className="files-closed-heading-left">
          <span className="files-closed-heading-icon"><ArchiveOutlined /></span>
          <div><div className="files-closed-crumb">{t("efile.breadcrumb.efile")} <span>/</span> <strong>{t("closed")}</strong> <span className="files-closed-dots">•••</span></div>
            <h1>{t("ui.closed_files")}</h1></div>
        </div>
        <div className="files-closed-heading-actions">
          <TextField size="small" className="files-closed-search" placeholder={t("ui.search_by_subject_or_file_no")} value={search} onChange={e => setSearch(e.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>, endAdornment: search ? <InputAdornment position="end"><IconButton size="small" aria-label={t("ui.clear_search")} onClick={() => setSearch("")}><CloseRounded fontSize="small" /></IconButton></InputAdornment> : undefined } }} />
          <Tooltip title={t("ui.advanced_filters")}><IconButton className={`files-closed-tool ${hasFilters ? "active" : ""}`} aria-label={t("ui.filter_closed_files")} onClick={() => setFilterOpen(true)}><FilterAltOutlined /></IconButton></Tooltip>

          <Tooltip title={t("ui.refresh")}><IconButton className="files-closed-tool" aria-label={t("ui.refresh_closed_files")} onClick={reload}><RefreshRounded /></IconButton></Tooltip>
        </div>
      </header>
      {hasFilters && (<div className="files-closed-active-filter"><FilterAltOutlined fontSize="small" /> {t("ui.filters_active")} <button type="button" onClick={clearFilters}> {t("ui.clear_filters")}</button></div>)}
      <div className="files-closed-record-toolbar">
        <div className="files-closed-record-count">
          <span>{visible.length} record(s) found</span>
          {selectedIds.length > 0 && <Chip className="files-closed-selected-badge" size="small" variant="outlined" color="primary" label={`${selectedIds.length} selected`} />}
        </div>
        <div className="files-closed-view-toggle" role="group" aria-label={t("ui.view_mode")}>
          <Tooltip title={t("ui.table_view")}><IconButton size="small" color={!gridView ? "primary" : "default"} onClick={() => setGridView(false)} aria-label={t("ui.table_view")}><ListAltRounded /></IconButton></Tooltip>
          <Tooltip title={t("ui.grid_view")}><IconButton size="small" color={gridView ? "primary" : "default"} onClick={() => setGridView(true)} aria-label={t("ui.grid_view")}><GridViewRounded /></IconButton></Tooltip>
        </div>
      </div>
      {!gridView ? <DataTableController className="files-closed-table" rows={visible} columns={columns} getRowId={row => row.file.documentId} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={setSelectedIds} enableSearch={false} initialPageSize={20} pageSizeOptions={[10, 20, 50]} emptyMessage={allClosed.length ? HINTS.FILE.CLOSED_EMPTY_FILTERED : HINTS.FILE.CLOSED_EMPTY} />
        : <div className="files-closed-grid-view">{visible.length ? visible.map(row => <article key={row.file.documentId} className={`files-closed-card ${selectedIds.includes(row.file.id) ? "selected" : ""}`}>
          <div className="files-closed-card-top"><span className={`files-closed-type ${row.file.fileType === "data-form" ? "data" : "ordinary"}`}>{row.file.fileType === "data-form" ? "D" : "O"}</span><Chip label={t("closed")} size="small" color="success" variant="outlined" /><Button size="small" variant={selectedIds.includes(row.file.id) ? "contained" : "outlined"} onClick={() => toggleSelected(row.file.id)}>{selectedIds.includes(row.file.id) ? "Selected" : "Select"}</Button></div>
          <button type="button" className="files-closed-link" onClick={() => openFile(row.file)}>{row.file.documentId}</button><h3>{row.file.subject || row.file.subCategory || "—"}</h3>
          <dl><div><dt>{t("efile.table.compno")}</dt><dd>{row.file.computerNumber ?? "—"}</dd></div><div><dt>{t("efile.table.priority")}</dt><dd>{row.sent?.priority || "—"}</dd></div><div><dt>{t("efile.table.senton")}</dt><dd>{formatDate(row.sent?.date)}</dd></div><div><dt>{t("efile.table.dueon")}</dt><dd>{formatDate(row.sent?.dueDate)}</dd></div><div><dt>{t("ui.closed_on")}</dt><dd>{formatDate(row.closed?.date)}</dd></div><div><dt>{t("ui.remarks")}</dt><dd>{row.closed?.remarks || "—"}</dd></div></dl>
          <div className="files-closed-card-footer"><Button size="small" startIcon={<VisibilityOutlined />} onClick={() => openFile(row.file)}>{t("ui.open_file")}</Button></div>
        </article>) : <div className="files-closed-grid-empty">{t("ui.no_closed_files_match_your_search_or_filters")}</div>}</div>}
    </section>
    <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "files-closed-dialog" } }}>
      <DialogTitle><FilterAltOutlined fontSize="small" /> {t("ui.filter_closed_files_2")} <IconButton aria-label={t("ui.close_filters")} onClick={() => setFilterOpen(false)}><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><FormController key={`closed-filters-${filterOpen}-${JSON.stringify(filters)}`} fields={filterFields} initialValues={{ ...filters }} submitLabel="Apply Filters" resetLabel="Clear" onReset={clearFilters} onSubmit={values => {
        setFilters({ fileType: String(values.fileType ?? ""), priority: String(values.priority ?? ""), closedFrom: String(values.closedFrom ?? ""), closedTo: String(values.closedTo ?? "") });
        setSelectedIds([]);
        setFilterOpen(false);
      }} /></DialogContent>
    </Dialog>
  </main>;
}
