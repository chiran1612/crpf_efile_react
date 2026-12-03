import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
import { Link } from "react-router-dom";
import { HINTS } from "../../../constants/messages";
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
import useVolumeFile from "../hooks/useVolumeFile";
import "./css/FilesVolume.css";

/* ---------- static UI config ---------- */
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
const pickerHeads = ["Computer No.", "File No.", "Subject", "Created On", "Action"];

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

/* ---------- Choose File dialog (presentational) ---------- */
const VolumeFilePickerDialog = ({
  open,
  error,
  rows,
  total,
  page,
  pageSize,
  search,
  loading,
  busy,
  onSearchChange,
  onPageChange,
  onPageSizeChange,
  onSelect,
  onClose,
}) => {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  return (
  <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
    <DialogTitle
      sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
    >
      Choose File
      <IconButton onClick={onClose} aria-label={t("ui.close")}>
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
        <label htmlFor="volume-file-picker-search">{t("efile.btn.search")}</label>
        <input
          id="volume-file-picker-search"
          className="volume-file-control"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <TableContainer>
        <Table size="small" className="volume-file-table">
          <TableHead>
            <TableRow>
              {pickerHeads.map((h) => (
                <TableCell key={h} className="volume-file-th">
                  {tl(h)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  {loading ? HINTS.COMMON.PROCESSING : HINTS.COMMON.NO_RECORDS_FOUND}
                </TableCell>
              </TableRow>
            )}
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell>{r.computerNumber}</TableCell>
                <TableCell>{r.fileNo}</TableCell>
                <TableCell>{r.subject}</TableCell>
                <TableCell>{r.createdOn}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    variant="contained"
                    disabled={busy}
                    onClick={() => onSelect(r)}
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
        onPageChange={(_, p) => onPageChange(p)}
        onRowsPerPageChange={(e) => onPageSizeChange(e.target.value)}
      />
    </DialogContent>
  </Dialog>
  );
};

/* ---------- Page ---------- */
const FilesVolume = () => {
  const tl = useTableLabel();
  const { t } = useAppTranslation();
  const {
    form,
    details,
    pagedHistory,
    historyCount,
    histPage,
    histSize,
    hasFile,
    busy,
    message,
    pickerOpen,
    pickerError,
    pickerRows,
    pickerTotal,
    pickerPage,
    pickerSize,
    pickerSearch,
    pickerLoading,
    setMessage,
    setHistPage,
    setPickerPage,
    setPickerSearch,
    setField,
    handleSubmit,
    openPicker,
    closePicker,
    handleSelectFile,
    changePickerSize,
    changeHistSize,
  } = useVolumeFile();

  return (
    <div className="volume-file-page">
      {/* Toolbar / breadcrumb */}
      <div className="volume-file-toolbar">
        <div className="volume-file-app-icon">
          <CreateNewFolderOutlinedIcon />
        </div>
        <span className="volume-file-breadcrumb">
          {t("efile.breadcrumb.efile")}<span className="sep">/</span>
          <span className="section">{t("ui.volume_file")}</span>
        </span>
      </div>

      {message && (
        <Alert severity={message.type} onClose={() => setMessage(null)} sx={{ mb: 1.5 }}>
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

            <div className="volume-file-history-title">{t("ui.volume_history")}</div>
            <TableContainer>
              <Table size="small" className="volume-file-table">
                <TableHead>
                  <TableRow>
                    {historyHeads.map((h) => (
                      <TableCell key={h} className="volume-file-th">
                        {tl(h)}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedHistory.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7}>{t("ui.no_records_found")}</TableCell>
                    </TableRow>
                  )}
                  {pagedHistory.map((h) => (
                    <TableRow key={h.id} hover>
                      <TableCell>{h.computerNumber}</TableCell>
                      <TableCell>{h.fileNo}</TableCell>
                      <TableCell>{h.subject}</TableCell>
                      <TableCell>{h.createdBy}</TableCell>
                      <TableCell>{h.createdOn}</TableCell>
                      <TableCell>{h.currentlyWith}</TableCell>
                      <TableCell>
                        <Link to={`/files/view/${encodeURIComponent(h.encryptedDocumentId)}`}>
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
              count={historyCount}
              page={histPage}
              rowsPerPage={histSize}
              rowsPerPageOptions={[10, 20, 50, 100]}
              onPageChange={(_, p) => setHistPage(p)}
              onRowsPerPageChange={(e) => changeHistSize(e.target.value)}
            />
          </div>
        </div>

        {/* RIGHT: cover form */}
        <div className="volume-file-cover">
          <div className="volume-file-cover-head">
            <h5>{t("app.header.govt")}</h5>
            <p>{t("app.label.crpf")}</p>
            <p>{t("ui.crpf_directorate")}</p>
          </div>
          <div className="volume-file-cover-meta">
            <span>{t("ui.nature_electronic")}</span>
            <span>{t("ui.type_sfs")}</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="volume-file-filebox">
              <label className="volume-file-label" htmlFor="volume-file-number">
                {t("efile.table.fileno")}
                <Required />
              </label>
              <div className="volume-file-input-group">
                <input
                  id="volume-file-number"
                  className="volume-file-control"
                  disabled
                  readOnly
                  placeholder={t("ui.choose_a_file")}
                  value={form.fileNumber}
                />
                <button
                  type="button"
                  className="volume-file-btn"
                  disabled={busy}
                  onClick={openPicker}
                >
                  Choose File
                </button>
              </div>
            </div>

            <fieldset className="volume-file-fieldset">
              <legend>{t("ui.subject")}</legend>
              <div className="volume-file-field">
                <label className="volume-file-label" htmlFor="volume-file-subject">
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
                  <label className="volume-file-label" htmlFor="volume-file-category">
                    {t("receipt.field.maincategory")}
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
                  <label className="volume-file-label" htmlFor="volume-file-subcategory">
                    {t("receipt.field.subcategory")}
                  </label>
                  <select
                    id="volume-file-subcategory"
                    className="volume-file-control"
                    disabled
                    value={form.subCategoryCode}
                  >
                    <option value="">--Select--</option>
                    {form.subCategoryCode && (
                      <option value={form.subCategoryCode}>{form.subCategory}</option>
                    )}
                  </select>
                </div>
              </div>
            </fieldset>

            <fieldset className="volume-file-fieldset">
              <legend>{t("ui.other_details")}</legend>
              <div className="volume-file-field">
                <label className="volume-file-label" htmlFor="volume-file-remarks">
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
                  <label className="volume-file-label" htmlFor="volume-file-prev">
                    {t("efile.label.previousreferences")}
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
                  <label className="volume-file-label" htmlFor="volume-file-later">
                    {t("efile.label.laterreferences")}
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
                  <label className="volume-file-label" htmlFor="volume-file-language">
                    {t("receipt.field.language")}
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
        error={pickerError}
        rows={pickerRows}
        total={pickerTotal}
        page={pickerPage}
        pageSize={pickerSize}
        search={pickerSearch}
        loading={pickerLoading}
        busy={busy}
        onSearchChange={setPickerSearch}
        onPageChange={setPickerPage}
        onPageSizeChange={changePickerSize}
        onSelect={handleSelectFile}
        onClose={closePicker}
      />
    </div>
  );
};

export default FilesVolume;