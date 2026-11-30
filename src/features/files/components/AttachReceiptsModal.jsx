import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, Chip, Dialog, IconButton, MenuItem, Select, TextField, Tooltip } from "@mui/material";
import { AttachFileRounded, CalendarMonthOutlined, CheckCircleRounded, CloseRounded, DescriptionOutlined, FileOpenOutlined, FolderOutlined, PictureAsPdfOutlined, ReceiptLongOutlined, SearchRounded, UploadFileRounded } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { appendFileReceiptLinks, deleteUploadedBlob, readAvailableReceipts, readFileReceiptLinks, readUploadedBlob, saveUploadedBlob } from "../store/receiptAttachmentStorage";
import "./AttachReceiptsModal.css";
const REMARK_FIELDS = [
  { name: "remarks", label: "Remarks", type: "textarea", minRows: 2, required: true, placeholder: "Enter attachment remarks..." }
];
const createId = () => typeof crypto !== "undefined" && "randomUUID" in crypto
  ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const yearOf = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : String(date.getFullYear());
};
const sizeOf = (size) => size >= 1024 * 1024
  ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`;
export default function AttachReceiptsModal({ open, files, onClose, onAttached, receipts }) {
  const inputRef = useRef(null);
  const available = receipts ?? readAvailableReceipts();
  const [year, setYear] = useState(String(new Date().getFullYear()));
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
  const fileKey = files.map(file => file.fileNo).join("|");
  useEffect(() => {
    if (!open)
      return;
    setYear(String(new Date().getFullYear()));
    setQuery("");
    setSelectedIds([]);
    setPending([]);
    setActiveId(null);
    setShowAttached(false);
    setError("");
    setExisting(files.length ? readFileReceiptLinks(files[0].fileNo) : []);
    setRevision(n => n + 1);
  }, [open, fileKey]); // eslint-disable-line react-hooks/exhaustive-deps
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
          setError("Unable to preview the attached file.");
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
        setError("Only PDF, JPG and PNG files are allowed.");
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        setError("Each attachment must be 8 MB or smaller.");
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
    if (!files.length) {
      setError("Select at least one file first.");
      return;
    }
    if (!selected.length && !pending.length) {
      setError("Select a receipt or attach a file first.");
      return;
    }
    const remarks = String(values.remarks ?? "").trim();
    if (!remarks) {
      setError("Remarks are required.");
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
      appendFileReceiptLinks(files, links);
      onAttached?.(links.length);
      onClose();
    }
    catch (cause) {
      await Promise.all(savedIds.map(id => deleteUploadedBlob(id).catch(() => undefined)));
      setError(cause instanceof Error ? cause.message : "Could not save the attachments.");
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
  return <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth={false} fullWidth className="attach-receipt-dialog" slotProps={{ paper: { className: "attach-receipt-paper" } }}>
    <div className="attach-receipt-titlebar">
      <div className="attach-receipt-title-icon"><ReceiptLongOutlined /></div>
      <div className="attach-receipt-title-copy"><h2>Attach Receipt(s)</h2><p>{files.length} selected file{files.length === 1 ? "" : "s"} · Link receipts or upload supporting documents</p></div>
      <IconButton onClick={onClose} disabled={busy} aria-label="Close Attach Receipts"><CloseRounded /></IconButton>
    </div>
    <div className="attach-receipt-status"><Chip label={`Available: ${rows.length}`} size="small" color="success" variant="outlined" /><Chip label={`Selected: ${selected.length}`} size="small" color="primary" variant="outlined" />
      <span className="attach-receipt-target" title={files.map(file => file.fileNo).join(", ")}>{files.length === 1 ? files[0]?.fileNo : `${files.length} files selected`}</span>
    </div>
    <div className="attach-receipt-two-panels">
      <section className="attach-receipt-section" aria-label="Available receipts">
        <div className="attach-receipt-section-top"><div><strong>Available Receipts</strong><small>Select receipt(s) to link with your file</small></div><div className="attach-receipt-year"><CalendarMonthOutlined fontSize="small" /><Select size="small" value={year} onChange={event => { setYear(String(event.target.value)); setSelectedIds([]); setActiveId(null); }} aria-label="Receipt year"><MenuItem value="">All years</MenuItem>{years.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Select></div></div>
        <TextField size="small" fullWidth placeholder="Search by receipt no. or subject" value={query} onChange={event => setQuery(event.target.value)} slotProps={{ input: { startAdornment: <SearchRounded fontSize="small" sx={{ mr: 1, color: "text.secondary" }} /> } }} />
        <div className="attach-receipt-table-wrap"><DataTableController rows={rows} columns={columns} getRowId={row => row.id} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={ids => {
          setSelectedIds(ids); if (ids.length) {
            setActiveId(String(ids[0]));
            setShowAttached(false);
          }
        }} enableSearch={false} initialPageSize={10} pageSizeOptions={[5, 10, 20]} emptyMessage="No receipts available for this year. Connect the Receipt API or attach a local file." className="attach-receipt-table" /></div>
      </section>
      <section className="attach-receipt-section attach-receipt-preview" aria-label="Receipt preview and attached files">
        <div className="attach-receipt-section-top"><div><strong>{showAttached ? "Attached Files" : "Receipt Preview"}</strong><small>{showAttached ? "Uploaded and previously linked documents" : "View the selected receipt"}</small></div><div className="attach-receipt-preview-actions"><Button size="small" variant={!showAttached ? "contained" : "outlined"} onClick={() => { setShowAttached(false); setPreviewFileId(null); }}>Preview</Button><Button size="small" variant={showAttached ? "contained" : "outlined"} startIcon={<FolderOutlined />} onClick={() => setShowAttached(true)}>Attached Files ({attachedCount})</Button></div></div>
        <div className="attach-receipt-preview-body">
          {showAttached ? <>
            <div className="attach-receipt-upload-bar"><input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple hidden onChange={event => addFiles(event.target.files)} /><Button variant="outlined" startIcon={<UploadFileRounded />} onClick={() => inputRef.current?.click()} disabled={busy}>Attach File</Button><small>PDF, JPG or PNG · Max 8 MB per file</small></div>
            {existing.filter(item => item.kind === "file").map(item => <div className="attach-receipt-upload-row" key={item.id}><DescriptionOutlined fontSize="small" /><button type="button" onClick={() => setPreviewFileId(item.id)}>{item.name}</button><small>{sizeOf(item.size)}</small><Chip label="Saved" size="small" color="success" variant="outlined" /></div>)}
            {pending.map(item => <div className="attach-receipt-upload-row" key={item.id}><AttachFileRounded fontSize="small" /><button type="button" onClick={() => setPreviewFileId(item.id)}>{item.file.name}</button><small>{sizeOf(item.file.size)}</small><Tooltip title="Remove pending file"><IconButton size="small" onClick={() => {
              setPending(old => old.filter(file => file.id !== item.id)); if (previewFileId === item.id)
                setPreviewFileId(null);
            }}><CloseRounded fontSize="small" /></IconButton></Tooltip></div>)}
            {!existing.some(item => item.kind === "file") && !pending.length && <div className="attach-receipt-empty"><FolderOutlined /><p>No files attached yet</p><span>Use Attach File to add a PDF or image.</span></div>}
            {previewUrl && <div className="attach-receipt-upload-preview">{previewMime === "image/png" || previewMime === "image/jpeg" ? <img src={previewUrl} alt="Attachment preview" /> : <iframe title="Attached document preview" src={previewUrl} />}</div>}
          </> : active ? <div className="attach-receipt-selected-preview"><div className="attach-receipt-selected-heading"><PictureAsPdfOutlined color="primary" /><div><strong>{active.receiptNo}</strong><span>{active.subject}</span></div></div>{active.pdfUrl ? <iframe title={`Receipt ${active.receiptNo}`} src={active.pdfUrl} /> : <div className="attach-receipt-empty"><FileOpenOutlined /><p>Receipt selected</p><span>PDF preview will appear when its document URL is provided by the Receipt API.</span></div>}</div> : <div className="attach-receipt-empty"><ReceiptLongOutlined /><p>No receipt selected</p><span>Choose a receipt from the left or use Attached Files to upload a document.</span></div>}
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
