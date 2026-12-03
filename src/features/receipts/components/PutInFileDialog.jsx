import { useAppTranslation } from "../../../hooks/useAppTranslation";
// 1011 START
import { useEffect, useMemo, useState } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import {
  extractApiErrorMessage,
  getPutInFileCandidatesApi,
  putReceiptsInFileApi,
  viewReceiptApi,
} from "../api/receiptApi";

const toNullableNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const PutInFileDialog = ({ open, onClose, selectedReceipts = [], onSuccess }) => {
  const { t } = useAppTranslation();
  const [selectedFileId, setSelectedFileId] = useState("");
  const [year, setYear] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [remarks, setRemarks] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadState, setLoadState] = useState({
    key: "",
    rows: [],
    recordsTotal: 0,
    // 18112026 START
    plainReceiptIdMap: {},
    // 18112026 END
    error: "",
  });

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return [
      { value: "", label: "All Years" },
      ...Array.from({ length: 10 }, (_, idx) => {
        const y = String(currentYear - idx);
        return { value: y, label: y };
      }),
    ];
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timerId);
  }, [search]);

  const receiptSignature = useMemo(
    () =>
      selectedReceipts
        .map((receipt) => receipt.encryptedDocumentId || receipt.documentId || receipt.id)
        .filter(Boolean)
        .join("|"),
    [selectedReceipts]
  );

  const loadKey = open ? `${receiptSignature}::${year}::${debouncedSearch}::${reloadTick}` : "";
  const hasCurrentLoadState = Boolean(loadKey) && loadState.key === loadKey;
  const isLoading = Boolean(loadKey) && !hasCurrentLoadState;
  const files = useMemo(
    () => (hasCurrentLoadState ? loadState.rows : []),
    [hasCurrentLoadState, loadState.rows]
  );
  const availableCount = hasCurrentLoadState ? loadState.recordsTotal : 0;
  const loadError = hasCurrentLoadState ? loadState.error : "";

  useEffect(() => {
    if (!loadKey || !open) {
      return;
    }
    let cancelled = false;

    const loadCandidates = async () => {
      if (selectedReceipts.length === 0) {
        setLoadState({
          key: loadKey,
          rows: [],
          recordsTotal: 0,
          error: ERRORS.RECEIPT.SELECT_AT_LEAST_ONE,
        });
        return;
      }
      if (selectedReceipts.length > 10) {
        setLoadState({
          key: loadKey,
          rows: [],
          recordsTotal: 0,
          error: ERRORS.RECEIPT.SELECT_MAX_10,
        });
        return;
      }

      let receiptCategory = null;
      let receiptSubCategory = null;

      try {
        const detailResponses = await Promise.all(
          selectedReceipts.map((receipt) =>
            viewReceiptApi(receipt.encryptedDocumentId || receipt.documentId || receipt.id)
          )
        );
        if (cancelled) {
          return;
        }

        // 18112026 START
        // Map encrypted/token keys to backend numerical receiptId for attach API
        const plainReceiptIdMap = {};
        detailResponses.forEach((res, idx) => {
          const receipt = selectedReceipts[idx];
          const key = receipt?.encryptedDocumentId || receipt?.documentId || receipt?.id;
          const plainId = String(res?.data?.receiptData?.receiptId || receipt?.documentId || "").trim();
          if (key && plainId) {
            plainReceiptIdMap[key] = plainId;
          }
        });
        // 18112026 END

        const withRef = detailResponses
          .map((res) => ({
            receiptData: res?.data?.receiptData || {},
            receiptMetaData: res?.data?.receiptMetaData || {},
          }))
          .filter((item) => String(item.receiptData.refNo ?? "").trim() !== "");

        if (withRef.length > 0) {
          const baseCat = toNullableNumber(withRef[0].receiptMetaData.category);
          const baseSubCat = toNullableNumber(withRef[0].receiptMetaData.subCategory);
          if (baseCat === null || baseSubCat === null) {
            setLoadState({
              key: loadKey,
              rows: [],
              recordsTotal: 0,
              error: ERRORS.RECEIPT.PUT_IN_FILE_MISSING_CATEGORY,
            });
            return;
          }
          const mismatch = withRef.some(
            (item) =>
              toNullableNumber(item.receiptMetaData.category) !== baseCat ||
              toNullableNumber(item.receiptMetaData.subCategory) !== baseSubCat
          );
          if (mismatch) {
            setLoadState({
              key: loadKey,
              rows: [],
              recordsTotal: 0,
              error: ERRORS.RECEIPT.PUT_IN_FILE_CATEGORY_MISMATCH,
            });
            return;
          }
          receiptCategory = baseCat;
          receiptSubCategory = baseSubCat;
        }

        const fileResult = await getPutInFileCandidatesApi({
          start: 0,
          length: 100,
          draw: 1,
          search: debouncedSearch,
          receiptCategory,
          receiptSubCategory,
          creationDateFrom: year ? `${year}-01-01` : "",
          creationDateTo: year ? `${year}-12-31` : "",
        });
        if (cancelled) {
          return;
        }
        setLoadState({
          key: loadKey,
          rows: fileResult.rows,
          recordsTotal: fileResult.recordsFiltered ?? fileResult.recordsTotal,
          // 18112026 START
          plainReceiptIdMap,
          // 18112026 END
          error: "",
        });
      } catch (error) {
        if (cancelled) {
          return;
        }
        setLoadState({
          key: loadKey,
          rows: [],
          recordsTotal: 0,
          error: extractApiErrorMessage(error, ERRORS.RECEIPT.PUT_IN_FILE_LOAD_FILES_FAILED),
        });
      }
    };

    loadCandidates();
    return () => {
      cancelled = true;
    };
  }, [loadKey, open, selectedReceipts, debouncedSearch, year]);

  const selectedFileObj = useMemo(
    () =>
      files.find(
        (file) => file.documentId === selectedFileId || file.id === selectedFileId
      ) || null,
    [files, selectedFileId]
  );

  const resetDialogFields = () => {
    setSelectedFileId("");
    setYear("");
    setSearch("");
    setDebouncedSearch("");
    setRemarks("");
    setSubmitError("");
  };

  const handleDialogClose = () => {
    if (isSubmitting) {
      return;
    }
    resetDialogFields();
    onClose();
  };

  // 18112026 START
  const handlePutInFile = async () => {
    if (isSubmitting) {
      return;
    }
    if (selectedReceipts.length === 0) {
      setSubmitError(ERRORS.RECEIPT.SELECT_AT_LEAST_ONE);
      return;
    }
    if (selectedReceipts.length > 10) {
      setSubmitError(ERRORS.RECEIPT.SELECT_MAX_10);
      return;
    }
    if (!selectedFileObj || (!selectedFileObj.encryptedDocumentId && !selectedFileObj.documentId)) {
      setSubmitError(ERRORS.RECEIPT.PUT_IN_FILE_SELECT_FILE);
      return;
    }
    const trimmedRemarks = remarks.trim();
    if (!trimmedRemarks) {
      setSubmitError(ERRORS.COMMON.ENTER_REMARKS);
      return;
    }
    if (trimmedRemarks.length > 2000) {
      setSubmitError(ERRORS.RECEIPT.PUT_IN_FILE_REMARKS_MAX_LEN);
      return;
    }

    const plainMap = loadState.plainReceiptIdMap || {};
    const receiptIds = [
      ...new Set(
        selectedReceipts
          .map((receipt) => {
            const key = receipt.encryptedDocumentId || receipt.documentId || receipt.id;
            return String(receipt.documentId || plainMap[key] || receipt.receiptId || "").trim();
          })
          .filter(Boolean)
      ),
    ];

    if (receiptIds.length === 0) {
      setSubmitError(ERRORS.RECEIPT.PUT_IN_FILE_MISSING_IDS);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = await putReceiptsInFileApi({
        receiptIds,
        fileId: selectedFileObj.encryptedDocumentId || selectedFileObj.documentId,
        remarks: trimmedRemarks,
      });
      if (
        response?.status === "error" ||
        response?.success === false ||
        (typeof response?.status === "number" && response.status >= 400) ||
        Boolean(response?.errors)
      ) {
        setSubmitError(
          response?.errors || response?.error || response?.message || ERRORS.RECEIPT.PUT_IN_FILE_FAILED
        );
        return;
      }
      resetDialogFields();
      if (onSuccess) {
        onSuccess(response, selectedFileObj);
      } else {
        onClose();
      }
    } catch (error) {
      setSubmitError(
        extractApiErrorMessage(error, ERRORS.RECEIPT.PUT_IN_FILE_UNABLE)
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  // 18112026 END

  const activeError = submitError || loadError;

  return (<Dialog
    open={open}
    onClose={handleDialogClose}
    fullWidth
    maxWidth="lg"
    slotProps={{
      paper: {
        sx: {
          width: "95%",
          maxWidth: 1100,
          borderRadius: 1,
        },
      },
      transition: {
        onExited: resetDialogFields,
      },
    }}
  >
    {/* Header */}
    <Box sx={{
      bgcolor: "#0878c9",
      color: "#fff",
      minHeight: 42,
      display: "flex",
      alignItems: "center",
      px: 1.5,
    }}>
      <Typography sx={{
        fontWeight: 600,
        fontSize: "0.95rem",
      }}>
        {t("receipt.toolbar.putinfile")}
      </Typography>

      <Box sx={{ flex: 1 }} />

      <IconButton size="small" disabled={isSubmitting} onClick={handleDialogClose} sx={{
        color: "#fff",
        border: "1px solid rgba(255,255,255,.6)",
      }}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>

    <DialogContent sx={{ p: 2 }}>
      {activeError ? (
        <Alert
          severity="error"
          action={
            loadError && !submitError ? (
              <Button color="inherit" size="small" onClick={() => setReloadTick((tick) => tick + 1)}>
                {t("efile.note.pagination.retry")}
              </Button>
            ) : null
          }
          onClose={submitError ? () => setSubmitError("") : undefined}
          sx={{ mb: 1.5 }}
        >
          {activeError}
        </Alert>
      ) : null}

      {/* Top controls */}
      <Box sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        mb: 1,
        flexWrap: "wrap",
      }}>
        <Box sx={{
          bgcolor: "#d9f7d5",
          color: "#388e3c",
          px: 1,
          py: 0.4,
          borderRadius: 3,
          fontSize: "0.75rem",
          fontWeight: 600,
        }}>
          Available: {availableCount}
        </Box>

        <Box sx={{
          bgcolor: "#d9f7d5",
          color: "#388e3c",
          px: 1,
          py: 0.4,
          borderRadius: 3,
          fontSize: "0.75rem",
          fontWeight: 600,
        }}>
          Selected: {selectedFileObj ? 1 : 0}
        </Box>

        <Box sx={{ flex: 1 }} />

        <Select
          size="small"
          displayEmpty
          value={year}
          disabled={isSubmitting}
          onChange={(e) => {
            setYear(e.target.value);
            setSelectedFileId("");
          }}
          sx={{ width: 130 }}
        >
          {yearOptions.map((opt) => (
            <MenuItem key={opt.value || "all"} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>

        <TextField
          size="small"
          placeholder={t("ui.search_by_subject")}
          value={search}
          disabled={isSubmitting}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            width: {
              xs: "100%",
              sm: 220,
            },
          }}
        />
      </Box>

      {/* Tables */}
      <Box sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          md: "1fr 1fr",
        },
        gap: 2,
      }}>
        {/* Available Files */}
        <Box sx={{
          border: "1px solid #d8e2ea",
          maxHeight: 330,
          overflow: "auto",
        }}>
          <Box sx={{
            display: "grid",
            gridTemplateColumns: "45px 100px 180px 1fr",
            bgcolor: "#1679c4",
            color: "#fff",
            fontWeight: 600,
            fontSize: "0.78rem",
            position: "sticky",
            top: 0,
            zIndex: 1,
          }}>
            <Box sx={{ p: 1 }} />
            <Box sx={{ p: 1 }}>{t("efile.table.compno")}</Box>
            <Box sx={{ p: 1 }}>{t("efile.table.fileno")}</Box>
            <Box sx={{ p: 1 }}>{t("ui.subject")}</Box>
          </Box>

          {isLoading ? (
            <Box sx={{ p: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 1, fontSize: "0.8rem" }}>
              <CircularProgress size={16} />
              <Typography component="span" sx={{ fontSize: "0.8rem" }}>{t("ui.loading_files")}</Typography>
            </Box>
          ) : files.length === 0 ? (
            <Box sx={{ p: 3, textAlign: "center", color: "text.secondary", fontSize: "0.8rem" }}>
              {HINTS.RECEIPT.PUT_IN_FILE_NO_FILES}
            </Box>
          ) : (
            files.map((file) => {
              const rowKey = file.documentId || file.id;
              const isSelected = Boolean(selectedFileObj && (selectedFileObj.documentId || selectedFileObj.id) === rowKey);
              return (
                <Box
                  key={rowKey}
                  onClick={() => {
                    setSelectedFileId(rowKey);
                    if (submitError) {
                      setSubmitError("");
                    }
                  }}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "45px 100px 180px 1fr",
                    alignItems: "center",
                    borderBottom: "1px solid #e8edf2",
                    fontSize: "0.78rem",
                    cursor: "pointer",
                    bgcolor: isSelected ? "#eaf4fc" : "transparent",
                    "&:hover": {
                      bgcolor: "#f5f9fc",
                    },
                  }}
                >
                  <Box sx={{ p: 1, textAlign: "center" }}>
                    <input
                      type="radio"
                      name="put-in-file-selection"
                      aria-label={`Select file ${file.fileNo}`}
                      checked={isSelected}
                      onChange={() => setSelectedFileId(rowKey)}
                    />
                  </Box>

                  <Box sx={{ p: 1 }}>{file.compNo || "—"}</Box>
                  <Box sx={{ p: 1 }}>{file.documentNumber || file.fileNo || "—"}</Box>
                  <Box sx={{ p: 1 }}>{file.subject || "—"}</Box>
                </Box>
              );
            })
          )}
        </Box>

        {/* Selected Receipts */}
        <Box sx={{
          border: "1px solid #d8e2ea",
          minHeight: 330,
          overflow: "auto",
        }}>
          <Box sx={{
            display: "grid",
            gridTemplateColumns: "120px 200px 1fr",
            bgcolor: "#1679c4",
            color: "#fff",
            fontWeight: 600,
            fontSize: "0.78rem",
          }}>
            <Box sx={{ p: 1 }}>{t("efile.table.compno")}</Box>
            <Box sx={{ p: 1 }}>{t("efile.table.receiptno")}</Box>
            <Box sx={{ p: 1 }}>{t("ui.subject")}</Box>
          </Box>

          {selectedReceipts.map((receipt) => (<Box key={receipt.id} sx={{
            display: "grid",
            gridTemplateColumns: "120px 200px 1fr",
            borderBottom: "1px solid #e8edf2",
            fontSize: "0.78rem",
          }}>
            <Box sx={{ p: 1 }}>{receipt.compNo || "—"}</Box>
            <Box sx={{ p: 1 }}>{receipt.receiptNo || "—"}</Box>
            <Box sx={{ p: 1 }}>{receipt.subject || "—"}</Box>
          </Box>))}
        </Box>
      </Box>

      {/* Remarks */}
      <Box sx={{ mt: 1.5 }}>
        <Typography sx={{
          mb: 0.5,
          fontSize: "0.85rem",
        }}>
          Remarks <span style={{ color: "red" }}>*</span>
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={2}
          disabled={isSubmitting}
          value={remarks}
          onChange={(e) => {
            setRemarks(e.target.value);
            if (submitError) {
              setSubmitError("");
            }
          }}
          placeholder={t("ui.enter_remarks")}
        />
      </Box>

      {/* Footer */}
      <Box sx={{
        mt: 2,
        pt: 1.5,
        borderTop: "1px solid #e1e7ed",
        display: "flex",
        justifyContent: "flex-end",
        gap: 1,
      }}>
        <Button
          variant="contained"
          disabled={isSubmitting || isLoading}
          startIcon={isSubmitting ? <CircularProgress size={14} color="inherit" /> : <AttachFileIcon />}
          onClick={handlePutInFile}
        >
          {isSubmitting ? "Submitting..." : "Put in File"}
        </Button>

        <Button
          variant="contained"
          color="error"
          disabled={isSubmitting}
          startIcon={<CloseIcon />}
          onClick={handleDialogClose}
        >
          Close
        </Button>
      </Box>
    </DialogContent>
  </Dialog>);
};
export default PutInFileDialog;
// 1011 END
