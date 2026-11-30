import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CreateNewFolderOutlinedIcon from "@mui/icons-material/CreateNewFolderOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import {
  getVolumeFileDetails,
  getVolumeFileCandidates,
  createVolume,
  errorMessage,
} from "../api/volumeFileApi";
import "./css/FilesVolume.css";

/* ---------- static config ---------- */
const detailsLeft = [
  ["Computer No.", "computerNumber"],
  ["Main Category", "category"],
  ["Previous Reference", "previousReferences"],
  ["Opening Date", "openingDate"],
  ["Subject", "subject"],
  ["Remarks", "remarks"],
  ["Review Date", null],
  ["Review Remarks", null],
];
const detailsRight = [
  ["File No.", "fileNumber"],
  ["Sub Category", "subCategory"],
  ["Later Reference", "laterReferences"],
  ["Read On", "readOn"],
];
const historyHeads = [
  "Comp. No.",
  "File No.",
  "Subject",
  "Created By",
  "Created On",
  "Currently With",
  "Action",
];
const pickerHeads = [
  "Computer No.",
  "File No.",
  "Subject",
  "Created On",
  "Action",
];

const emptyForm = {
  fileNumber: "",
  subject: "",
  remarks: "",
  previousReferences: "",
  laterReferences: "",
  category: "",
  categoryCode: "",
  subCategory: "",
  subCategoryCode: "",
  language: "",
  languageCode: "",
};
const pad = (n) => String(n).padStart(2, "0");
const formatDateTime = (v) => {
  if (!v) return "";
  let d;
  if (Array.isArray(v)) {
    const [y, mo, da, h = 0, mi = 0, s = 0] = v;
    d = new Date(y, mo - 1, da, h, mi, s);
  } else if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) {
    d = new Date(v);
  } else {
    return String(v);
  }
  if (Number.isNaN(d.getTime())) return String(v);
  const h12 = d.getHours() % 12 || 12;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(h12)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${d.getHours() >= 12 ? "PM" : "AM"}`;
};
const displayFileNo = (o) =>
  o?.documentId ?? o?.documentNumber ?? o?.fileNumber ?? "";

const historyFileNo = (h, parentNo) => {
  const suffix = String(h?.fileNumber ?? "").match(/_(?:part|vol)_\d+$/i)?.[0];
  return parentNo && suffix ? `${parentNo}${suffix}` : (h?.fileNumber ?? "");
};

const Required = () => <span className="volume-file-required"> *</span>;

const DetailList = ({ rows, details }) => (
  <div>
    {rows.map(([label, key]) => (
      <div className="volume-file-detail-row" key={label}>
        <div className="volume-file-detail-label">{label}</div>
        <div className="volume-file-detail-value">
          {(key && details[key]) || "—"}
        </div>
      </div>
    ))}
  </div>
);

/* ---------- Choose File dialog ---------- */
const VolumeFilePickerDialog = ({
  open,
  onClose,
  onSelect,
  busy,
  error,
  onError,
}) => {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // debounce search (JSP used searchDelay: 300)
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getVolumeFileCandidates({
        start: page * pageSize,
        length: pageSize,
        draw: 1,
        search: query,
      });
      console.log("candidate row:", data.data?.[0]);
      setRows(data.data || []);
      setTotal(data.recordsFiltered ?? data.recordsTotal ?? 0);
      onError("");
    } catch (err) {
      setRows([]);
      setTotal(0);
      onError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, query, onError]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        Choose File
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 1 }}>
            {error}
          </Alert>
        )}
        <div className="volume-file-search">
          <label htmlFor="volume-file-picker-search">Search:</label>
          <input
            id="volume-file-picker-search"
            className="volume-file-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <TableContainer>
          <Table size="small" className="volume-file-table">
            <TableHead>
              <TableRow>
                {pickerHeads.map((h) => (
                  <TableCell key={h} className="volume-file-th">
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>
                    {loading ? "Processing..." : "No Records Found"}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((r) => (
                <TableRow key={r.encryptedDocumentId} hover>
                  <TableCell>{r.computerNumber}</TableCell>
                  <TableCell>{displayFileNo(r)}</TableCell>
                  <TableCell>{r.subject}</TableCell>
                  <TableCell>{r.createdOn}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="contained"
                      disabled={busy}
                      onClick={() => onSelect(r.encryptedDocumentId, displayFileNo(r))}   
                    >
                      Select
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={pageSize}
          rowsPerPageOptions={[10, 20, 50, 100]}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(0);
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

/* ---------- Page ---------- */
const FilesVolume = () => {
  const [selectedFileId, setSelectedFileId] = useState(null);
  const [selectedFileNo, setSelectedFileNo] = useState("");
  const [details, setDetails] = useState({});
  const [history, setHistory] = useState([]);
  const [histPage, setHistPage] = useState(0);
  const [histSize, setHistSize] = useState(10);
  const [form, setForm] = useState(emptyForm);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerError, setPickerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }

  const setField = (name) => (e) =>
    setForm((f) => ({ ...f, [name]: e.target.value }));

  const loadFile = async (fileId, fileNo = selectedFileNo) => {
    setBusy(true);
    try {
      const data = await getVolumeFileDetails(fileId);
      const file = data.file;
      const meta = data.fileMetaDataView;
      setSelectedFileId(fileId);
      setSelectedFileNo(fileNo);
      setDetails({
        computerNumber: file.computerNumber,
        fileNumber: fileNo || displayFileNo(file),
        category: meta.category,
        subCategory: meta.subCategory,
        previousReferences: meta.previousReferences,
        laterReferences: meta.laterReferences,
        openingDate: formatDateTime(file.openingDate),
        readOn: formatDateTime(data.readOn),
        subject: meta.subject,
        remarks: meta.remarks,
      });
      setForm({
        fileNumber: fileNo || displayFileNo(file),
        subject: meta.subject || "",
        remarks: meta.remarks || "",
        previousReferences: meta.previousReferences || "",
        laterReferences: meta.laterReferences || "",
        category: meta.category || "",
        categoryCode: meta.categoryCode || "",
        subCategory: meta.subCategory || "",
        subCategoryCode: meta.subCategoryCode || "",
        language: meta.language || "",
        languageCode: file.fileMetadataVO?.language || "",
      });
      setHistory(data.history || []);
      setHistPage(0);
      setPickerOpen(false);
    } catch (err) {
      const text = errorMessage(err);
      setMessage({ type: "error", text });
      setPickerError(text);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFileId || !form.subject.trim()) return;
    setBusy(true);
    try {
      await createVolume({
        file: { volumeOf: selectedFileId },
        fileMetaData: { subject: form.subject.trim(), remarks: form.remarks },
      });
      setMessage({
        type: "success",
        text: "Volume file created successfully.",
      });
      await loadFile(selectedFileId);
    } catch (err) {
      setMessage({ type: "error", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  const hasFile = Boolean(selectedFileId);
  const pagedHistory = history.slice(
    histPage * histSize,
    histPage * histSize + histSize,
  );

  return (
    <div className="volume-file-page">
      {/* Toolbar / breadcrumb */}
      <div className="volume-file-toolbar">
        <div className="volume-file-app-icon">
          <CreateNewFolderOutlinedIcon />
        </div>
        <span className="volume-file-breadcrumb">
          eFile<span className="sep">/</span>
          <span className="section">Volume File</span>
        </span>
      </div>

      {message && (
        <Alert
          severity={message.type}
          onClose={() => setMessage(null)}
          sx={{ mb: 1.5 }}
        >
          {message.text}
        </Alert>
      )}

      <div className="volume-file-layout">
        {/* LEFT: File details + Volume history */}
        <div className="volume-file-panel">
          <div className="volume-file-card-header">
            <DescriptionOutlinedIcon fontSize="small" /> File Details
          </div>
          <div className="volume-file-card-body">
            <div className="volume-file-details-grid">
              <DetailList rows={detailsLeft} details={details} />
              <DetailList rows={detailsRight} details={details} />
            </div>

            <div className="volume-file-history-title">Volume History</div>
            <TableContainer>
              <Table size="small" className="volume-file-table">
                <TableHead>
                  <TableRow>
                    {historyHeads.map((h) => (
                      <TableCell key={h} className="volume-file-th">
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedHistory.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7}>No Records Found</TableCell>
                    </TableRow>
                  )}
                  {pagedHistory.map((h) => (
                    <TableRow key={h.encryptedDocumentId} hover>
                      <TableCell>{h.computerNumber}</TableCell>
                      <TableCell>{historyFileNo(h, selectedFileNo)}</TableCell>
                      <TableCell>{h.subject}</TableCell>
                      <TableCell>{h.createdBy}</TableCell>
                      <TableCell>{h.createdOn}</TableCell>
                      <TableCell>{h.currentlyWith}</TableCell>
                      <TableCell>
                        <Link
                          to={`/files/view/${encodeURIComponent(h.encryptedDocumentId)}`}
                        >
                          View
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={history.length}
              page={histPage}
              rowsPerPage={histSize}
              rowsPerPageOptions={[10, 20, 50, 100]}
              onPageChange={(_, p) => setHistPage(p)}
              onRowsPerPageChange={(e) => {
                setHistSize(Number(e.target.value));
                setHistPage(0);
              }}
            />
          </div>
        </div>

        {/* RIGHT: cover form */}
        <div className="volume-file-cover">
          <div className="volume-file-cover-head">
            <h5>GOVERNMENT OF INDIA</h5>
            <p>CRPF</p>
            <p>CRPF-DIRECTORATE</p>
          </div>
          <div className="volume-file-cover-meta">
            <span>Nature – Electronic</span>
            <span>Type – SFS</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="volume-file-filebox">
              <label className="volume-file-label" htmlFor="volume-file-number">
                File No.
                <Required />
              </label>
              <div className="volume-file-input-group">
                <input
                  id="volume-file-number"
                  className="volume-file-control"
                  disabled
                  readOnly
                  placeholder="Choose a file"
                  value={form.fileNumber}
                />
                <button
                  type="button"
                  className="volume-file-btn"
                  disabled={busy}
                   onClick={() => {                     
                     setPickerError("");
                    setPickerOpen(true);
                  }}
                >
                  Choose File
                </button>
              </div>
            </div>

            <fieldset className="volume-file-fieldset">
              <legend>Subject</legend>
              <div className="volume-file-field">
                <label
                  className="volume-file-label"
                  htmlFor="volume-file-subject"
                >
                  Description
                  <Required />
                </label>
                <textarea
                  id="volume-file-subject"
                  className="volume-file-control"
                  rows={2}
                  required
                  disabled={!hasFile}
                  value={form.subject}
                  onChange={setField("subject")}
                />
              </div>
              <div className="volume-file-row2 last">
                <div>
                  <label
                    className="volume-file-label"
                    htmlFor="volume-file-category"
                  >
                    Main Category
                  </label>
                  <select
                    id="volume-file-category"
                    className="volume-file-control"
                    disabled
                    value={form.categoryCode}
                  >
                    <option value="">--Select--</option>
                    {form.categoryCode && (
                      <option value={form.categoryCode}>{form.category}</option>
                    )}
                  </select>
                </div>
                <div>
                  <label
                    className="volume-file-label"
                    htmlFor="volume-file-subcategory"
                  >
                    Sub Category
                  </label>
                  <select
                    id="volume-file-subcategory"
                    className="volume-file-control"
                    disabled
                    value={form.subCategoryCode}
                  >
                    <option value="">--Select--</option>
                    {form.subCategoryCode && (
                      <option value={form.subCategoryCode}>
                        {form.subCategory}
                      </option>
                    )}
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="volume-file-fieldset">
              <legend>Other Details</legend>
              <div className="volume-file-field">
                <label
                  className="volume-file-label"
                  htmlFor="volume-file-remarks"
                >
                  Remarks
                </label>
                <textarea
                  id="volume-file-remarks"
                  className="volume-file-control"
                  rows={2}
                  disabled={!hasFile}
                  value={form.remarks}
                  onChange={setField("remarks")}
                />
              </div>
              <div className="volume-file-row2">
                <div>
                  <label
                    className="volume-file-label"
                    htmlFor="volume-file-prev"
                  >
                    Previous References
                  </label>
                  <input
                    id="volume-file-prev"
                    className="volume-file-control"
                    disabled
                    readOnly
                    value={form.previousReferences}
                  />
                </div>
                <div>
                  <label
                    className="volume-file-label"
                    htmlFor="volume-file-later"
                  >
                    Later References
                  </label>
                  <input
                    id="volume-file-later"
                    className="volume-file-control"
                    disabled
                    readOnly
                    value={form.laterReferences}
                  />
                </div>
              </div>
              <div className="volume-file-row2 last">
                <div>
                  <label
                    className="volume-file-label"
                    htmlFor="volume-file-language"
                  >
                    Language
                  </label>
                  <select
                    id="volume-file-language"
                    className="volume-file-control"
                    disabled
                    value={form.languageCode}
                  >
                    <option value="">--Select--</option>
                    {form.languageCode && (
                      <option value={form.languageCode}>{form.language}</option>
                    )}
                  </select>
                </div>
              </div>
            </fieldset>

            <div className="volume-file-center">
              <button
                type="submit"
                className="volume-file-btn"
                disabled={!hasFile || busy}
              >
                Create Volume <ArrowRightIcon fontSize="small" />
              </button>
            </div>
          </form>
        </div>
      </div>

      <VolumeFilePickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={loadFile}
        busy={busy}
        error={pickerError}
        onError={setPickerError}
      />
    </div>
  );
};

export default FilesVolume;
