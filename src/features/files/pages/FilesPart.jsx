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
import FolderCopyOutlinedIcon from "@mui/icons-material/FolderCopyOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import usePartFile from "../hooks/usePartFile";
import "./css/FilesPart.css";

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

const Required = () => <span className="part-file-required"> *</span>;

const DetailList = ({ rows, details }) => (
  <div>
    {rows.map(([label, key]) => (
      <div className="part-file-detail-row" key={label}>
        <div className="part-file-detail-label">{label}</div>
        <div className="part-file-detail-value">
          {(key && details[key]) || "—"}
        </div>
      </div>
    ))}
  </div>
);

/* ---------- Choose File dialog ---------- */
const PartFilePickerDialog = ({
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
      <div className="part-file-search">
        <label htmlFor="part-file-picker-search">{t("efile.btn.search")}</label>
        <input
          id="part-file-picker-search"
          className="part-file-control"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <TableContainer>
        <Table size="small" className="part-file-table">
          <TableHead>
            <TableRow>
              {pickerHeads.map((h) => (
                <TableCell key={h} className="part-file-th">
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
const FilesPart = () => {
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
  } = usePartFile();

  return (
    <div className="part-file-page">
      <div className="part-file-toolbar">
        <div className="part-file-app-icon">
          <FolderCopyOutlinedIcon />
        </div>
        <span className="part-file-breadcrumb">
          {t("efile.breadcrumb.efile")}<span className="sep">/</span>
          <span className="section">{t("ui.part_file")}</span>
        </span>
      </div>

      {message && (
        <Alert severity={message.type} onClose={() => setMessage(null)} sx={{ mb: 1.5 }}>
          {message.text}
        </Alert>
      )}

      <div className="part-file-layout">
        <div className="part-file-panel">
          <div className="part-file-card-header">
            <DescriptionOutlinedIcon fontSize="small" /> File Details
          </div>
          <div className="part-file-card-body">
            <div className="part-file-details-grid">
              <DetailList rows={detailsLeft} details={details} />
              <DetailList rows={detailsRight} details={details} />
            </div>

            <div className="part-file-history-title">{t("ui.part_history")}</div>
            <TableContainer>
              <Table size="small" className="part-file-table">
                <TableHead>
                  <TableRow>
                    {historyHeads.map((h) => (
                      <TableCell key={h} className="part-file-th">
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

        <div className="part-file-cover">
          <div className="part-file-cover-head">
            <h5>{t("app.header.govt")}</h5>
            <p>{t("app.label.crpf")}</p>
            <p>{t("ui.crpf_directorate")}</p>
          </div>
          <div className="part-file-cover-meta">
            <span>{t("ui.nature_electronic")}</span>
            <span>{t("ui.type_sfs")}</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="part-file-filebox">
              <label className="part-file-label" htmlFor="part-file-number">
                {t("efile.table.fileno")}
                <Required />
              </label>
              <div className="part-file-input-group">
                <input
                  id="part-file-number"
                  className="part-file-control"
                  disabled
                  readOnly
                  placeholder={t("ui.choose_a_file")}
                  value={form.fileNumber}
                />
                <button
                  type="button"
                  className="part-file-btn"
                  disabled={busy}
                  onClick={openPicker}
                >
                  Choose File
                </button>
              </div>
            </div>

            <fieldset className="part-file-fieldset">
              <legend>{t("ui.subject")}</legend>
              <div className="part-file-field">
                <label className="part-file-label" htmlFor="part-file-subject">
                  Description
                  <Required />
                </label>
                <textarea
                  id="part-file-subject"
                  className="part-file-control"
                  rows={2}
                  required
                  disabled={!hasFile}
                  value={form.subject}
                  onChange={setField("subject")}
                />
              </div>
              <div className="part-file-row2 last">
                <div>
                  <label className="part-file-label" htmlFor="part-file-category">
                    {t("receipt.field.maincategory")}
                  </label>
                  <select
                    id="part-file-category"
                    className="part-file-control"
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
                  <label className="part-file-label" htmlFor="part-file-subcategory">
                    {t("receipt.field.subcategory")}
                  </label>
                  <select
                    id="part-file-subcategory"
                    className="part-file-control"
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

            <fieldset className="part-file-fieldset">
              <legend>{t("ui.other_details")}</legend>
              <div className="part-file-field">
                <label className="part-file-label" htmlFor="part-file-remarks">
                  Remarks
                </label>
                <textarea
                  id="part-file-remarks"
                  className="part-file-control"
                  rows={2}
                  disabled={!hasFile}
                  value={form.remarks}
                  onChange={setField("remarks")}
                />
              </div>
              <div className="part-file-row2">
                <div>
                  <label className="part-file-label" htmlFor="part-file-prev">
                    {t("efile.label.previousreferences")}
                  </label>
                  <input
                    id="part-file-prev"
                    className="part-file-control"
                    disabled
                    readOnly
                    value={form.previousReferences}
                  />
                </div>
                <div>
                  <label className="part-file-label" htmlFor="part-file-later">
                    {t("efile.label.laterreferences")}
                  </label>
                  <input
                    id="part-file-later"
                    className="part-file-control"
                    disabled
                    readOnly
                    value={form.laterReferences}
                  />
                </div>
              </div>
              <div className="part-file-row2 last">
                <div>
                  <label className="part-file-label" htmlFor="part-file-language">
                    {t("receipt.field.language")}
                  </label>
                  <select
                    id="part-file-language"
                    className="part-file-control"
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

            <div className="part-file-center">
              <button
                type="submit"
                className="part-file-btn"
                disabled={!hasFile || busy}
              >
                Create Part <ArrowRightIcon fontSize="small" />
              </button>
            </div>
          </form>
        </div>
      </div>

      <PartFilePickerDialog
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

export default FilesPart;