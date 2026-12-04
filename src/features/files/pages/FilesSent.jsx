import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useNavigate } from "react-router-dom";
import { ERRORS, HINTS } from "../../../constants/messages";
import {Alert, Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, InputAdornment, Snackbar, TextField, Tooltip,} from "@mui/material";
import { CloseRounded, FilterAltOutlined, GridViewRounded, ListAltRounded, RefreshRounded, SearchRounded, SendRounded, UndoRounded, VisibilityOutlined,} from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { formatDate ,dayKey} from "../../../utils/dateUtils";
import useFilesSent, { ACTIONS, PRIORITIES, EMPTY_FILTERS } from "../Hooks/useFilesSent";
import { usePullBack } from "../../advance-search/hooks/useAdvanceSearch";
import { eligibleForPullback } from "../services/fileSentService";
import "./css/FilesSent.css";


const OLD_MOVEMENT_MESSAGE = ERRORS.FILE.OLD_MOVEMENT_PULLBACK;

/** One calendar month, with end-of-month clamping (Jan 31 -> Feb 28/29). */
function oneMonthAfter(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const lastDay = new Date(year, month + 2, 0).getDate();
  return new Date(year, month + 1, Math.min(date.getDate(), lastDay), date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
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
  const { t } = useAppTranslation();
  const navigate = useNavigate();

  const {
    loading,
    allSent,
    visible,
    selected,
    selectedIds,
    setSelectedIds,
    search,
    setSearch,
    filters,
    setFilters,
    clearFilters,
    hasFilters,
    filterOpen,
    setFilterOpen,
    gridView,
    setGridView,
    pullbackOpen,
    setPullbackOpen,
    notice,
    setNotice,
    reload,
    openPullback,
    submitPullback,
    notify,
  } = useFilesSent();
  const {
  isValidating,
  isPulling,
  handlePullBack,
} = usePullBack({
  selected,
  showAlert: (message, severity = "warning") => {
    setNotice({ message, severity });
  },
   setPullbackOpen,
});
  const openFile = (file) =>
    navigate(`/files/view/${encodeURIComponent(file.id)}`);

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
    { id: "view", header: "", width: 48, render: row => <Tooltip title={t("ui.open_file_view")}><IconButton size="small" color="primary" onClick={() => openFile(row.file)} aria-label={`Open ${row.file.fileNo}`}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip> }
  ];
  const filterFields = [
    { name: "action", label: "Diary Action", type: "select", options: [{ value: "", label: "All actions" }, ...ACTIONS.map(value => ({ value, label: value }))] },
    { name: "priority", label: "Priority", type: "select", options: [{ value: "", label: "All priorities" }, ...PRIORITIES.map(value => ({ value, label: value }))] },
    { name: "dateFrom", label: "Sent From", type: "date" },
    { name: "dateTo", label: "Sent To", type: "date", validate: (value, values) => values.dateFrom && value && String(value) < String(values.dateFrom) ? ERRORS.COMMON.END_NOT_BEFORE_START : undefined }
  ];
  //console.log("submitPullback in FilesSent:", typeof submitPullback);
  return <main className="files-sent-page" data-page="files-sent">
    <section className="files-sent-workspace">
      <header className="files-sent-heading">
        <div className="files-sent-heading-left"><span className="files-sent-heading-icon"><SendRounded /></span><div><div className="files-sent-crumb">{t("efile.breadcrumb.efile")} <span>/</span> <strong>{t("sent")}</strong> <span className="files-sent-dots">•••</span></div><h1>{t("sent")}</h1></div></div>
        <div className="files-sent-heading-actions">
          <TextField size="small" className="files-sent-search" placeholder={t("ui.search_by_subject_or_file_no")} value={search} onChange={event => setSearch(event.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>, endAdornment: search ? <InputAdornment position="end"><IconButton size="small" onClick={() => setSearch("")} aria-label={t("ui.clear_search")}><CloseRounded fontSize="small" /></IconButton></InputAdornment> : undefined } }} />
          <Tooltip title={t("ui.advanced_filters")}><IconButton className={`files-sent-tool ${hasFilters ? "active" : ""}`} onClick={() => setFilterOpen(true)} aria-label={t("ui.filter_sent_files")}><FilterAltOutlined /></IconButton></Tooltip>

          <Tooltip title={t("ui.refresh")}><IconButton className="files-sent-tool" onClick={reload} aria-label={t("ui.refresh_sent_files")}><RefreshRounded /></IconButton></Tooltip>
          <span className="files-sent-toolbar-separator" />
          {/* <Button className="files-sent-pullback" variant="contained" startIcon={<UndoRounded />} onClick={openPullback} disabled={!selected.length}>Pull Back</Button> */}
          <Button className="files-sent-pullback" variant="contained" startIcon={<UndoRounded />}  onClick={handlePullBack} disabled={!selected.length || isValidating || isPulling}  >
             {t("ui.pull_back")}
              </Button>
        </div>
      </header>
      {hasFilters && <div className="files-sent-active-filter"><FilterAltOutlined fontSize="small" /> {t("ui.advanced_filters_active")} <button type="button" onClick={() => { setFilters(EMPTY_FILTERS); setSelectedIds([]); }}>{t("ui.clear_filters")}</button></div>}
      <div className="files-sent-record-toolbar">
        <div className="files-sent-record-count">
          <span>{visible.length} record(s) found</span>
          {selected.length > 0 && <Chip className="files-sent-selected-badge" size="small" variant="outlined" color="primary" label={`${selected.length} selected`} />}
        </div>
        <div className="files-sent-view-toggle" role="group" aria-label={t("ui.view_mode")}>
          <Tooltip title={t("ui.table_view")}><IconButton size="small" color={!gridView ? "primary" : "default"} onClick={() => setGridView(false)} aria-label={t("ui.table_view")}><ListAltRounded /></IconButton></Tooltip>
          <Tooltip title={t("ui.grid_view")}><IconButton size="small" color={gridView ? "primary" : "default"} onClick={() => setGridView(true)} aria-label={t("ui.grid_view")}><GridViewRounded /></IconButton></Tooltip>
        </div>
      </div>
      {!gridView ? <DataTableController className="files-sent-table" rows={visible} columns={columns} getRowId={row => row.file.id} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={setSelectedIds} enableSearch={false} initialPageSize={20} pageSizeOptions={[10, 20, 50]} emptyMessage={allSent.length ? HINTS.FILE.SENT_EMPTY_FILTERED : HINTS.FILE.SENT_EMPTY} /> : <div className="files-sent-grid-view">
        {visible.length ? visible.map(row => <article key={row.file.id} className={`files-sent-card ${selectedIds.includes(row.file.id) ? "selected" : ""}`}>
          <div className="files-sent-card-top"><span className={`files-sent-type ${row.file.fileType === "data-form" ? "data" : "ordinary"}`}>{row.file.fileType === "data-form" ? "D" : "O"}</span><Chip size="small" color="info" variant="outlined" label={t("sent")} /><Button size="small" variant={selectedIds.includes(row.file.id) ? "contained" : "outlined"} onClick={() => setSelectedIds(current => current.includes(row.file.id) ? current.filter(id => id !== row.file.id) : [...current, row.file.id])}>{selectedIds.includes(row.file.id) ? "Selected" : "Select"}</Button></div>
          <button type="button" className="files-sent-link" onClick={() => openFile(row.file)}>{row.file.fileNo}</button><h3>{row.file.subject || row.file.subCategory || "—"}</h3>
          <dl><div><dt>{t("efile.table.compno")}</dt><dd>{row.file.compNo ?? "—"}</dd></div><div><dt>{t("efile.table.sentto")}</dt><dd>{row.movement?.recipient || "—"}</dd></div><div><dt>{t("efile.table.senton")}</dt><dd>{formatDate(row.movement?.date)}</dd></div><div><dt>{t("efile.table.dueon")}</dt><dd>{formatDate(row.movement?.dueDate)}</dd></div><div><dt>{t("efile.table.action")}</dt><dd>{row.movement?.diaryAction || "—"}</dd></div></dl>
          <div className="files-sent-card-footer"><Button size="small" onClick={() => openFile(row.file)} startIcon={<VisibilityOutlined />}>{t("ui.open_file")}</Button>{eligibleForPullback(row.movement) ? <Chip size="small" color="success" variant="outlined" label={t("ui.pull_back_eligible")} /> : <Chip size="small" color="default" variant="outlined" label={t("ui.pull_back_unavailable")} />}</div>
        </article>) : <div className="files-sent-grid-empty">{t("ui.no_sent_files_match_your_search_or_filters")}</div>}
      </div>}
    </section>
    <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "files-sent-dialog" } }}>
      <DialogTitle><FilterAltOutlined fontSize="small" /> {t("ui.filter_sent_files_2")} <IconButton onClick={() => setFilterOpen(false)} aria-label={t("ui.close_filter")}><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><FormController key={`sent-filter-${filterOpen}-${JSON.stringify(filters)}`} fields={filterFields} initialValues={{ ...filters }} submitLabel="Apply Filters" resetLabel="Clear" onReset={() => setFilters(EMPTY_FILTERS)} onSubmit={values => { setFilters({ action: String(values.action ?? ""), priority: String(values.priority ?? ""), dateFrom: String(values.dateFrom ?? ""), dateTo: String(values.dateTo ?? "") }); setSelectedIds([]); setFilterOpen(false); }} /></DialogContent>
    </Dialog>
    <Dialog open={pullbackOpen} onClose={() => setPullbackOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { className: "files-sent-dialog files-sent-pullback-dialog" } }}>
      <DialogTitle><UndoRounded fontSize="small" /> {t("ui.pull_back_file")} <IconButton onClick={() => setPullbackOpen(false)} aria-label={t("ui.close_pullback")}><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><p className="files-sent-dialog-description">{HINTS.FILE.PULLBACK_DESCRIPTION(selected.length)}</p>
        <FormController key={`pullback-${selected.map(row => row.file.id).join("-")}`} fields={[{ name: "remarks", label: "Remarks", type: "textarea", minRows: 3, placeholder: "Enter remarks" }]} initialValues={{ remarks: "" }} resetLabel="Cancel / Clear" submitLabel="Pull Back" onSubmit={(values) => {
  //console.log("POPUP VALUES:", values);
  //console.log("CALLBACK FUNCTION:", submitPullback.toString());

  return submitPullback(values);
}} />
      </DialogContent>
    </Dialog>
    <Snackbar open={!!notice} autoHideDuration={4500} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert variant="filled" severity={notice?.severity || "warning"} onClose={() => setNotice(null)}>{notice?.message}</Alert></Snackbar>
  </main>;
}
