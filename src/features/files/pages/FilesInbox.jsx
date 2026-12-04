import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useNavigate } from "react-router-dom";
import { HINTS } from "../../../constants/messages";
import useFilesInbox from "../hooks/useFilesInbox";
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, IconButton, InputAdornment, MenuItem, Select, Snackbar, TextField, Tooltip } from "@mui/material";
import { AccessTimeOutlined, ArrowBackIosNewRounded, ArrowForwardIosRounded, CloseRounded, DescriptionOutlined, FolderOpenOutlined, GridViewRounded, InboxOutlined, ListRounded, MarkEmailReadOutlined, ReceiptLongOutlined, RefreshRounded, SearchRounded, SendOutlined, SortRounded, TuneRounded, VisibilityOutlined } from "@mui/icons-material";
import "./css/FilesInbox.css";
import AttachReceiptsModal from "../components/AttachReceiptsModal";
import { formatDate } from "../../../utils/dateUtils"
import CloseFileDialog from "../components/CloseFileDialog";

function statusClass(value) {
    return String(value || "Unread")
        .toLowerCase()
        .replace(/\s+/g, "-");
}


export default function FilesInbox() {
  const { t } = useAppTranslation();
  const navigate = useNavigate();

    const {
        files,
        loading,
        apiError,

        stats,
        filtered,
        pages,
        currentPage,
        visible,

        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        showFilters,
        setShowFilters,

        view,
        setView,
        sortKey,
        sortDirection,
        changeSort,

        selectedIds,
        setSelectedIds,
        selected,
        allSelected,
        someSelected,
        toggle,
        togglePage,

        page,
        setPage,
        pageSize,
        setPageSize,

        sendPromptOpen,
        setSendPromptOpen,
        receiptOpen,
        setReceiptOpen,
        action,
        setAction,

        recipient,
        setRecipient,
        remarks,
        setRemarks,

        closeSubmitting,
        closeError,
        setCloseError,

        notice,
        setNotice,

        openDetails,
        openAction,
        continueToSend,
        confirmAction,
        reset

    } = useFilesInbox();

    const sortHeader = (label, key) => (
        <button
            type="button"
            className={`files-inbox-sort ${sortKey === key ? "is-active" : ""}`}
            onClick={() => changeSort(key)}
            aria-label={`Sort by ${label}`}
        >
            {label}
            <SortRounded fontSize="inherit" />
        </button>
    );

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
      <div className="files-inbox-heading-left"><div className="files-inbox-heading-icon"><InboxOutlined /></div><div><div className="files-inbox-breadcrumb">{t("efile.breadcrumb.efile")} <span>/</span> {t("ui.files")} <span>/</span> {t("inbox")}</div><h1>{t("ui.files_inbox")}</h1><p>{t("ui.review_track_and_manage_files_received_at_your_d")}</p></div></div>
      <div className="files-inbox-heading-actions"><Tooltip title={t("ui.reset_search_and_filters")}><IconButton className="files-inbox-icon-button" onClick={reset} aria-label={t("ui.reset_filters")}><RefreshRounded /></IconButton></Tooltip><span className="files-inbox-live-label"><span className="files-inbox-live-dot" /> {t("ui.live_data")}</span></div>
    </header>
    <div className="files-inbox-stats">
      {([{ label: "Total Files", value: stats.total, sub: HINTS.RECEIPT.INBOX_CARD_TOTAL, icon: <FolderOpenOutlined />, kind: "total" },
      { label: "Unread Files", value: stats.unread, sub: HINTS.RECEIPT.INBOX_CARD_UNREAD, icon: <InboxOutlined />, kind: "unread" },
      { label: "Read Files", value: stats.read, sub: HINTS.RECEIPT.INBOX_CARD_READ, icon: <MarkEmailReadOutlined />, kind: "read" },
      { label: "Needs Attention", value: stats.attention, sub: HINTS.FILE.INBOX_CARD_ATTENTION, icon: <AccessTimeOutlined />, kind: "attention" }]).map(s => <div className="files-inbox-stat-card" key={s.kind}><div className={`files-inbox-stat-icon ${s.kind}`}>{s.icon}</div><div><span>{s.label}</span><strong>{s.value}</strong><small>{s.sub}</small></div></div>)}
    </div>
    <section className="files-inbox-panel">
      <div className="files-inbox-toolbar"><div className="files-inbox-toolbar-title"><div className="files-inbox-toolbar-icon"><DescriptionOutlined /></div><div><h2>{t("ui.received_files")}</h2><p>{filtered.length} record(s) found</p></div></div>
        <div className="files-inbox-toolbar-controls">
          <TextField size="small" className="files-inbox-search" placeholder={t("ui.search_file_no_subject_sender")} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> }, htmlInput: { "aria-label": "Search files" } }} />
          <Tooltip title={t("ui.filters")}><IconButton className={`files-inbox-icon-button ${showFilters ? "is-active" : ""}`} onClick={() => setShowFilters(x => !x)} aria-label={t("ui.toggle_filters")}><TuneRounded /></IconButton></Tooltip>
          <div className="files-inbox-view-switch" role="group" aria-label={t("ui.display_mode")}><Tooltip title={t("ui.list_view")}><IconButton className={view === "list" ? "is-active" : ""} onClick={() => setView("list")} aria-label={t("ui.list_view")} aria-pressed={view === "list"}><ListRounded /></IconButton></Tooltip><Tooltip title={t("ui.grid_view")}><IconButton className={view === "grid" ? "is-active" : ""} onClick={() => setView("grid")} aria-label={t("ui.grid_view")} aria-pressed={view === "grid"}><GridViewRounded /></IconButton></Tooltip></div>
          {/* The picker needs one file. Check the row count before reading the encrypted ID from selected[0]. */}
          <Button className="files-inbox-action receipt" size="small" variant="outlined" startIcon={<ReceiptLongOutlined />} disabled={selected.length !== 1 || !selected[0].encryptedDocumentId} onClick={() => openAction("receipt")}>{t("receipt.toolbar.putinreceipt")}</Button>
          <Button className="files-inbox-action send" size="small" variant="contained" startIcon={<SendOutlined />} disabled={!selected.length} onClick={() => openAction("send")}>{t("ui.send")}</Button>
          <Button className="files-inbox-action close" size="small" variant="outlined" color="error" startIcon={<CloseRounded />} disabled={!selected.length} onClick={() => openAction("close")}>{t("ui.close")}</Button>
        </div>
      </div>
      {showFilters && <div className="files-inbox-filters"><label htmlFor="files-inbox-status-filter">{t("ui.file_status")}</label><FormControl size="small"><Select id="files-inbox-status-filter" value={statusFilter} onChange={e => { setStatusFilter(String(e.target.value)); setPage(1); }}>{["All", "Unread", "Read", "Due Soon", "Overdue"].map(x => <MenuItem key={x} value={x}>{x === "All" ? "All Statuses" : x}</MenuItem>)}</Select></FormControl><Button size="small" onClick={reset}>{t("ui.clear_filters")}</Button></div>}
      {!!selected.length && <div className="files-inbox-selection-bar"><strong>{selected.length}</strong> file(s) selected <button type="button" onClick={() => setSelectedIds([])}>{t("ui.clear_selection")}</button></div>}
      {view === "list" ? <div className="files-inbox-table-scroll"><table className="files-inbox-table"><thead><tr><th className="files-inbox-check-cell"></th><th>{t("ui.type")}</th><th>{sortHeader("Comp. No.", "computerNumber")}</th><th>{sortHeader("File No.", "fileNo")}</th><th>{sortHeader("Subject", "subject")}</th><th>{sortHeader("Sent By", "sentBy")}</th><th>{sortHeader("Sent On", "sentOn")}</th><th>{sortHeader("Read On", "readOn")}</th><th>{sortHeader("Due On", "dueOn")}</th><th>{t("ui.remarks")}</th><th>{t("ui.status")}</th><th>{t("efile.table.actions")}</th></tr></thead><tbody>{visible.map(f => <tr key={f.id} className={`${selectedIds.includes(f.id) ? "is-selected" : ""} ${f.status === "Unread" ? "is-unread" : ""}`}><td className="files-inbox-check-cell"><Checkbox size="small" checked={selectedIds.includes(f.id)} onChange={() => toggle(f.id)} slotProps={{ input: { "aria-label": `Select file ${f.fileNo}` } }} /></td><td><span className="files-inbox-file-type">D</span></td><td className="files-inbox-comp-no">{f.computerNumber}</td><td><button type="button" className="files-inbox-file-link" onClick={() => openDetails(f)}>{f.fileNo}</button></td><td><div className="files-inbox-subject">{f.subject}{f.priority === "High" && <span className="files-inbox-priority">{t("efile.table.priority")}</span>}</div></td><td>{f.sentBy}</td><td>{formatDate(f.sentOn)}</td><td>{formatDate(f.readOn)}</td><td>{formatDate(f.dueOn)}</td><td className="files-inbox-remarks">{f.remarks}</td><td>{fileBadge(f)}</td><td><Tooltip title={t("ui.view_file")}><IconButton size="small" onClick={() => openDetails(f)} aria-label={`View ${f.fileNo}`}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip></td></tr>)}</tbody></table>{!visible.length && <div className="files-inbox-empty"><InboxOutlined /><h3>{t("ui.no_files_found")}</h3><p>{t("ui.try_a_different_search_or_filter")}</p><Button onClick={reset}>{t("ui.reset_filters")}</Button></div>}</div> :
        <div className="files-inbox-grid-area"><div className="files-inbox-grid-top"><Checkbox size="small" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={togglePage} slotProps={{ input: { "aria-label": "Select visible files" } }} /><span>{t("ui.select_all_files_on_this_page")}</span><span>{visible.length} displayed</span></div><div className="files-inbox-grid">{visible.map(f => <article key={f.id} className={`files-inbox-grid-card ${selectedIds.includes(f.id) ? "is-selected" : ""}`}><div className="files-inbox-grid-card-top"><span className="files-inbox-file-type">D</span>{fileBadge(f)}<Checkbox size="small" checked={selectedIds.includes(f.id)} onChange={() => toggle(f.id)} slotProps={{ input: { "aria-label": `Select file ${f.fileNo}` } }} /></div><button type="button" className="files-inbox-grid-file-no" onClick={() => openDetails(f)}>{f.fileNo}</button><h3>{f.subject}</h3>{f.priority === "High" && <span className="files-inbox-priority">{t("efile.table.priority")}</span>}<dl><div><dt>{t("efile.table.compno")}</dt><dd>{f.computerNumber}</dd></div><div><dt>{t("efile.table.sentby")}</dt><dd>{f.sentBy}</dd></div><div><dt>{t("efile.table.senton")}</dt><dd>{formatDate(f.sentOn)}</dd></div><div><dt>{t("efile.table.dueon")}</dt><dd>{formatDate(f.dueOn)}</dd></div></dl><div className="files-inbox-grid-card-bottom"><span>{f.remarks}</span><Button size="small" startIcon={<VisibilityOutlined />} onClick={() => openDetails(f)}>{t("ui.view")}</Button></div></article>)}</div>{!visible.length && <div className="files-inbox-empty"><InboxOutlined /><h3>{t("ui.no_files_found")}</h3><Button onClick={reset}>{t("ui.reset_filters")}</Button></div>}</div>}
      <footer className="files-inbox-footer"><div className="files-inbox-footer-summary">{t("ui.showing")} <strong>{filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)}</strong> {t("ui.of")} <strong>{filtered.length}</strong> {t("ui.entries")}</div><div className="files-inbox-pagination"><span>{t("ui.rows_per_page")}</span><Select size="small" value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>{[10, 20, 50].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}</Select><strong className="files-inbox-page-counter">Page {currentPage} of {pages}</strong><IconButton size="small" disabled={currentPage <= 1} onClick={() => setPage(x => x - 1)} aria-label={t("ui.previous_page")}><ArrowBackIosNewRounded fontSize="small" /></IconButton><IconButton size="small" disabled={currentPage >= pages} onClick={() => setPage(x => x + 1)} aria-label={t("ui.next_page")}><ArrowForwardIosRounded fontSize="small" /></IconButton></div></footer>
    </section>
    <Dialog open={sendPromptOpen} onClose={() => setSendPromptOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { className: "files-inbox-action-dialog" } }}>
      <DialogTitle>Send Selected File{selected.length === 1 ? "" : "s"}</DialogTitle>
      <DialogContent>
        <p className="files-inbox-dialog-description">{t("ui.do_you_want_to_send_the_file_with_note")}</p>
        <p className="files-inbox-dialog-description">{selected.length} file(s): {selected.map(file => file.fileNo).join(", ")}</p>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1, flexWrap: "wrap" }}>
        <Button onClick={() => setSendPromptOpen(false)}>{t("efile.btn.cancel")}</Button>
        <Button variant="outlined" onClick={() => continueToSend(false)}>{t("ui.without_note")}</Button>
        <Button variant="contained" color="success" onClick={() => continueToSend(true)}>{t("ui.with_note")}</Button>
      </DialogActions>
    </Dialog>
    
