import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { HINTS } from "../../../constants/messages";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Snackbar,
  TextField,
} from "@mui/material";
import AppInput from "../../../components/common/AppInput";
import AppSelect from "../../../components/common/AppSelect";
import AppButton from "../../../components/common/AppButton";
import { FormField } from "../../../components/form";
import useAdvanceSearch from "../hooks/useAdvanceSearch";
import "./AdvanceSearch.css";

/* ---------- static UI config ---------- */
const PAGE_SIZES = [10, 20, 50];

const ORIGIN_OPTIONS = [
  { label: "All", value: "" },
  { label: "Internal", value: "0" },
  { label: "External", value: "1" },
];

const SearchPagination = ({ page, pageSize, total, onChange }) => {
  const { t } = useAppTranslation();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return (
    <div className="advance-pagination" data-component="advance-pagination">
      <span className="pagination-info">
        Showing {start} to {end} of {total} entries
      </span>

      <div className="pagination-controls">
        <button type="button" disabled={page === 1} onClick={() => onChange(1)} aria-label={t("ui.first_page")}>
          «
        </button>
        <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label={t("ui.previous_page")}>
          ‹
        </button>
        <span className="page-number">{page}</span>
        <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label={t("ui.next_page")}>
          ›
        </button>
        <button type="button" disabled={page >= totalPages} onClick={() => onChange(totalPages)} aria-label={t("ui.last_page")}>
          »
        </button>
      </div>
    </div>
  );
};

