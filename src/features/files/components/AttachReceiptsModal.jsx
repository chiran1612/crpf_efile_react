import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserContext } from "../../../api/httpClient";
import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useRef, useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { Alert, Button, Chip, CircularProgress, Dialog, IconButton, MenuItem, Select, TextField } from "@mui/material";
import { CalendarMonthOutlined, CheckCircleRounded, CloseRounded, FileOpenOutlined, PictureAsPdfOutlined, ReceiptLongOutlined, SearchRounded } from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { viewFileApi } from "../api/file_view";
import { extractApiErrorMessage, getLinkReceiptCandidatesApi, putReceiptsInFileApi } from "../../receipts/api/receiptApi";
import useDebouncedValue from "../../receipts/hooks/useDebouncedValue";
import "./AttachReceiptsModal.css";

const EMPTY_RECEIPTS = [];
const currentYear = new Date().getFullYear();
const years = Array.from({ length: Math.max(0, currentYear - 1950 + 1) }, (_, index) => String(currentYear - index));
const DEFAULT_SORT = { id: null, descending: true };
const MAX_REMARKS_LENGTH = 2000;
const REMARK_FIELDS = [{
  name: "remarks",
  label: "Remarks",
  type: "textarea",
  minRows: 2,
  required: true,
  placeholder: HINTS.FILE_VIEW.ATTACH_REMARKS_PLACEHOLDER,
  validate: value => {
    // Ignore surrounding spaces when validating remarks.
    const remarks = String(value).trim();
    // Reject a value made entirely of whitespace.
    if (!remarks) return ERRORS.COMMON.REMARKS_REQUIRED;
    // Apply the same 2,000-character limit as the attachment endpoint.
    if (remarks.length > MAX_REMARKS_LENGTH) return ERRORS.RECEIPT.PUT_IN_FILE_REMARKS_MAX_LEN;
  },
}];

export default function AttachReceiptsModal({ open, targetFile, onClose, onAttached }) {
  // Render only when the caller opens the dialog with a usable target ID.
  if (!open || !targetFile?.encryptedDocumentId) return null;

  // A new dialog session starts with fresh filters, selection, and remarks.
  return <AttachReceiptsSession key={targetFile.encryptedDocumentId}
    targetFile={targetFile} onClose={onClose} onAttached={onAttached} />;
}

