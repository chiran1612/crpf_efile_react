import { useQuery } from "@tanstack/react-query";
import { getUserContext } from "../../../api/httpClient";
import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { Alert, Button, Chip, CircularProgress, Dialog, IconButton, MenuItem, Select, TextField, Tooltip } from "@mui/material";
import { AttachFileRounded, CalendarMonthOutlined, CheckCircleRounded, CloseRounded, DescriptionOutlined, FileOpenOutlined, FolderOutlined, PictureAsPdfOutlined, ReceiptLongOutlined, SearchRounded, UploadFileRounded } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { appendFileReceiptLinks, deleteUploadedBlob, readFileReceiptLinks, readUploadedBlob, saveUploadedBlob } from "../store/receiptAttachmentStorage";
import { viewFileApi } from "../api/file_view";
import { getLinkReceiptCandidatesApi } from "../../receipts/api/receiptApi";
import "./AttachReceiptsModal.css";

const EMPTY_RECEIPTS = [];
const REMARK_FIELDS = [
  { name: "remarks", label: "Remarks", type: "textarea", minRows: 2, required: true, placeholder: HINTS.FILE_VIEW.ATTACH_REMARKS_PLACEHOLDER }
];
const createId = () => typeof crypto !== "undefined" && "randomUUID" in crypto
  ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const yearOf = (value) => {
  const formattedYear = /^\d{2}\/\d{2}\/(\d{4})\b/.exec(value);
  if (formattedYear) return formattedYear[1];
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : String(date.getFullYear());
};
const sizeOf = (size) => size >= 1024 * 1024
  ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`;
export default function AttachReceiptsModal({ open, targetFile, onClose, onAttached }) {
  const { t } = useAppTranslation();
  const inputRef = useRef(null);
  const [year, setYear] = useState("");
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [pending, setPending] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [existing, setExisting] = useState([]);
  const [showAttached, setShowAttached] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [previewFileId, setPreviewFileId] = useState(null);
  // Chunk 1: Each entry point supplies one target. The ID identifies it to the API and the file number labels the dialog.
  const { encryptedDocumentId, fileNo } = targetFile ?? {};
  const isOpen = open && Boolean(encryptedDocumentId);
  const { empSeqNo, posts, delegated } = getUserContext();
  // Moving to an inactive key on close lets Query release the active request and abort it via Axios.
  const activeFileId = isOpen ? encryptedDocumentId : null;

  // Chunk 2: The candidate request depends on the target file's category and subcategory.
  const metadataQuery = useQuery({
    queryKey: ["receipt-target-metadata", empSeqNo, posts, delegated, activeFileId],
    enabled: isOpen,
    staleTime: 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      const response = await viewFileApi(activeFileId, signal);
      const metadata = response?.data?.fileMetaDataView;
      if (!metadata) throw new Error("Could not load the target file details.");

      return {
        fileCategory: metadata.categoryCode ?? null,
        fileSubCategory: metadata.subCategoryCode ?? null,
      };
    },
  });

  const categories = metadataQuery.data;
  const candidatesQuery = useQuery({
    // Eligibility depends on the current post and target categories. Separate keys keep results scoped to the target.
    queryKey: ["link-receipt-candidates", empSeqNo, posts, delegated, activeFileId, categories],
    enabled: isOpen && metadataQuery.isSuccess,
    retry: false,
    queryFn: ({ signal }) => getLinkReceiptCandidatesApi({ ...categories, signal }),
  });

  const failedQuery = metadataQuery.isError ? metadataQuery : candidatesQuery;
  const cause = failedQuery.error;
  const loadError = cause?.response?.data?.message || cause?.message ||
    (failedQuery.isError ? "Could not load eligible receipts." : null);
  const isLoadingReceipts = isOpen && (metadataQuery.isPending || candidatesQuery.isPending) && !loadError;
  const available = candidatesQuery.data ?? EMPTY_RECEIPTS;

  useEffect(() => {
    if (!isOpen) return;
    // Start with all years and reset the selection when opening the dialog or switching target files.
    setYear("");
    setQuery("");
    setSelectedIds([]);
    setPending([]);
    setActiveId(null);
    setShowAttached(false);
    setError("");
    setExisting(readFileReceiptLinks(fileNo));
    setRevision(n => n + 1);
  }, [isOpen, encryptedDocumentId, fileNo]);
  useEffect(() => {
    if (!open)
      return;
    if (previewFileId === null) {
      setPreviewUrl(null);
      return;
    }
    let alive = true;
    let url = null;
    const pendingFile = pending.find(item => item.id === previewFileId);
    if (pendingFile) {
      url = URL.createObjectURL(pendingFile.file);
      setPreviewUrl(url);
    }
    else {
      void readUploadedBlob(previewFileId).then(blob => {
        if (!alive || !blob)
          return;
        url = URL.createObjectURL(blob);
        setPreviewUrl(url);
      }).catch(() => {
        if (alive)
          setError(ERRORS.FILE_VIEW.ATTACH_PREVIEW_FAILED);
      });
    }
    return () => {
      alive = false; if (url)
        URL.revokeObjectURL(url); setPreviewUrl(null);
    };
  }, [previewFileId, pending, open]);
  const years = useMemo(() => [...new Set([String(new Date().getFullYear()), ...available.map(row => yearOf(row.createdAt)).filter(Boolean)])].sort().reverse(), [available]);
  const rows = useMemo(() => available.filter(row => (!year || yearOf(row.createdAt) === year) &&
    (!query.trim() || [row.receiptNo, row.compNo, row.subject].some(value => String(value ?? "").toLowerCase().includes(query.trim().toLowerCase())))), [available, year, query]);
  const selected = available.filter(row => selectedIds.includes(row.id));
  const active = available.find(row => row.id === activeId) ?? selected[0] ?? null;
  const previewStoredFile = existing.find(item => item.id === previewFileId);
  const previewMime = pending.find(item => item.id === previewFileId)?.file.type ?? (previewStoredFile?.kind === "file" ? previewStoredFile.mime : "");
  const addFiles = (incoming) => {
    if (!incoming)
      return;
    const next = [];
    for (const file of Array.from(incoming)) {
      if (!(["application/pdf", "image/png", "image/jpeg"].includes(file.type))) {
        setError(ERRORS.FILE_VIEW.ATTACH_INVALID_FILE_TYPE);
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        setError(ERRORS.FILE_VIEW.ATTACH_MAX_SIZE_8MB);
        continue;
      }
      next.push({ id: createId(), file });
    }
    setPending(old => [...old, ...next]);
    if (next.length) {
      setShowAttached(true);
      setPreviewFileId(next[0].id);
    }
    if (inputRef.current)
      inputRef.current.value = "";
  };
  const save = async (values) => {
    if (busy)
      return;
    if (!encryptedDocumentId) {
      setError(ERRORS.FILE_VIEW.ATTACH_SELECT_FILE_FIRST);
      return;
    }
    if (!selected.length && !pending.length) {
      setError(ERRORS.FILE_VIEW.ATTACH_SELECT_RECEIPT_OR_FILE);
      return;
    }
    const remarks = String(values.remarks ?? "").trim();
    if (!remarks) {
      setError(ERRORS.COMMON.REMARKS_REQUIRED);
      return;
    }
    setBusy(true);
    setError("");
    const now = new Date().toISOString();
    const savedIds = [];
    try {
      for (const item of pending) {
        await saveUploadedBlob(item.id, item.file);
        savedIds.push(item.id);
      }
      const links = [
        ...selected.map(row => ({
          id: createId(), kind: "receipt", receiptId: row.id,
          receiptNo: row.receiptNo, compNo: row.compNo, subject: row.subject,
          year: yearOf(row.createdAt), pdfUrl: row.pdfUrl, remarks, attachedAt: now
        })),
        ...pending.map(item => ({
          id: item.id, kind: "file", name: item.file.name,
          mime: item.file.type, size: item.file.size, remarks, attachedAt: now
        }))
      ];
      appendFileReceiptLinks([targetFile], links);
      onAttached?.(links.length);
      onClose();
    }
    catch (cause) {
      await Promise.all(savedIds.map(id => deleteUploadedBlob(id).catch(() => undefined)));
      setError(cause instanceof Error ? cause.message : ERRORS.FILE_VIEW.ATTACH_SAVE_FAILED);
    }
    finally {
      setBusy(false);
    }
  };
  const columns = [
    { id: "comp", header: "Comp. No.", width: 110, render: row => row.compNo ?? "—", sortValue: row => String(row.compNo ?? "") },
    { id: "number", header: "Receipt No.", render: row => <button type="button" className="attach-receipt-link" onClick={() => { setActiveId(row.id); setShowAttached(false); }}>{row.receiptNo}</button>, sortValue: row => row.receiptNo },
    { id: "subject", header: "Subject", render: row => row.subject, sortValue: row => row.subject }
  ];
  const attachedCount = existing.filter(item => item.kind === "file").length + pending.length;
  return <Dialog open={isOpen} onClose={busy ? undefined : onClose} maxWidth={false} fullWidth className="attach-receipt-dialog" slotProps={{ paper: { className: "attach-receipt-paper" } }}>
    <div className="attach-receipt-titlebar">
      <div className="attach-receipt-title-icon"><ReceiptLongOutlined /></div>
      <div className="attach-receipt-title-copy"><h2>Attach Receipt(s)</h2></div>
      <IconButton onClick={onClose} disabled={busy} aria-label={t("ui.close_attach_receipts")}><CloseRounded /></IconButton>
    </div>
    <div className="attach-receipt-status"><Chip label={`Available: ${rows.length}`} size="small" color="success" variant="outlined" /><Chip label={`Selected: ${selected.length}`} size="small" color="primary" variant="outlined" />
      <span className="attach-receipt-target" title={fileNo}>{fileNo}</span>
    </div>
    <div className="attach-receipt-two-panels">
      <section className="attach-receipt-section" aria-label={t("ui.available_receipts")}>
        <div className="attach-receipt-section-top"><div><strong>{t("ui.available_receipts_2")}</strong><small>{HINTS.FILE_VIEW.ATTACH_SELECT_RECEIPTS_HINT}</small></div><div className="attach-receipt-year"><CalendarMonthOutlined fontSize="small" /><Select size="small" value={year} onChange={event => { setYear(String(event.target.value)); setSelectedIds([]); setActiveId(null); }} aria-label={t("ui.receipt_year")}><MenuItem value="">{t("ui.all_years")}</MenuItem>{years.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Select></div></div>
        <TextField size="small" fullWidth placeholder={t("ui.search_by_receipt_no_or_subject")} value={query} onChange={event => setQuery(event.target.value)} slotProps={{ input: { startAdornment: <SearchRounded fontSize="small" sx={{ mr: 1, color: "text.secondary" }} /> } }} />
        <div className="attach-receipt-table-wrap" aria-busy={isLoadingReceipts}>
          {isLoadingReceipts ? (
            <div className="attach-receipt-empty" role="status">
              <CircularProgress size={22} />
              <span>Loading eligible receipts...</span>
            </div>
          ) : loadError ? (
            <Alert severity="error" action={<Button color="inherit" disabled={failedQuery.isFetching} onClick={() => void failedQuery.refetch()}>Retry</Button>}>
              {loadError}
            </Alert>
          ) : <DataTableController rows={rows} columns={columns} getRowId={row => row.id} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={ids => {
          setSelectedIds(ids); if (ids.length) {
            setActiveId(String(ids[0]));
            setShowAttached(false);
          }
        }} enableSearch={false} initialPageSize={10} pageSizeOptions={[5, 10, 20]} emptyMessage={HINTS.FILE_VIEW.ATTACH_EMPTY_RECEIPTS} className="attach-receipt-table" />}
        </div>
      </section>
      <section className="attach-receipt-section attach-receipt-preview" aria-label={t("ui.receipt_preview_and_attached_files")}>
        <div className="attach-receipt-section-top"><div><strong>{showAttached ? "Attached Files" : "Receipt Preview"}</strong><small>{showAttached ? HINTS.FILE_VIEW.ATTACH_UPLOADED_SUBTITLE : HINTS.FILE_VIEW.ATTACH_PREVIEW_SUBTITLE}</small></div><div className="attach-receipt-preview-actions"><Button size="small" variant={!showAttached ? "contained" : "outlined"} onClick={() => { setShowAttached(false); setPreviewFileId(null); }}>{t("efile.btn.preview")}</Button><Button size="small" variant={showAttached ? "contained" : "outlined"} startIcon={<FolderOutlined />} onClick={() => setShowAttached(true)}>Attached Files ({attachedCount})</Button></div></div>
        <div className="attach-receipt-preview-body">
          {showAttached ? <>
            <div className="attach-receipt-upload-bar"><input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple hidden onChange={event => addFiles(event.target.files)} /><Button variant="outlined" startIcon={<UploadFileRounded />} onClick={() => inputRef.current?.click()} disabled={busy}>{t("ui.attach_file")}</Button><small>{t("ui.pdf_jpg_or_png_max_8_mb_per_file")}</small></div>
            {existing.filter(item => item.kind === "file").map(item => <div className="attach-receipt-upload-row" key={item.id}><DescriptionOutlined fontSize="small" /><button type="button" onClick={() => setPreviewFileId(item.id)}>{item.name}</button><small>{sizeOf(item.size)}</small><Chip label={t("ui.saved")} size="small" color="success" variant="outlined" /></div>)}
            {pending.map(item => <div className="attach-receipt-upload-row" key={item.id}><AttachFileRounded fontSize="small" /><button type="button" onClick={() => setPreviewFileId(item.id)}>{item.file.name}</button><small>{sizeOf(item.file.size)}</small><Tooltip title={t("ui.remove_pending_file")}><IconButton size="small" onClick={() => {
              setPending(old => old.filter(file => file.id !== item.id)); if (previewFileId === item.id)
                setPreviewFileId(null);
            }}><CloseRounded fontSize="small" /></IconButton></Tooltip></div>)}
            {!existing.some(item => item.kind === "file") && !pending.length && <div className="attach-receipt-empty"><FolderOutlined /><p>{t("ui.no_files_attached_yet")}</p><span>{t("ui.use_attach_file_to_add_a_pdf_or_image")}</span></div>}
            {previewUrl && <div className="attach-receipt-upload-preview">{previewMime === "image/png" || previewMime === "image/jpeg" ? <img src={previewUrl} alt="Attachment preview" /> : <iframe title={t("ui.attached_document_preview")} src={previewUrl} />}</div>}
          </> : active ? <div className="attach-receipt-selected-preview"><div className="attach-receipt-selected-heading"><PictureAsPdfOutlined color="primary" /><div><strong>{active.receiptNo}</strong><span>{active.subject}</span></div></div>{active.pdfUrl ? <iframe title={`Receipt ${active.receiptNo}`} src={active.pdfUrl} /> : <div className="attach-receipt-empty"><FileOpenOutlined /><p>{t("ui.receipt_selected")}</p><span>{t("ui.pdf_preview_will_appear_when_its_document_url_is")}</span></div>}</div> : <div className="attach-receipt-empty"><ReceiptLongOutlined /><p>{t("receipt.alert.noselected")}</p><span>{t("ui.choose_a_receipt_from_the_left_or_use_attached_f")}</span></div>}
        </div>
      </section>
    </div>
    <div className="attach-receipt-form-footer">
      {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}
      <div className="attach-receipt-footer-layout">
        <FormController key={`${open}-${revision}`} className="attach-receipt-remarks-form" fields={REMARK_FIELDS} initialValues={{ remarks: "" }} onSubmit={save} submitLabel={busy ? "Attaching..." : "Attach Receipt"} resetLabel="Reset" loading={busy} />
        <div className="attach-receipt-footer-bottom">
          <span className="attach-receipt-footer-summary">
            <CheckCircleRounded fontSize="small" /> {selected.length} receipt(s), {pending.length} new file(s) selected
          </span>
          <Button className="attach-receipt-close-button" variant="outlined" color="inherit" onClick={onClose} disabled={busy}>
            Close
          </Button>
        </div>
      </div>
    </div>
  </Dialog>;
}
