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
    const remarks = String(value).trim();
    if (!remarks) return ERRORS.COMMON.REMARKS_REQUIRED;
    if (remarks.length > MAX_REMARKS_LENGTH) return "Remarks must not exceed 2,000 characters.";
  },
}];

export default function AttachReceiptsModal({ open, targetFile, onClose, onAttached }) {
  if (!open || !targetFile?.encryptedDocumentId) return null;

  // A new dialog session starts with fresh filters, selection, and remarks.
  return <AttachReceiptsSession key={targetFile.encryptedDocumentId}
    targetFile={targetFile} onClose={onClose} onAttached={onAttached} />;
}

function AttachReceiptsSession({ targetFile, onClose, onAttached }) {
  const { encryptedDocumentId, fileNo } = targetFile;
  const { t } = useAppTranslation();
  const submitting = useRef(false);
  const [year, setYear] = useState(String(currentYear));
  const [query, setQuery] = useState("");
  const search = useDebouncedValue(query.trim());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [selectedById, setSelectedById] = useState(new Map());
  const [activeId, setActiveId] = useState(null);
  const [error, setError] = useState("");
  const { empSeqNo, posts, delegated } = getUserContext();
  const queryClient = useQueryClient();
  const candidateQueryKey = ["link-receipt-candidates", empSeqNo, posts, delegated];

  // Chunk 2: The candidate request depends on the target file's category and subcategory.
  const metadataQuery = useQuery({
    queryKey: ["receipt-target-metadata", empSeqNo, posts, delegated, encryptedDocumentId],
    staleTime: 60_000,
    retry: false,
    queryFn: async ({ signal }) => {
      const response = await viewFileApi(encryptedDocumentId, signal);
      const metadata = response?.data?.fileMetaDataView;
      if (!metadata) throw new Error("Could not load the target file details.");

      return {
        fileCategory: metadata.categoryCode ?? null,
        fileSubCategory: metadata.subCategoryCode ?? null,
      };
    },
  });

  const categories = metadataQuery.data;
  // Chunk 3: Each filter, page, and sort combination fetches its own server page.
  const pageRequest = { year, search, page, pageSize, sort };
  const searchPending = search !== query.trim();
  const candidatesQuery = useQuery({
    // Eligibility depends on the current post and target categories. Separate keys keep results scoped to the target.
    queryKey: [...candidateQueryKey, encryptedDocumentId, categories, pageRequest],
    enabled: metadataQuery.isSuccess && !searchPending,
    retry: false,
    queryFn: ({ signal }) => getLinkReceiptCandidatesApi({ ...categories, ...pageRequest, signal }),
  });

  const failedQuery = metadataQuery.isError ? metadataQuery : candidatesQuery;
  const cause = failedQuery.error;
  const loadError = cause?.response?.data?.message || cause?.message ||
    (failedQuery.isError ? "Could not load eligible receipts." : null);
  const isLoadingReceipts = !metadataQuery.isError &&
    (searchPending || (!loadError && (metadataQuery.isPending || candidatesQuery.isPending)));
  const rows = candidatesQuery.data?.rows ?? EMPTY_RECEIPTS;
  const total = candidatesQuery.data?.total ?? 0;

  // Keep the selected row data even when the server returns a different page.
  const selected = Array.from(selectedById.values());
  const selectedIds = Array.from(selectedById.keys());
  const active = rows.find(row => row.id === activeId) ?? selectedById.get(activeId) ?? selected[0] ?? null;
  const changeSelection = (ids) => {
    const checked = new Set(ids);
    setSelectedById(previous => {
      const next = new Map([...previous].filter(([id]) => checked.has(id)));
      for (const row of rows) {
        if (checked.has(row.id)) next.set(row.id, row);
      }
      return next;
    });
    setActiveId(ids[0] ?? null);
  };
  // Chunk 4: Save the selected receipt IDs together in one backend request.
  const attachment = useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const response = await putReceiptsInFileApi(payload);
      if (response?.status !== 200 || response.errors) {
        throw new Error(extractApiErrorMessage({ response: { data: response } }, ERRORS.FILE_VIEW.ATTACH_SAVE_FAILED));
      }
    },
  });
  const busy = attachment.isPending;

  const save = async ({ remarks }) => {
    // Lock immediately so a second submit cannot start before React updates the button.
    if (submitting.current) return;
    if (!selectedIds.length) {
      setError("Select at least one receipt.");
      return;
    }

    submitting.current = true;
    setError("");
    try {
      await attachment.mutateAsync({
        fileId: encryptedDocumentId,
        receiptIds: selectedIds,
        remarks: String(remarks).trim(),
      });
    } catch (cause) {
      setError(extractApiErrorMessage(cause, ERRORS.FILE_VIEW.ATTACH_SAVE_FAILED));
      return;
    } finally {
      submitting.current = false;
    }
    // Enclosed receipts are no longer eligible for any target under this post.
    // Mark cached pages stale for the next open without refetching a closing dialog.
    void queryClient.invalidateQueries({ queryKey: candidateQueryKey, refetchType: "none" });
    onAttached?.(selectedIds.length, targetFile);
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
      <div className="attach-receipt-title-copy"><h2>Attach Receipt(s)</h2></div>
      <IconButton onClick={onClose} disabled={busy} aria-label={t("ui.close_attach_receipts")}><CloseRounded /></IconButton>
    </div>
    <div className="attach-receipt-status"><Chip label={`Available: ${total}`} size="small" color="success" variant="outlined" /><Chip label={`Selected: ${selected.length}`} size="small" color="primary" variant="outlined" />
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
              <span>Loading eligible receipts...</span>
            </div>
          ) : loadError ? (
            <Alert severity="error" action={<Button color="inherit" disabled={failedQuery.isFetching} onClick={() => void failedQuery.refetch()}>Retry</Button>}>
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
      <section className="attach-receipt-section attach-receipt-preview" aria-label="Receipt preview">
        <div className="attach-receipt-section-top">
          <div><strong>Receipt Preview</strong><small>{HINTS.FILE_VIEW.ATTACH_PREVIEW_SUBTITLE}</small></div>
        </div>
        {selected.length > 0 && (
          <div className="attach-receipt-status" role="group" aria-label="Selected receipts" style={{ flexWrap: "wrap", maxHeight: 100, overflowY: "auto" }}>
            {selected.map(row => (
              <Chip key={row.id} size="small" label={row.receiptNo}
                disabled={busy} onDelete={() => changeSelection(selectedIds.filter(id => id !== row.id))} />
            ))}
          </div>
        )}
        <div className="attach-receipt-preview-body">
          {active ? <div className="attach-receipt-selected-preview"><div className="attach-receipt-selected-heading"><PictureAsPdfOutlined color="primary" /><div><strong>{active.receiptNo}</strong><span>{active.subject}</span></div></div>{active.pdfUrl ? <iframe title={`Receipt ${active.receiptNo}`} src={active.pdfUrl} /> : <div className="attach-receipt-empty"><FileOpenOutlined /><p>{t("ui.receipt_selected")}</p><span>{t("ui.pdf_preview_will_appear_when_its_document_url_is")}</span></div>}</div> : <div className="attach-receipt-empty"><ReceiptLongOutlined /><p>{t("receipt.alert.noselected")}</p></div>}
        </div>
      </section>
    </div>
    <div className="attach-receipt-form-footer">
      {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}
      <div className="attach-receipt-footer-layout">
        <FormController className="attach-receipt-remarks-form" fields={REMARK_FIELDS} initialValues={{ remarks: "" }} onSubmit={save} submitLabel={busy ? "Attaching..." : "Attach Receipt"} resetLabel="Reset" loading={busy} />
        <div className="attach-receipt-footer-bottom">
          <span className="attach-receipt-footer-summary">
            <CheckCircleRounded fontSize="small" /> {selected.length} receipt(s) selected
          </span>
          <Button className="attach-receipt-close-button" variant="outlined" color="inherit" onClick={onClose} disabled={busy}>
            Close
          </Button>
        </div>
      </div>
    </div>
  </Dialog>;
}