function AttachReceiptsSession({ targetFile, onClose, onAttached }) {
  // Use the encrypted ID for requests and the readable number for the dialog label.
  const { encryptedDocumentId, fileNo } = targetFile;
  const { t } = useAppTranslation();
  const submitting = useRef(false);
  // Start on the current year, like the JSP picker.
  const [year, setYear] = useState(String(currentYear));
  // Store input immediately so the search box tracks what the user types.
  const [query, setQuery] = useState("");
  // Wait until typing pauses before using the search in the API request.
  const search = useDebouncedValue(query.trim());
  // The UI counts pages from 1. The API client converts this to a row offset.
  const [page, setPage] = useState(1);
  // Load ten rows on the first page.
  const [pageSize, setPageSize] = useState(10);
  // Use the backend default descending order until a column is chosen.
  const [sort, setSort] = useState(DEFAULT_SORT);
  // Keep checked receipt rows by raw ID across pages and filters.
  const [selectedById, setSelectedById] = useState(new Map());
  // Track the receipt shown in the preview panel.
  const [activeId, setActiveId] = useState(null);
  const [error, setError] = useState("");
  // Keep cached results scoped to the current user, post, and delegation context.
  const { empSeqNo, posts, delegated } = getUserContext();
  const queryClient = useQueryClient();
  // Use this shared prefix to invalidate all cached receipt pages for this context after a save.
  const candidateQueryKey = ["link-receipt-candidates", empSeqNo, posts, delegated];

  // Chunk 2: The candidate request depends on the target file's category and subcategory.
  const metadataQuery = useQuery({
    // Cache file metadata separately for each user context and target file.
    queryKey: ["receipt-target-metadata", empSeqNo, posts, delegated, encryptedDocumentId],
    // Reuse metadata as fresh for one minute.
    staleTime: 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      // Load the target metadata using its encrypted ID and the query cancellation signal.
      const response = await viewFileApi(encryptedDocumentId, signal);
      // Read the section of the response that contains the two category codes.
      const metadata = response?.data?.fileMetaDataView;
      // Stop here if the file metadata is missing so the receipt query stays disabled.
      if (!metadata) throw new Error(ERRORS.FILE.FILE_METADATA_MISSING_ERROR);

      return {
        // Pass the category when available.
        fileCategory: metadata.categoryCode ?? null,
        // Pass the subcategory when available.
        fileSubCategory: metadata.subCategoryCode ?? null,
      };
    },
  });

  // Read the category codes from the first query before constructing the second request.
  const categories = metadataQuery.data;
  // Chunk 3: Each filter, page, and sort combination fetches its own server page.
  const pageRequest = { year, search, page, pageSize, sort };
  // Detect when the text box has a newer value than the debounced search.
  const searchPending = search !== query.trim();
  const candidatesQuery = useQuery({
    // Eligibility depends on the current post and target categories. Separate keys keep results scoped to the target.
    queryKey: [...candidateQueryKey, encryptedDocumentId, categories, pageRequest],
    // Wait for file metadata and a settled search before requesting eligible receipts.
    enabled: metadataQuery.isSuccess && !searchPending,
    retry: false,
    // Send the category codes and table options together to the candidate endpoint.
    queryFn: ({ signal }) => getLinkReceiptCandidatesApi({ ...categories, ...pageRequest, signal }),
  });

  // Point Retry at the metadata query if it failed, otherwise use the candidate query.
  const failedQuery = metadataQuery.isError ? metadataQuery : candidatesQuery;
  const cause = failedQuery.error;
  const loadError = cause?.response?.data?.message || cause?.message ||
    (failedQuery.isError ? ERRORS.FILE_VIEW.ATTACH_CANDIDATES_LOAD_FAILED : null);
  const isLoadingReceipts = !metadataQuery.isError &&
    (searchPending || (!loadError && (metadataQuery.isPending || candidatesQuery.isPending)));
  // Display only the server page associated with the current query.
  const rows = candidatesQuery.data?.rows ?? EMPTY_RECEIPTS;
  // Use the server count to calculate pagination.
  const total = candidatesQuery.data?.total ?? 0;

  // Keep the selected row data even when the server returns a different page.
  // Read stored row details for the selected list.
  const selected = Array.from(selectedById.values());
  // Read the IDs separately for the table checkboxes and the save payload.
  const selectedIds = Array.from(selectedById.keys());
  const active = rows.find(row => row.id === activeId) ?? selectedById.get(activeId) ?? selected[0] ?? null;
  const changeSelection = (ids) => {
    // Look up checked IDs quickly while updating the selection.
    const checked = new Set(ids);
    setSelectedById(previous => {
      // Keep selections from previous pages if their IDs are still checked.
      const next = new Map([...previous].filter(([id]) => checked.has(id)));
      for (const row of rows) {
        // Add or update checked rows from the current page.
        if (checked.has(row.id)) next.set(row.id, row);
      }
      return next;
    });
    // Preview the first checked receipt, or clear the preview when selection is empty.
    setActiveId(ids[0] ?? null);
  };
  // Chunk 4: Save the selected receipt IDs together in one backend request.
  const attachment = useMutation({
    retry: false,
    mutationFn: async (payload) => {
      // Post one request containing the target file, all selected receipts, and remarks.
      const response = await putReceiptsInFileApi(payload);
      // Treat an API error response as failure even if the HTTP request completed.
      if (response?.status !== 200 || response.errors) {
        throw new Error(extractApiErrorMessage({ response: { data: response } }, ERRORS.FILE_VIEW.ATTACH_SAVE_FAILED));
      }
    },
  });
  // Disable submit and close controls while the save is pending.
  const busy = attachment.isPending;

  const save = async ({ remarks }) => {
    // Lock immediately so a second submit cannot start before React updates the button.
    if (submitting.current) return;
    // Require at least one receipt before sending a request.
    if (!selectedIds.length) {
      setError(ERRORS.RECEIPT.SELECT_AT_LEAST_ONE);
      return;
    }

    // Take the submit lock before awaiting the network request.
    submitting.current = true;
    // Clear the previous submission error before retrying.
    setError("");
    try {
      await attachment.mutateAsync({
        // Use the encrypted ID the dialog received from the caller.
        fileId: encryptedDocumentId,
        // Submit the raw IDs, including selections from other pages.
        receiptIds: selectedIds,
        // Send the same trimmed text that the form validated.
        remarks: String(remarks).trim(),
      });
    } catch (cause) {
      // Show the API error and leave the current form and selection available for retry.
      setError(extractApiErrorMessage(cause, ERRORS.FILE_VIEW.ATTACH_SAVE_FAILED));
      return;
    } finally {
      // Release the lock when the request finishes.
      submitting.current = false;
    }
    // Enclosed receipts are no longer eligible for any target under this post.
    // Mark cached pages stale for the next open without refetching a closing dialog.
    void queryClient.invalidateQueries({ queryKey: candidateQueryKey, refetchType: "none" });
    // Give the caller the saved count and target so it can open or refresh File View.
    onAttached?.(selectedIds.length, targetFile);
    // Close the picker after the success callback.
    onClose();
  };
  const columns = [
    { id: "comp", header: "Comp. No.", width: 110, render: row => row.compNo ?? "—", sortValue: row => String(row.compNo ?? "") },
    { id: "number", header: "Receipt No.", render: row => <button type="button" className="attach-receipt-link" onClick={() => setActiveId(row.id)}>{row.receiptNo}</button>, sortValue: row => row.receiptNo },
    { id: "subject", header: "Subject", render: row => row.subject, sortValue: row => row.subject }
  ];
  return <Dialog open onClose={busy ? undefined : onClose} maxWidth={false} fullWidth className="attach-receipt-dialog" slotProps={{ paper: { className: "attach-receipt-paper" } }}>
    <div className="attach-receipt-titlebar">
      <div className="attach-receipt-title-icon"><ReceiptLongOutlined /></div>
      <div className="attach-receipt-title-copy"><h2>{t("efile.modal.attachreceipt")}</h2></div>
      <IconButton onClick={onClose} disabled={busy} aria-label={t("ui.close_attach_receipts")}><CloseRounded /></IconButton>
    </div>
    <div className="attach-receipt-status"><Chip label={HINTS.FILE_VIEW.ATTACH_AVAILABLE_COUNT(total)} size="small" color="success" variant="outlined" /><Chip label={HINTS.FILE_VIEW.ATTACH_SELECTED_COUNT(selected.length)} size="small" color="primary" variant="outlined" />
      <span className="attach-receipt-target" title={fileNo}>{fileNo}</span>
    </div>
    <div className="attach-receipt-two-panels">
      <section className="attach-receipt-section" aria-label={t("ui.available_receipts")}>
        <div className="attach-receipt-section-top"><div><strong>{t("ui.available_receipts_2")}
          </strong><small>{HINTS.FILE_VIEW.ATTACH_SELECT_RECEIPTS_HINT}</small></div><div className="attach-receipt-year"><CalendarMonthOutlined fontSize="small" />
          <Select size="small" value={year} onChange={event => { setYear(String(event.target.value)); setPage(1); }} aria-label={t("ui.receipt_year")}>
            <MenuItem value="">{t("ui.all_years")}</MenuItem>{years.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Select></div></div>
        <TextField size="small" fullWidth placeholder={t("ui.search_by_receipt_no_or_subject")} value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} slotProps={{ input: { startAdornment: <SearchRounded fontSize="small" sx={{ mr: 1, color: "text.secondary" }} /> } }} />
        <div className="attach-receipt-table-wrap" aria-busy={isLoadingReceipts}>
          {isLoadingReceipts ? (
            <div className="attach-receipt-empty" role="status">
              <CircularProgress size={22} />
              <span>{HINTS.FILE_VIEW.ATTACH_LOADING_RECEIPTS}</span>
            </div>
          ) : loadError ? (
            <Alert severity="error" action={<Button color="inherit" disabled={failedQuery.isFetching} onClick={() => void failedQuery.refetch()}>{HINTS.COMMON.RETRY}</Button>}>
              {loadError}
            </Alert>
          ) : <DataTableController rows={rows} columns={columns} getRowId={row => row.id} selectionMode="multiple" selectedIds={selectedIds} onSelectionChange={busy ? undefined : changeSelection}
            server={{
              page, pageSize, total, sort,
              onPageChange: setPage,
              onPageSizeChange: size => { setPageSize(size); setPage(1); },
              onSortChange: nextSort => { setSort(nextSort); setPage(1); },
            }}
            enableSearch={false} pageSizeOptions={[10, 20, 50]} emptyMessage={HINTS.FILE_VIEW.ATTACH_EMPTY_RECEIPTS} className="attach-receipt-table" />}
        </div>
      </section>
      <section className="attach-receipt-section attach-receipt-preview" aria-label={HINTS.FILE_VIEW.ATTACH_PREVIEW_TITLE}>
        <div className="attach-receipt-section-top">
          <div><strong>{HINTS.FILE_VIEW.ATTACH_PREVIEW_TITLE}</strong><small>{HINTS.FILE_VIEW.ATTACH_PREVIEW_SUBTITLE}</small></div>
        </div>
        {selected.length > 0 && (
          <div className="attach-receipt-status" role="group" aria-label={HINTS.FILE_VIEW.ATTACH_SELECTED_RECEIPTS} style={{ flexWrap: "wrap", maxHeight: 100, overflowY: "auto" }}>
            {selected.map(row => (
              <Chip key={row.id} size="small" label={row.receiptNo}
                disabled={busy} onDelete={() => changeSelection(selectedIds.filter(id => id !== row.id))} />
            ))}
          </div>
        )}
        <div className="attach-receipt-preview-body">
          {active ? <div className="attach-receipt-selected-preview"><div className="attach-receipt-selected-heading"><PictureAsPdfOutlined color="primary" /><div><strong>{active.receiptNo}</strong><span>{active.subject}</span></div></div>{active.pdfUrl ? <iframe title={HINTS.FILE_VIEW.ATTACH_RECEIPT_PDF_TITLE(active.receiptNo)} src={active.pdfUrl} /> : <div className="attach-receipt-empty"><FileOpenOutlined /><p>{t("ui.receipt_selected")}</p><span>{t("ui.pdf_preview_will_appear_when_its_document_url_is")}</span></div>}</div> : <div className="attach-receipt-empty"><ReceiptLongOutlined /><p>{t("receipt.alert.noselected")}</p></div>}
        </div>
      </section>
    </div>
    <div className="attach-receipt-form-footer">
      {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}
      <div className="attach-receipt-footer-layout">
        <FormController className="attach-receipt-remarks-form" fields={REMARK_FIELDS} initialValues={{ remarks: "" }} onSubmit={save} submitLabel={busy ? HINTS.FILE_VIEW.ATTACH_IN_PROGRESS : t("receipt.toolbar.attached")} resetLabel="Reset" loading={busy} />
        <div className="attach-receipt-footer-bottom">
          <span className="attach-receipt-footer-summary">
            <CheckCircleRounded fontSize="small" /> {HINTS.FILE_VIEW.ATTACH_SELECTED_SUMMARY(selected.length)}
          </span>
          <Button className="attach-receipt-close-button" variant="outlined" color="inherit" onClick={onClose} disabled={busy}>
            {t("ui.close")}
          </Button>
        </div>
      </div>
    </div>
  </Dialog>;
}
