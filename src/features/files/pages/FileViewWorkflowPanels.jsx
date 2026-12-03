import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { ERRORS, HINTS } from "../../../constants/messages";
import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { linkFilesToFile, readLinkCandidates } from "../store/fileWorkflow";
import { parkFile, unparkFile, getErrorMessage } from "../../../api/filesParkApi";

import "./css/FileViewWorkflowPanels.css";
const text = (value) => String(value ?? "").trim() || "—";
const dateTime = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? text(value)
    : date.toLocaleString("en-IN");
};
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
function SectionHeading({ section, onBack, fileNo, children }) {
  const { t } = useAppTranslation();
  return (
    <header className="fvw-section-heading">
      <div className="fvw-section-identity">
        <span className="fvw-section-icon" aria-hidden="true">
          ▣
        </span>
        <div className="fvw-section-labels">
          <div className="fvw-breadcrumb">
            <span>{t("efile.breadcrumb.efile")}</span>
            <span>/</span>
            <span>{t("ui.view")}</span>
          </div>
          <div className="fvw-section-title-line">
            <h1>{section}</h1>
            {fileNo && (
              <span className="fvw-file-number" title={fileNo}>
                {fileNo}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="fvw-section-actions">
        {children}
        <button type="button" className="fvw-back-button" onClick={onBack}>
          ← Back
        </button>
      </div>
    </header>
  );
}
export function FileDetailsSection({ file, fileId, onBack }) {
  const fields = [
    {
      label: "File Type",
      value:
        file?.fileType === "D"
          ? "Data Form File"
          : file?.fileType === "E"
            ? "Ordinary File"
            : "—",
    },
    { label: "File No.", value: file?.fileNo || fileId },
    { label: "Language", value: file?.language },
    { label: "Main Category", value: file?.mainCategory },
    { label: "Sub Category", value: file?.subCategory },
    { label: "Remarks", value: file?.remarks },
    { label: "Subject", value: file?.subject || file?.subCategory },
    { label: "Previous References", value: file?.previousReferences },
    { label: "Later References", value: file?.laterReferences },
  ];
  return (
    <div className="fvw-section-page" data-component="file-details-page">
      <section className="fvw-meta-card">
        <SectionHeading section="File Details" onBack={onBack} />
        <div className="fvw-meta-grid">
          {fields.map((field) => (
            <div className="fvw-meta-field" key={field.label}>
              <span>{field.label}</span>
              <strong>{text(field.value)}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
export function FileMovementSection({
  fileNo,
  sentBy,
  movements,
  events,
  onBack,
}) {
  const { t } = useAppTranslation();
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const rows = useMemo(
    () =>
      [
        ...movements.map((m) => ({
          id: m.id,
          sentBy: sentBy || "—",
          sentOn: m.date,
          sentTo: m.recipient || "—",
          action:
            m.diaryAction ||
            {
              send: "Sent",
              pullback: "Pulled Back",
              close: "Closed",
              receipt: "Put in Receipt",
            }[m.action] ||
            m.action,
          remarks: m.remarks || "—",
          movementType: m.action,
        })),
        ...events.map((e) => ({
          id: e.id,
          sentBy: sentBy || "—",
          sentOn: e.date,
          sentTo: e.recipient || "—",
          action:
            {
              park: "Parked",
              unpark: "Unparked",
              link: "Linked Files",
              unlink: "Unlinked File",
            }[e.action] || e.action,
          remarks: e.remarks || "—",
          movementType: e.action,
        })),
      ].sort((a, b) => b.sentOn.localeCompare(a.sentOn)),
    [movements, events, sentBy],
  );
  const filtered = rows.filter((row) =>
    Object.values(row).some((value) =>
      String(value).toLowerCase().includes(search.toLowerCase()),
    ),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice(
    Math.min(page, pages - 1) * pageSize,
    (Math.min(page, pages - 1) + 1) * pageSize,
  );
  return (
    <div className="fvw-section-page" data-component="file-movement-page">
      <section className="fvw-movement-card">
        <SectionHeading
          section="Movement History"
          fileNo={fileNo}
          onBack={onBack}
        >
          <label className="fvw-heading-search">
            <span className="fvw-search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              aria-label={t("ui.search_movement")}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder={t("ui.search_movement")}
            />
          </label>
        </SectionHeading>
        <div className="fvw-table-tools">
          <span className="fvw-record-count">
            {filtered.length} record(s) found
          </span>
          <label className="fvw-page-size">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
            >
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>{" "}
            entries per page
          </label>
        </div>
        <div className="fvw-table-scroll">
          <table className="fvw-table">
            <thead>
              <tr>
                <th>{t("efile.table.sentby")}</th>
                <th>{t("efile.table.senton")}</th>
                <th>{t("efile.table.sentto")}</th>
                <th>{t("efile.table.action")}</th>
                <th>{t("ui.remarks")}</th>
                <th>{t("efile.table.movementtype")}</th>
              </tr>
            </thead>
            <tbody>
              {visible.length ? (
                visible.map((row) => (
                  <tr key={row.id}>
                    <td>{row.sentBy}</td>
                    <td>{dateTime(row.sentOn)}</td>
                    <td>{row.sentTo}</td>
                    <td>{row.action}</td>
                    <td>{row.remarks}</td>
                    <td>{row.movementType}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="fvw-table-empty">
                    {HINTS.FILE_VIEW.NO_MOVEMENT_RECORDS}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="fvw-pagination">
          <span>
            Showing{" "}
            {filtered.length ? Math.min(page, pages - 1) * pageSize + 1 : 0} to{" "}
            {Math.min(
              (Math.min(page, pages - 1) + 1) * pageSize,
              filtered.length,
            )}{" "}
            of {filtered.length} entries
          </span>
          <div>
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              ‹
            </button>
            <span>
              {Math.min(page, pages - 1) + 1} / {pages}
            </span>
            <button
              type="button"
              disabled={page >= pages - 1}
              onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            >
              ›
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
export function FileLinkDialog({ open, fileId, onClose, onLinked }) {
  const { t } = useAppTranslation();
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("all");
  const [selected, setSelected] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const candidates = useMemo(() => readLinkCandidates(fileId), [fileId, open]);
  const years = useMemo(
    () =>
      [
        ...new Set(
          candidates
            .map((row) => row.year)
            .filter((value) => /^\d{4}$/.test(value)),
        ),
      ]
        .sort()
        .reverse(),
    [candidates],
  );
  useEffect(() => {
    if (open) {
      setSearch("");
      setYear("all");
      setSelected([]);
      setRemarks("");
      setPage(0);
      setError("");
    }
  }, [open, fileId]);
  const filtered = candidates.filter(
    (row) =>
      (year === "all" || row.year === year) &&
      `${row.subject} ${row.fileNo} ${row.compNo}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const visible = filtered.slice(
    safePage * pageSize,
    (safePage + 1) * pageSize,
  );
  const visibleIds = visible.map((row) => row.id);
  const allSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
  const toggle = (id) =>
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  const toggleAll = () =>
    setSelected((current) =>
      allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    );
  const submit = () => {
    if (!selected.length) {
      setError(ERRORS.FILE.SELECT_AT_LEAST_ONE);
      return;
    }
    if (!remarks.trim()) {
      setError(ERRORS.COMMON.REMARKS_REQUIRED);
      return;
    }
    try {
      const chosen = candidates
        .filter((row) => selected.includes(row.id))
        .map((row) => ({
          id: "",
          targetId: row.id,
          nature: row.nature,
          compNo: row.compNo,
          fileNo: row.fileNo,
          subject: row.subject,
          linkedBy: "Current Desk",
          linkedOn: "",
          remarks: "",
        }));
      const count = linkFilesToFile(fileId, chosen, remarks);
      if (!count) {
        setError(ERRORS.FILE_VIEW.FILES_ALREADY_LINKED);
        return;
      }
      onLinked(count);
    } catch (e) {
      setError(e instanceof Error ? e.message : ERRORS.FILE_VIEW.UNABLE_TO_LINK_FILES);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="fvw-link-title"
      className="fvw-dialog"
    >
      <DialogTitle id="fvw-link-title" className="fvw-dialog-title">
        Select File(s) to Link
      </DialogTitle>
      <DialogContent dividers>
        <div className="fvw-link-tools">
          <label>
            Year{" "}
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">{t("ui.all_years_2")}</option>
              {years.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <input
            aria-label={t("ui.search_by_subject_or_file_no")}
            placeholder={t("ui.search_by_subject_file_no")}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="fvw-table-scroll">
          <table className="fvw-table fvw-link-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label={t("ui.select_all_on_page")}
                    checked={allSelected}
                    onChange={toggleAll}
                  />
                </th>
                <th>{t("ui.nature")}</th>
                <th>{t("efile.table.compno")}</th>
                <th>{t("efile.table.fileno")}</th>
                <th>{t("ui.subject")}</th>
              </tr>
            </thead>
            <tbody>
              {visible.length ? (
                visible.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${row.fileNo}`}
                        checked={selected.includes(row.id)}
                        onChange={() => toggle(row.id)}
                      />
                    </td>
                    <td>{row.nature}</td>
                    <td>{row.compNo}</td>
                    <td>{row.fileNo}</td>
                    <td>{row.subject}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="fvw-table-empty">
                    {HINTS.FILE_VIEW.NO_AVAILABLE_FILES}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="fvw-pagination">
          <span>
            Showing {filtered.length ? safePage * pageSize + 1 : 0} to{" "}
            {Math.min((safePage + 1) * pageSize, filtered.length)} of{" "}
            {filtered.length} entries
          </span>
          <div>
            <select
              aria-label={t("ui.entries_per_page")}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(0);
              }}
            >
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
            <button
              type="button"
              disabled={!safePage}
              onClick={() => setPage((p) => p - 1)}
            >
              ‹
            </button>
            <span>
              {safePage + 1} / {pages}
            </span>
            <button
              type="button"
              disabled={safePage >= pages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              ›
            </button>
          </div>
        </div>
        <label className="fvw-form-label">
          <span className="fvw-label-title">
            Remarks <span className="fvw-required">*</span>
          </span>
          <textarea
            maxLength={1000}
            rows={3}
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              setError("");
            }}
            placeholder={t("efile.placeholder.remarks")}
          />
        </label>
        <small className="fvw-character-count">
          {HINTS.COMMON.CHARS_LEFT(1000 - remarks.length)}
        </small>
        {error && (
          <p role="alert" className="fvw-error">
            {error}
          </p>
        )}
      </DialogContent>
      <DialogActions className="fvw-dialog-actions">
        <span>{selected.length} selected</span>
        <Button onClick={onClose}>{t("efile.btn.cancel")}</Button>
        <Button
          variant="contained"
          disabled={!selected.length || !remarks.trim()}
          onClick={submit}
        >
          🔗 Link
        </Button>
      </DialogActions>
    </Dialog>
  );
}
export function FileParkDialog({
  open,
    documentId,
    encryptedDocumentId,
    fileNo,
    subject,
    compNo,
    parked,
    onClose,
    onChanged
}) {
  const { t } = useAppTranslation();
  const [dueDate, setDueDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (open) {
      setDueDate("");
      setRemarks("");
      setError("");
    }
  }, [open]);
  // const submit = () => {
  //   try {
  //     if (parked) {
  //       unparkFileInView(fileId);
  //       onChanged("File unparked successfully.");
  //     }
  //     else {
  //       if (!dueDate || dueDate < today()) {
  //         setError("Please select today or a future parking due date.");
  //         return;
  //       }
  //       if (!remarks.trim()) {
  //         setError("Parking remark is required.");
  //         return;
  //       }
  //       parkFileInView(fileId, fileNo, dueDate, remarks);
  //       onChanged("File parked successfully.");
  //     }
  //   }
  //   catch (e) {
  //     setError(e instanceof Error ? e.message : "Unable to update parking.");
  //   }
  // };

  
  const submit = async () => {
    try {
      setError("");

      if (parked) {
        if (!remarks.trim()) {                                   
          setError(ERRORS.COMMON.REMARKS_REQUIRED);                     
          return;                                                
        }                                                        
        setLoading(true);
        await unparkFile(encryptedDocumentId, remarks.trim());  
        onChanged(HINTS.FILE_VIEW.UNPARK_FILE_SUCCESS);
        return;
      }

      if (!documentId) {
        setError(ERRORS.COMMON.ORIGINAL_DOC_ID_MISSING);
        return;
      }
      if (!dueDate || dueDate < today()) {
        setError(ERRORS.FILE_VIEW.PARKING_FUTURE_DATE_REQUIRED);
        return;
      }
      if (!remarks.trim()) {
        setError(ERRORS.FILE_VIEW.PARKING_REMARK_REQUIRED);
        return;
      }

      setLoading(true);
      await parkFile(documentId, dueDate.split("-").reverse().join("/"), remarks.trim());
      onChanged(HINTS.FILE_VIEW.PARK_SUCCESS);
    } catch (e) {
      console.error("Parking operation failed:", e);
      setError(getErrorMessage(e, ERRORS.FILE_VIEW.PARKING_UPDATE_FAILED));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="fvw-park-title"
      className="fvw-dialog"
    >
      <DialogTitle id="fvw-park-title" className="fvw-dialog-title">
        {parked ? "Unpark File Confirmation" : "Parking Confirmation"}
      </DialogTitle>
      <DialogContent dividers>
        <p>
          {parked
            ? HINTS.FILE.UNPARK_CONFIRM_SINGLE
            : HINTS.FILE_VIEW.PARK_CONFIRM}
        </p>
        <div className="fvw-table-scroll">
          <table className="fvw-table">
            <thead>
              <tr>
                <th>{t("efile.table.compno")}</th>
                <th>{t("efile.table.fileno")}</th>
                <th>{t("ui.subject")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{text(compNo)}</td>
                <td>{fileNo}</td>
                <td>{text(subject)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {!parked && (
          <label className="fvw-form-label">
            <span className="fvw-label-title">
              {t("efile.field.parkingduedate")} <span className="fvw-required">*</span>
            </span>
            <input
              type="date"
              min={today()}
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setError("");
              }}
            />
          </label>
        )}
        <label className="fvw-form-label">
          <span className="fvw-label-title">
            {parked ? "Remarks" : "Parking Remark"}{" "}
            <span className="fvw-required">*</span>
          </span>
          <textarea
            rows={3}
            maxLength={1000}
            placeholder={parked ? "Enter remark..." : "Enter remarks here..."}
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              setError("");
            }}
          />
        </label>
        {error && (
          <p className="fvw-error" role="alert">
            {error}
          </p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("ui.close")}</Button>
        <Button
          variant="contained"
          onClick={submit}
          disabled={
            loading ||
            !remarks.trim() ||
            (!parked && !dueDate)
          }
        >
          {loading ? HINTS.COMMON.PROCESSING : parked ? "Unpark" : "OK"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
               