{action === "close" ? (
    <CloseFileDialog
        open={true}
        selectedFiles={selected}
        onClose={() => {
            setAction(null);
            setCloseError("");
        }}
        onConfirm={confirmAction}
        isSubmitting={closeSubmitting}
        errorMessage={closeError}
    />
) : (
    <Dialog
        open={!!action}
        onClose={() => setAction(null)}
        fullWidth
        maxWidth="sm"
        slotProps={{
            paper: {
                className: "files-inbox-action-dialog"
            }
        }}
    >
        <DialogTitle>
            {action === "receipt" ? "Put in Receipt" : "Send Files"}
        </DialogTitle>

        <DialogContent>
            <p className="files-inbox-dialog-description">
                {selected.length} selected file(s):{" "}
                {selected.map(f => f.fileNo).join(", ")}
            </p>

            <TextField
                fullWidth
                required
                size="small"
                margin="normal"
                label={
                    action === "receipt"
                        ? "Receipt number / reference"
                        : "Recipient / section"
                }
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
            />

            <TextField
                fullWidth
                multiline
                minRows={3}
                size="small"
                margin="normal"
                label={t("ui.remarks_optional")}
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
            />
        </DialogContent>

        <DialogActions>
            <Button onClick={() => setAction(null)}>
                {t("efile.btn.cancel")}
            </Button>

            <Button
                variant="contained"
                onClick={confirmAction}
            >
                {action === "receipt" ? "Put in Receipt" : "Send"}
            </Button>
        </DialogActions>
    </Dialog>
)}

    {/* Pass the selected row to the shared dialog. It reads the encrypted ID for requests and the file number for display. */}
    <AttachReceiptsModal open={receiptOpen && selected.length === 1} targetFile={selected.length === 1 ? selected[0] : null} onClose={() => setReceiptOpen(false)} onAttached={(count, file) => {
      // Clear the list selection after the attachment succeeds.
      setSelectedIds([]);
      // Open the file that received the receipts and show the success notice.
      navigate(`/files/view/${encodeURIComponent(file.encryptedDocumentId)}`, {
        state: { notice: HINTS.FILE_VIEW.ATTACHMENTS_LINKED_SUCCESS(count) },
      });
    }} />
    <Snackbar open={!!notice} autoHideDuration={4000} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert variant="filled" severity={notice?.severity ?? "info"} onClose={() => setNotice(null)}>{notice?.message}</Alert></Snackbar>
  </div>;
}