const AdvanceSearch = () => {
  const { t } = useAppTranslation();
  const {
    activeTab,
    setActiveTab,
    alert,
    closeAlert,
    file,
    receipt,
    pullUp,
    openReceipt,
    openFile,
  } = useAdvanceSearch();

  return (
    <div className="advance-search-page app-page" data-page="advance-search">
      {/* PAGE HEADER */}
      <div className="advance-search-header">
        <div className="advance-title-area">
          <div className="advance-title-icon">⌕</div>
          <div className="advance-breadcrumb">
            {t("efile.breadcrumb.efile")} <span>/</span> <strong>{t("advancesearch")}</strong>
          </div>
        </div>
      </div>

      <div className="advance-search-card">
        {/* TABS */}
        <div className="advance-tabs" role="tablist" aria-label={t("ui.search_category")}>
          {["file", "receipt"].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`advance-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "file" ? "▣ File" : "▤ Receipt"}
            </button>
          ))}
        </div>

        {activeTab === "file" ? (
          <section className="advance-section" data-section="file-search">
            {/* FILE SEARCH */}
            <div className="section-top">
              <div>
                <h3>{t("ui.file_search")}</h3>
                <p>{t("ui.search_files_using_the_available_details")}</p>
              </div>
              <div className="result-count">
                {file.isLoading ? "Searching..." : `${file.total} Results`}
              </div>
            </div>

            <form className="search-panel" onSubmit={file.handleSubmit}>
              <FormField name="file-comp-no" label={t("efile.table.compno")}>
                <AppInput
                  name="file-comp-no"
                  value={file.search.compNo}
                  placeholder={t("ui.enter_comp_no")}
                  onChange={(value) => file.updateField("compNo", value)}
                />
              </FormField>

              <FormField name="file-no" label={t("efile.table.fileno")}>
                <AppInput
                  name="file-no"
                  value={file.search.fileNo}
                  placeholder={t("ui.enter_file_no")}
                  onChange={(value) => file.updateField("fileNo", value)}
                />
              </FormField>

              <FormField name="file-subject" label={t("ui.subject")}>
                <AppInput
                  name="file-subject"
                  value={file.search.subject}
                  placeholder={t("ui.enter_subject")}
                  onChange={(value) => file.updateField("subject", value)}
                />
              </FormField>

              <div className="search-buttons">
                <AppButton type="submit" variant="contained" disabled={file.isLoading}>
                  {file.isLoading ? "Searching..." : "Search"}
                </AppButton>
                <AppButton type="button" variant="outlined" onClick={file.reset}>
                  Clear
                </AppButton>
              </div>
            </form>

            {file.error ? (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" size="small" onClick={file.retry}>
                    {t("efile.note.pagination.retry")}
                  </Button>
                }
                sx={{ mb: 1.5 }}
              >
                {file.error}
              </Alert>
            ) : null}

            {/* PULL UP */}
            <div className="advance-file-actions" data-component="file-actions">
              <AppButton
                type="button"
                variant="text"
                disabled={pullUp.isValidating}
                onClick={pullUp.handlePullUp}
                className="advance-pull-up-button"
                componentName="advance-pull-up-button"
              >
                {pullUp.isValidating ? "Checking Pull Up..." : "Pull Up"}
              </AppButton>
            </div>

            {/* FILE RECORDS TABLE */}
            <div className="advance-table-card">
              <div className="table-card-header">
                <div>
                  <h3>{t("ui.file_records")}</h3>
                  <span>{t("ui.search_results")}</span>
                </div>

                <select
                  aria-label={t("ui.file_rows_per_page")}
                  value={file.pageSize}
                  onChange={(event) => file.changePageSize(event.target.value)}
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size} entries
                    </option>
                  ))}
                </select>
              </div>

              <div className="advance-table-wrapper">
                <table className="advance-table">
                  <thead>
                    <tr>
                      <th className="select-col">{t("ui.select")}</th>
                      <th>{t("efile.table.action")}</th>
                      <th>{t("efile.field.filetype")}</th>
                      <th>{t("efile.table.compno")}</th>
                      <th>{t("efile.table.fileno")}</th>
                      <th>{t("ui.subject")}</th>
                      <th>{t("ui.location")}</th>
                      <th>{t("efile.table.senton")}</th>
                      <th>{t("efile.label.currentlywith")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {file.isLoading ? (
                      <tr>
                        <td colSpan={9} className="empty-table">
                          <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                            <CircularProgress size={16} />
                            <span>{t("ui.searching_files")}</span>
                          </Box>
                        </td>
                      </tr>
                    ) : file.pageRows.length > 0 ? (
                      file.pageRows.map((row) => (
                        <tr
                          key={row.id}
                          className={file.selectedId === row.id ? "advance-selected-row" : ""}
                        >
                          <td>
                            <input
                              type="radio"
                              name="advance-file-selection"
                              aria-label={`Select file ${row.fileNo}`}
                              checked={file.selectedId === row.id}
                              onChange={() => file.setSelectedId(row.id)}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="view-btn"
                              title={t("ui.view_file_2")}
                              onClick={()=>openFile(row)}
                            >
                              View
                            </button>
                          </td>
                          <td>
                            <span className={`file-type file-type-${(row.fileType || "e").toLowerCase()}`}>
                              {row.fileType || "—"}
                            </span>
                          </td>
                          <td>{row.compNo || "—"}</td>
                          <td>{row.documentId || row.fileNo || "—"}</td>
                          <td>{row.subject || "—"}</td>
                          <td>{row.location || "—"}</td>
                          <td>{row.sentOn || "—"}</td>
                          <td>{row.currentlyWith || "—"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="empty-table">
                          {file.hasSearched
                            ? HINTS.SEARCH.NO_RECORDS
                            : HINTS.SEARCH.FILE_PROMPT}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <SearchPagination
                page={file.page}
                pageSize={file.pageSize}
                total={file.total}
                onChange={file.setPage}
              />
            </div>
          </section>
        ) : (
          <section className="advance-section" data-section="receipt-search">
            {/* RECEIPT SEARCH */}
            <div className="section-top">
              <div>
                <h3>{t("ui.receipt_search")}</h3>
                <p>{t("ui.search_receipts_using_the_available_details")}</p>
              </div>
              <div className="result-count">
                {receipt.isLoading ? "Searching..." : `${receipt.total} Results`}
              </div>
            </div>

            <form className="search-panel receipt-search-panel" onSubmit={receipt.handleSubmit}>
              <FormField name="receipt-comp-no" label={t("efile.table.compno")}>
                <AppInput
                  name="receipt-comp-no"
                  value={receipt.search.compNo}
                  placeholder={t("ui.enter_comp_no")}
                  onChange={(value) => receipt.updateField("compNo", value)}
                />
              </FormField>

              <FormField name="receipt-no" label={t("efile.table.receiptno")}>
                <AppInput
                  name="receipt-no"
                  value={receipt.search.receiptNo}
                  placeholder={t("ui.enter_receipt_no")}
                  onChange={(value) => receipt.updateField("receiptNo", value)}
                />
              </FormField>

              <FormField name="receipt-subject" label={t("ui.subject")}>
                <AppInput
                  name="receipt-subject"
                  value={receipt.search.subject}
                  placeholder={t("ui.enter_subject")}
                  onChange={(value) => receipt.updateField("subject", value)}
                />
              </FormField>

              <FormField name="receipt-origin" label={t("ui.origin")}>
                <AppSelect
                  name="receipt-origin"
                  value={receipt.search.origin}
                  showEmptyOption={false}
                  options={ORIGIN_OPTIONS}
                  onChange={(value) => receipt.updateField("origin", value)}
                />
              </FormField>

              <div className="include-closed-box">
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={receipt.search.includeClosed}
                      onChange={(_, checked) => receipt.updateField("includeClosed", checked)}
                    />
                  }
                  label={t("ui.include_closed")}
                />
              </div>

              <div className="search-buttons">
                <AppButton type="submit" variant="contained" disabled={receipt.isLoading}>
                  {receipt.isLoading ? "Searching..." : "Search Receipt"}
                </AppButton>
                <AppButton type="button" variant="outlined" onClick={receipt.reset}>
                  Clear
                </AppButton>
              </div>
            </form>

            {receipt.error ? (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" size="small" onClick={receipt.retry}>
                    {t("efile.note.pagination.retry")}
                  </Button>
                }
                sx={{ mb: 1.5 }}
              >
                {receipt.error}
              </Alert>
            ) : null}

            {/* RECEIPT RECORDS TABLE */}
            <div className="advance-table-card">
              <div className="table-card-header">
                <div>
                  <h3>{t("ui.receipt_records")}</h3>
                  <span>{t("ui.search_results")}</span>
                </div>

                <select
                  aria-label={t("ui.receipt_rows_per_page")}
                  value={receipt.pageSize}
                  onChange={(event) => receipt.changePageSize(event.target.value)}
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size} entries
                    </option>
                  ))}
                </select>
              </div>

              <div className="advance-table-wrapper">
                <table className="advance-table receipt-table">
                  <thead>
                    <tr>
                      <th className="select-col">{t("ui.select")}</th>
                      <th>{t("efile.table.actions")}</th>
                      <th>{t("efile.table.compno")}</th>
                      <th>{t("efile.table.receiptno")}</th>
                      <th>{t("ui.subject")}</th>
                      <th>{t("ui.location")}</th>
                      <th>{t("efile.table.sender")}</th>
                      <th>{t("ui.section")}</th>
                      <th>{t("efile.table.senton")}</th>
                      <th>{t("ui.forwarding_remark")}</th>
                      <th>{t("efile.label.currentlywith")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {receipt.isLoading ? (
                      <tr>
                        <td colSpan={11} className="empty-table">
                          <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                            <CircularProgress size={16} />
                            <span>{t("ui.searching_receipts")}</span>
                          </Box>
                        </td>
                      </tr>
                    ) : receipt.rows.length > 0 ? (
                      receipt.rows.map((row) => (
                        <tr
                          key={row.id}
                          className={receipt.selectedId === row.id ? "advance-selected-row" : ""}
                        >
                          <td>
                            <input
                              type="radio"
                              name="advance-receipt-selection"
                              aria-label={`Select receipt ${row.receiptNo}`}
                              checked={receipt.selectedId === row.id}
                              onChange={() => receipt.setSelectedId(row.id)}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="view-btn"
                              disabled={!row.viewable}
                              title={row.viewable ? t("ui.view_receipt") : HINTS.SEARCH.RECEIPT_ID_UNAVAILABLE}
                              onClick={() => openReceipt(row)}
                            >
                              View
                            </button>
                          </td>
                          <td>{row.compNo || "—"}</td>
                          <td>
                            {row.viewable ? (
                              <button
                                type="button"
                                className="link-text advance-link-button"
                                onClick={() => openReceipt(row)}
                              >
                                {row.receiptNo}
                              </button>
                            ) : (
                              row.receiptNo || "—"
                            )}
                          </td>
                          <td>{row.subject || "—"}</td>
                          <td>{row.location || "—"}</td>
                          <td>{row.sender || "—"}</td>
                          <td>{row.section || "—"}</td>
                          <td>{row.sentOn || "—"}</td>
                          <td>{row.forwardingRemark || "—"}</td>
                          <td>{row.currentlyWith || "—"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={11} className="empty-table">
                          {receipt.hasSearched
                            ? HINTS.SEARCH.NO_RECORDS
                            : HINTS.SEARCH.RECEIPT_PROMPT}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <SearchPagination
                page={receipt.page}
                pageSize={receipt.pageSize}
                total={receipt.total}
                onChange={receipt.setPage}
              />
            </div>
          </section>
        )}
      </div>

      {/* PULL FILE DIALOG */}
      <Dialog open={pullUp.isOpen} onClose={pullUp.closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{t("ui.pull_up_file")}</DialogTitle>
        <DialogContent>
          {pullUp.error ? (
            <Alert severity="error" sx={{ mb: 1.5 }}>
              {pullUp.error}
            </Alert>
          ) : null}
          <Box sx={{ mb: 1.5, fontSize: "0.85rem", color: "text.secondary" }}>
            Pulling file <strong>{pullUp.target?.fileLabel}</strong> ({pullUp.target?.subject}) to
            your post.
          </Box>
          <TextField
            fullWidth
            multiline
            rows={3}
            label={t("ui.remarks_3")}
            placeholder={t("ui.enter_pull_up_remarks")}
            disabled={pullUp.isPulling}
            value={pullUp.remarks}
            onChange={(event) => pullUp.changeRemarks(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={pullUp.closeDialog} disabled={pullUp.isPulling}>
            {t("efile.btn.cancel")}
          </Button>
          <Button
            variant="contained"
            disabled={pullUp.isPulling}
            startIcon={pullUp.isPulling ? <CircularProgress size={14} color="inherit" /> : null}
            onClick={pullUp.confirm}
          >
            {pullUp.isPulling ? "Pulling..." : "Pull File"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* PULL UP / VALIDATION ALERT */}
      <Snackbar
        open={Boolean(alert)}
        autoHideDuration={5000}
        onClose={closeAlert}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={alert?.severity ?? "info"}
          variant="filled"
          onClose={closeAlert}
          sx={{ width: "100%" }}
        >
          {alert?.message ?? ""}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default AdvanceSearch;