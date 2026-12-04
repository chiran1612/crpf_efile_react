import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, InputAdornment, Snackbar, TextField, Tooltip } from "@mui/material";
import { CloseRounded, FilterAltOutlined, FolderOpenOutlined, ReceiptLongOutlined, RefreshRounded, SearchRounded, SendOutlined, VisibilityOutlined } from "@mui/icons-material";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import "./css/FilesCreated.css";
import AttachReceiptsModal from "../components/AttachReceiptsModal";
import useFilesCreated from "../hooks/useFilesCreated";
import { formatDate, dayKey } from "../../../utils/dateUtils";
import CloseFileDialog from "../components/CloseFileDialog";
import { closeSelectedFiles } from "../services/fileWorkflowService";


export default function FilesCreated() {
  const { t } = useAppTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loading,
    apiError,
    selectedIds,
    setSelectedIds,
    selected,
    searchText,
    setSearchText,
    filters,
    setFilters,
    created,
    categories,
    visible,
    hasFilters,
    reload,
    getFileRowId,
    clearFilters
} = useFilesCreated();

  const [filterOpen, setFilterOpen] = useState(false);
  //const [action, setAction] = useState(null);
  const [sendPromptOpen, setSendPromptOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [closeSubmitting, setCloseSubmitting] = useState(false);
  const [closeError, setCloseError] = useState("");
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [notice, setNotice] = useState(() =>
    location.state?.putInFileNotice
      ? { text: location.state.putInFileNotice, severity: "success" }
      : null
  );

  useEffect(() => {
    if (location.state?.putInFileNotice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const notify = (text, severity = "success") => setNotice({ text, severity });
  const openAction = (next) => {
  if (!selected.length) {
   notify(ERRORS.FILE.SELECT_ONE_FIRST, "warning");
    return;
  }

  if (next === "send") {
    setSendPromptOpen(true);
    return;
  }

  if (next === "receipt") {
    setReceiptOpen(true);
    // Repeat the toolbar check here so this handler only opens the dialog for one usable target.
    if (selected.length !== 1 || !selected[0].encryptedDocumentId) return;
    return;
  }

  if (next === "close") {
    setCloseError("");
    setCloseDialogOpen(true);
  }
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
  
const confirmClose = async ({ remarks }) => {
    if (!selected.length) {
        return;
    }

    const closedCount = selected.length;

    try {
        setCloseSubmitting(true);
        setCloseError("");

        await closeSelectedFiles(selected, remarks);
        setSelectedIds([]);
        setCloseDialogOpen(false);
        navigate("/files/closed");
        return;

    } catch (error) {
        console.error("Error closing Created files:", error);

        setCloseError(
            error.response?.data?.message ||
            error.message ||
            ERRORS.FILE.CLOSE_SELECTED_FAILED
        );

    } finally {
        setCloseSubmitting(false);
    }
};

  const openFile = (file) => navigate(`/files/view/${encodeURIComponent(file.encryptedDocumentId)}`);
  const columns = [
    { id: "type", header: "Type", width: 64, render: file => <span className={`created-type ${file.fileType === "data-form" ? "data" : "ordinary"}`} title={file.fileType === "data-form" ? "Data Form File" : "Ordinary File"}>{file.fileType === "D" ? "D" : "E"}</span>, searchValue: file => file.fileType },
    { id: "compNo", header: "Comp. No.", width: 105, render: file => file.computerNumber ?? "—", sortValue: file => file.computerNumber ?? "" },
    { id: "fileNo", header: "File No.", render: file => <button className="created-file-link" type="button" onClick={() => openFile(file)}>{file.documentNumber}</button>, sortValue: file => file.documentNumber },
    { id: "subject", header: "Subject", render: file => <strong className="created-subject">{file.subject || file.subCategory || "—"}</strong>, sortValue: file => file.subject },
    { id: "category", header: "Subject / Main Category", render: file => <span>{file.subjectCategory || "—"}</span>, sortValue: file => file.subjectCategory },
    { id: "created", header: "Created On", render: file => formatDate(file.createdOn), sortValue: file => file.createdOn },
    { id: "remarks", header: "Remarks", render: file => <span className="created-remarks" title={file.remarks}>{file.remarks || "—"}</span>, searchValue: file => file.remarks },
    { id: "action", header: "Action", width: 85, render: file => <Tooltip title={t("ui.open_file_view")}><IconButton size="small" color="primary" aria-label={`Open ${file.documentNumber}`} onClick={() => openFile(file)}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip> }
  ];
  const filterFields = [
    { name: "fileType", label: "File Type", type: "select", options: [{ label: "All types", value: "" }, { label: "Ordinary File", value: "ordinary" }, { label: "Data Form File", value: "data-form" }] },
    { name: "category", label: "Main Category", type: "select", options: [{ label: "All categories", value: "" }, ...categories.map(category => ({ label: category, value: category }))] },
    { name: "dateFrom", label: "Created From", type: "date" },
    { name: "dateTo", label: "Created To", type: "date", validate: (value, values) => values.dateFrom && value && String(value) < String(values.dateFrom) ? ERRORS.COMMON.END_BEFORE_START : undefined }
  ];
  return <main className="files-created-page" data-page="files-created">
    <section className="created-workspace" aria-label={t("ui.created_files")}>
      <header className="created-heading">
        <div className="created-heading-identity">
          <span className="created-heading-icon"><FolderOpenOutlined /></span>
          <div className="created-heading-title">
            <div className="created-breadcrumb">{t("efile.breadcrumb.efile")} <span>/</span> <strong>{t("created")}</strong><span className="created-dots">•••</span></div>
            <h1>{t("ui.created_files_2")}</h1>
          </div>
        </div>
        <div className="created-heading-tools">
          <TextField size="small" className="created-search" placeholder={t("ui.search_by_subject_or_file_no")} value={searchText} onChange={event => setSearchText(event.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>, endAdornment: searchText ? <InputAdornment position="end"><IconButton size="small" onClick={() => setSearchText("")} aria-label={t("ui.clear_search")}><CloseRounded fontSize="small" /></IconButton></InputAdornment> : undefined } }} />
          <Tooltip title={t("ui.advanced_filters")}><IconButton className={`created-tool-icon ${hasFilters ? "active" : ""}`} onClick={() => setFilterOpen(true)} aria-label={t("ui.advanced_filters")}><FilterAltOutlined /></IconButton></Tooltip>
          <Tooltip title={t("ui.refresh")}><IconButton className="created-tool-icon" onClick={reload} aria-label={t("ui.refresh_created_files")}><RefreshRounded /></IconButton></Tooltip>
          <span className="created-heading-divider" />
          {/* The picker needs one file. Check the row count before reading the encrypted ID from selected[0]. */}
          <Button className="created-action receipt" variant="outlined" size="small" startIcon={<ReceiptLongOutlined />} disabled={selected.length !== 1 || !selected[0].encryptedDocumentId} onClick={() => openAction("receipt")}>{t("receipt.toolbar.putinreceipt")}</Button>
          <Button className="created-action send" variant="contained" size="small" startIcon={<SendOutlined />} disabled={!selected.length} onClick={() => openAction("send")}>{t("ui.send")}</Button>
          <Button className="created-action close" variant="outlined" size="small" startIcon={<CloseRounded />} disabled={!selected.length} onClick={() => openAction("close")}>{t("ui.close")}</Button>
        </div>
      </header>
      {hasFilters && <div className="created-active-filters"><FilterAltOutlined fontSize="small" /> {t("ui.advanced_filters_applied")} <button type="button" onClick={clearFilters}>{t("ui.clear_filters")}</button></div>}
      <div className="created-table-container">
        {selected.length > 0 && (
    <Chip
        className="created-table-selected-count"
        size="small"
        color="primary"
        variant="outlined"
        label={t("ui.1_file_selected")}
    />
)}
        {loading && (<Alert severity="info">{t("ui.loading_created_files")}</Alert>)}
        {apiError && (<Alert severity="error">{apiError}</Alert>)}
        {/* 18112026 START */}
        <DataTableController rows={visible} columns={columns} getRowId={getFileRowId} selectionMode="single" selectedIds={selectedIds} onSelectionChange={setSelectedIds} enableSearch={false} enableGridView initialPageSize={10} pageSizeOptions={[10, 20, 50]} emptyMessage={created.length ? HINTS.FILE.CREATED_EMPTY_FILTERED : HINTS.FILE.CREATED_EMPTY} className="created-files-table" renderGridCard={(file, isSelected, toggle) => <article className={`created-grid-card ${isSelected ? "selected" : ""}`}>
          <div className="created-grid-card-top"><span className={`created-type ${file.fileType === "data-form" ? "data" : "ordinary"}`}>{file.fileType === "D" ? "D" : "E"}</span><Chip size="small" label={t("created")} color="success" variant="outlined" /><Button size="small" variant={isSelected ? "contained" : "outlined"} onClick={toggle}>{isSelected ? "Selected" : "Select"}</Button></div>
          <button type="button" className="created-grid-file-link" onClick={() => openFile(file)}>{file.fileNo}</button>
          <h3>{file.subject || file.subCategory || "Untitled"}</h3><p>{file.mainCategory || "—"}</p>
          <dl><div><dt>{t("efile.table.compno")}</dt><dd>{file.compNo ?? "—"}</dd></div><div><dt>{t("efile.table.createdon")}</dt><dd>{formatDate(file.createdAt)}</dd></div><div><dt>{t("ui.remarks")}</dt><dd>{file.remarks || "—"}</dd></div></dl>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => openFile(file)}>{t("ui.open_file")}</Button>
        </article>} />
        {/* 18112026 END */}
      </div>
    </section>
    <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { className: "created-dialog" } }}>
      <DialogTitle><FilterAltOutlined fontSize="small" /> {t("ui.filter_created_files")} <IconButton onClick={() => setFilterOpen(false)} aria-label={t("ui.close_filters")}><CloseRounded /></IconButton></DialogTitle>
      <DialogContent><FormController key={`filters-${filterOpen}-${JSON.stringify(filters)}`} fields={filterFields} initialValues={{ ...filters }} submitLabel="Apply Filters" resetLabel="Clear" onReset={clearFilters} onSubmit={values => { setFilters({ fileType: String(values.fileType ?? ""), category: String(values.category ?? ""), dateFrom: String(values.dateFrom ?? ""), dateTo: String(values.dateTo ?? "") }); setSelectedIds([]); setFilterOpen(false); }} /></DialogContent>
    </Dialog>
    <Dialog open={sendPromptOpen} onClose={() => setSendPromptOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { className: "created-dialog created-send-prompt" } }}>
      <DialogTitle><SendOutlined fontSize="small" /> {t("ui.send_efile")} <IconButton onClick={() => setSendPromptOpen(false)} aria-label={t("ui.close_send_prompt")}><CloseRounded /></IconButton></DialogTitle>
      <DialogContent>
        <p className="created-dialog-intro"><strong>{t("ui.do_you_want_to_send_the_file_with_note")}</strong></p>
        <p className="created-dialog-intro">{HINTS.FILE.CREATED_SEND_INTRO(selected.length)}</p>
        <div className="created-send-prompt-actions">
          <Button variant="text" onClick={() => setSendPromptOpen(false)}>{t("efile.btn.cancel")}</Button>
          <Button variant="outlined" onClick={() => continueToSend(false)}>{t("ui.without_note")}</Button>
          <Button variant="contained" color="success" startIcon={<SendOutlined />} onClick={() => continueToSend(true)}>{t("ui.with_note")}</Button>
        </div>
      </DialogContent>
    </Dialog>
   <CloseFileDialog
    open={closeDialogOpen}
    selectedFiles={selected}
    onClose={() => {
        if (closeSubmitting) return;

        setCloseDialogOpen(false);
        setCloseError("");
    }}
    onConfirm={confirmClose}
    isSubmitting={closeSubmitting}
    errorMessage={closeError}
/>
    {/* Pass the selected row to the shared dialog. It reads the encrypted ID for requests and the file number for display. */}
    <AttachReceiptsModal open={receiptOpen && selected.length === 1} targetFile={selected.length === 1 ? selected[0] : null} onClose={() => setReceiptOpen(false)} onAttached={(count, file) => {
      // Clear the list selection after the attachment succeeds.
      setSelectedIds([]);
      // Open the file that received the receipts and show the success notice.
      navigate(`/files/view/${encodeURIComponent(file.encryptedDocumentId)}`, {
        state: { notice: HINTS.FILE_VIEW.ATTACHMENTS_LINKED_SUCCESS(count) },
      });
    }} />
    <Snackbar open={!!notice} autoHideDuration={3500} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}><Alert severity={notice?.severity ?? "success"} variant="filled" onClose={() => setNotice(null)}>{notice?.text}</Alert></Snackbar>
  </main>;
}
