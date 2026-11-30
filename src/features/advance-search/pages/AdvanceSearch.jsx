// 1011 START
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { getUserContext } from "../../../api/httpClient";

import {
  advanceSearchReceiptsApi,
  extractApiErrorMessage,
  normalizeAdvanceSearchReceiptsData,
} from "../../receipts/api/receiptApi";
import {
  advanceSearchFilesApi,
  normalizeAdvanceSearchFilesData,
  pullFileApi,
  validatePullFileApi,
} from "../../files/api/filesApi";
import "./AdvanceSearch.css";

const PAGE_SIZES = [10, 20, 50];

const SearchPagination = ({ page, pageSize, total, onChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return (
    <div className="advance-pagination" data-component="advance-pagination">
      <span className="pagination-info">
        Showing {start} to {end} of {total} entries
      </span>

      <div className="pagination-controls">
        <button type="button" disabled={page === 1} onClick={() => onChange(1)} aria-label="First page">
          «
        </button>

        <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
          ‹
        </button>

        <span className="page-number">{page}</span>

        <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
          ›
        </button>

        <button type="button" disabled={page >= totalPages} onClick={() => onChange(totalPages)} aria-label="Last page">
          »
        </button>
      </div>
    </div>
  );
};

const AdvanceSearch = () => {
  const navigate = useNavigate();
  const fileDrawRef = useRef(0);
  const receiptDrawRef = useRef(0);

  const [activeTab, setActiveTab] = useState("file");
  const [fileSearch, setFileSearch] = useState({
    compNo: "",
    fileNo: "",
    subject: "",
  });
  const [fileApplied, setFileApplied] = useState(null);
  const [fileSearchTick, setFileSearchTick] = useState(0);

  const [receiptSearch, setReceiptSearch] = useState({
    compNo: "",
    receiptNo: "",
    subject: "",
    origin: "",
    includeClosed: false,
  });
  const [receiptApplied, setReceiptApplied] = useState(null);
  const [receiptSearchTick, setReceiptSearchTick] = useState(0);

  const [selectedFileId, setSelectedFileId] = useState(null);
  const [selectedReceiptId, setSelectedReceiptId] = useState(null);
  const [filePage, setFilePage] = useState(1);
  const [receiptPage, setReceiptPage] = useState(1);
  const [fileRowsPerPage, setFileRowsPerPage] = useState(10);
  const [receiptRowsPerPage, setReceiptRowsPerPage] = useState(10);
  const [pullUpAlert, setPullUpAlert] = useState(null);

  const [isValidatingPull, setIsValidatingPull] = useState(false);
  const [pullDialog, setPullDialog] = useState(null);
  const [pullRemarks, setPullRemarks] = useState("");
  const [pullError, setPullError] = useState("");
  const [isPulling, setIsPulling] = useState(false);

  const [fileApiState, setFileApiState] = useState({
    key: "",
    rows: [],
    recordsFiltered: 0,
    error: "",
  });

  const [receiptApiState, setReceiptApiState] = useState({
    key: "",
    rows: [],
    recordsFiltered: 0,
    error: "",
  });

  /* =====================================================
     LIVE FILE ADVANCE SEARCH API
  ===================================================== */
  const fileRequestKey = fileApplied
    ? `${fileApplied.compNo}::${fileApplied.fileNo}::${fileApplied.subject}::${fileSearchTick}`
    : "";
  const hasCurrentFileState = Boolean(fileRequestKey) && fileApiState.key === fileRequestKey;
  const fileIsLoading = Boolean(fileRequestKey) && !hasCurrentFileState;
  const fileError = hasCurrentFileState ? fileApiState.error : "";
  const fileResults = useMemo(
    () => (hasCurrentFileState ? fileApiState.rows : []),
    [hasCurrentFileState, fileApiState.rows]
  );

  useEffect(() => {
    if (!fileRequestKey || !fileApplied) {
      return;
    }
    let cancelled = false;
    fileDrawRef.current += 1;
    const userContext = getUserContext();

    advanceSearchFilesApi({
      postId: userContext.posts,
      start: 0,
      length: 100,
      draw: fileDrawRef.current,
      computerNumber: fileApplied.compNo,
      fileNumberSearch: fileApplied.fileNo,
      subject: fileApplied.subject,
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          setFileApiState({
            key: fileRequestKey,
            rows: [],
            recordsFiltered: 0,
            error: response?.message || "Failed to search files.",
          });
          return;
        }
        const normalized = normalizeAdvanceSearchFilesData(response);
        setFileApiState({
          key: fileRequestKey,
          rows: normalized.rows,
          recordsFiltered: normalized.recordsFiltered,
          error: "",
        });
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setFileApiState({
          key: fileRequestKey,
          rows: [],
          recordsFiltered: 0,
          error: extractApiErrorMessage(error, "Unable to search files from server."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [fileRequestKey, fileApplied]);

  /* =====================================================
     LIVE RECEIPT ADVANCE SEARCH API (SERVER PAGINATION)
  ===================================================== */
  const receiptRequestKey = receiptApplied
    ? `${receiptApplied.compNo}::${receiptApplied.receiptNo}::${receiptApplied.subject}::${receiptApplied.origin}::${receiptApplied.includeClosed}::${receiptPage}::${receiptRowsPerPage}::${receiptSearchTick}`
    : "";
  const hasCurrentReceiptState = Boolean(receiptRequestKey) && receiptApiState.key === receiptRequestKey;
  const receiptIsLoading = Boolean(receiptRequestKey) && !hasCurrentReceiptState;
  const receiptError = hasCurrentReceiptState ? receiptApiState.error : "";
  const receiptResults = useMemo(
    () => (hasCurrentReceiptState ? receiptApiState.rows : []),
    [hasCurrentReceiptState, receiptApiState.rows]
  );
  const receiptTotal = hasCurrentReceiptState ? receiptApiState.recordsFiltered : 0;

  useEffect(() => {
    if (!receiptRequestKey || !receiptApplied) {
      return;
    }
    let cancelled = false;
    receiptDrawRef.current += 1;

    advanceSearchReceiptsApi({
      computerNumber: receiptApplied.compNo,
      receiptNumber: receiptApplied.receiptNo,
      subject: receiptApplied.subject,
      senderType: receiptApplied.origin === "" ? null : Number(receiptApplied.origin),
      includeClosed: Boolean(receiptApplied.includeClosed),
      start: (receiptPage - 1) * receiptRowsPerPage,
      length: receiptRowsPerPage,
      draw: receiptDrawRef.current,
      order: "rec.created_on",
      orderDir: "DESC",
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response?.success === false) {
          setReceiptApiState({
            key: receiptRequestKey,
            rows: [],
            recordsFiltered: 0,
            error: response?.message || "Failed to search receipts.",
          });
          return;
        }
        const normalized = normalizeAdvanceSearchReceiptsData(response);
        setReceiptApiState({
          key: receiptRequestKey,
          rows: normalized.rows,
          recordsFiltered: normalized.recordsFiltered,
          error: "",
        });
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setReceiptApiState({
          key: receiptRequestKey,
          rows: [],
          recordsFiltered: 0,
          error: extractApiErrorMessage(error, "Unable to search receipts from server."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [receiptRequestKey, receiptApplied, receiptPage, receiptRowsPerPage]);

  const safeFilePage = Math.min(filePage, Math.max(1, Math.ceil(fileResults.length / fileRowsPerPage)));
  const paginatedFiles = fileResults.slice(
    (safeFilePage - 1) * fileRowsPerPage,
    safeFilePage * fileRowsPerPage
  );
  const paginatedReceipts = receiptResults;

  const handleFileSearchSubmit = (event) => {
    event.preventDefault();
    const compNo = fileSearch.compNo.trim();
    const fileNo = fileSearch.fileNo.trim();
    const subject = fileSearch.subject.trim();
    if (!compNo && !fileNo && !subject) {
      setPullUpAlert({
        message: "Please enter at least one search criterion: Comp. No., File No., or Subject.",
        severity: "warning",
      });
      return;
    }
    setFileApplied({ compNo, fileNo, subject });
    setFilePage(1);
    setSelectedFileId(null);
    setFileSearchTick((tick) => tick + 1);
  };

  const handleReceiptSearchSubmit = (event) => {
    event.preventDefault();
    const compNo = receiptSearch.compNo.trim();
    const receiptNo = receiptSearch.receiptNo.trim();
    const subject = receiptSearch.subject.trim();
    if (!compNo && !receiptNo && !subject) {
      setPullUpAlert({
        message: "Please enter at least one search criterion: Comp. No., Receipt No., or Subject.",
        severity: "warning",
      });
      return;
    }
    setReceiptApplied({
      compNo,
      receiptNo,
      subject,
      origin: receiptSearch.origin,
      includeClosed: receiptSearch.includeClosed,
    });
    setReceiptPage(1);
    setSelectedReceiptId(null);
    setReceiptSearchTick((tick) => tick + 1);
  };

  const resetFile = () => {
    setFileSearch({ compNo: "", fileNo: "", subject: "" });
    setFileApplied(null);
    setFilePage(1);
    setSelectedFileId(null);
  };

  const resetReceipt = () => {
    setReceiptSearch({
      compNo: "",
      receiptNo: "",
      subject: "",
      origin: "",
      includeClosed: false,
    });
    setReceiptApplied(null);
    setReceiptPage(1);
    setSelectedReceiptId(null);
  };

  const openReceipt = (row) => {
    const targetId = row.encryptedDocumentId || row.documentId;
    if (targetId) {
      navigate(`/receipts/view/${encodeURIComponent(targetId)}`);
    }
  };

  const handlePullUp = async () => {
    if (isValidatingPull) {
      return;
    }
    if (selectedFileId === null) {
      setPullUpAlert({
        message: "Please select a file to Pull Up.",
        severity: "info",
      });
      return;
    }
    const file = fileResults.find((row) => row.id === selectedFileId);
    if (!file || !file.documentId) {
      setPullUpAlert({
        message: "Selected file is not available.",
        severity: "warning",
      });
      return;
    }

    setIsValidatingPull(true);
    try {
      const response = await validatePullFileApi(file.documentId, file.movementId);
      const validation = response?.data;
      if (response?.success === false || !validation?.allowed) {
        setPullUpAlert({
          message: validation?.message || response?.message || "File cannot be pulled up.",
          severity: "warning",
        });
        return;
      }
      setPullRemarks("");
      setPullError("");
      setPullDialog({ file, validation });
    } catch (error) {
      setPullUpAlert({
        message: extractApiErrorMessage(error, "Unable to validate file pull up."),
        severity: "error",
      });
    } finally {
      setIsValidatingPull(false);
    }
  };

  const handleConfirmPullUp = async () => {
    if (!pullDialog || isPulling) {
      return;
    }
    if (!pullRemarks.trim()) {
      setPullError("Please enter remarks.");
      return;
    }
    const userContext = getUserContext();
    setIsPulling(true);
    setPullError("");
    try {
      const response = await pullFileApi({
        documentId: pullDialog.file.documentId,
        senderPostId:
          pullDialog.validation?.currentlyWithPostId ?? pullDialog.file.currentlyWithPostId,
        receiverPostId: userContext.posts,
        remarks: pullRemarks.trim(),
      });
      if (response?.success === false) {
        setPullError(response?.message || "Unable to pull file.");
        return;
      }
      setPullDialog(null);
      setPullRemarks("");
      setSelectedFileId(null);
      setPullUpAlert({
        message: "File pulled successfully.",
        severity: "success",
      });
      if (fileApplied) {
        setFileSearchTick((tick) => tick + 1);
      }
    } catch (error) {
      setPullError(extractApiErrorMessage(error, "Unable to pull file."));
    } finally {
      setIsPulling(false);
    }
  };

  return (<div className="advance-search-page app-page" data-page="advance-search">
    {/* PAGE HEADER */}

    <div className="advance-search-header">
      <div className="advance-title-area">
        <div className="advance-title-icon">⌕</div>

        <div className="advance-breadcrumb">
          eFile <span>/</span>{" "}
          <strong>Advance Search</strong>
        </div>
      </div>
    </div>

    <div className="advance-search-card">
      {/* TABS */}

      <div className="advance-tabs" role="tablist" aria-label="Search category">
        {["file", "receipt"].map((tab) => (<button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={`advance-tab ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
          {tab === "file"
            ? "▣ File"
            : "▤ Receipt"}
        </button>))}
      </div>

      {activeTab === "file" ? (<section className="advance-section" data-section="file-search">
        {/* FILE SEARCH */}

        <div className="section-top">
          <div>
            <h3>File Search</h3>
            <p>
              Search files using the available details
            </p>
          </div>

          <div className="result-count">
            {fileIsLoading ? "Searching..." : `${fileResults.length} Results`}
          </div>
        </div>

        <form className="search-panel" onSubmit={handleFileSearchSubmit}>
          <FormField name="file-comp-no" label="Comp. No.">
            <AppInput name="file-comp-no" value={fileSearch.compNo} placeholder="Enter Comp. No." onChange={(value) => setFileSearch((previous) => ({
              ...previous,
              compNo: value,
            }))} />
          </FormField>

          <FormField name="file-no" label="File No.">
            <AppInput name="file-no" value={fileSearch.fileNo} placeholder="Enter File No." onChange={(value) => setFileSearch((previous) => ({
              ...previous,
              fileNo: value,
            }))} />
          </FormField>

          <FormField name="file-subject" label="Subject">
            <AppInput name="file-subject" value={fileSearch.subject} placeholder="Enter Subject" onChange={(value) => setFileSearch((previous) => ({
              ...previous,
              subject: value,
            }))} />
          </FormField>

          <div className="search-buttons">
            <AppButton type="submit" variant="contained" disabled={fileIsLoading}>
              {fileIsLoading ? "Searching..." : "Search"}
            </AppButton>

            <AppButton type="button" variant="outlined" onClick={resetFile}>
              Clear
            </AppButton>
          </div>
        </form>

        {fileError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => setFileSearchTick((tick) => tick + 1)}>
                Retry
              </Button>
            }
            sx={{ mb: 1.5 }}
          >
            {fileError}
          </Alert>
        ) : null}

        {/* PULL UP */}

        <div className="advance-file-actions" data-component="file-actions">
          <AppButton type="button" variant="text" disabled={isValidatingPull} onClick={handlePullUp} className="advance-pull-up-button" componentName="advance-pull-up-button">
            {isValidatingPull ? "Checking Pull Up..." : "Pull Up"}
          </AppButton>
        </div>

        {/* FILE RECORDS TABLE */}

        <div className="advance-table-card">
          <div className="table-card-header">
            <div>
              <h3>File Records</h3>
              <span>Search results</span>
            </div>

            <select aria-label="File rows per page" value={fileRowsPerPage} onChange={(event) => {
              setFileRowsPerPage(Number(event.target.value));
              setFilePage(1);
            }}>
              {PAGE_SIZES.map((size) => (<option key={size} value={size}>
                {size} entries
              </option>))}
            </select>
          </div>

          <div className="advance-table-wrapper">
            <table className="advance-table">
              <thead>
                <tr>
                  <th className="select-col">
                    Select
                  </th>
                  <th>Action</th>
                  <th>File Type</th>
                  <th>Comp. No.</th>
                  <th>File No.</th>
                  <th>Subject</th>
                  <th>Location</th>
                  <th>Sent On</th>
                  <th>Currently With</th>
                </tr>
              </thead>

              <tbody>
                {fileIsLoading ? (
                  <tr>
                    <td colSpan={9} className="empty-table">
                      <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                        <CircularProgress size={16} />
                        <span>Searching files...</span>
                      </Box>
                    </td>
                  </tr>
                ) : paginatedFiles.length > 0 ? (paginatedFiles.map((row) => (<tr key={row.id} className={selectedFileId === row.id
                  ? "advance-selected-row"
                  : ""}>
                  <td>
                    <input type="radio" name="advance-file-selection" aria-label={`Select file ${row.fileNo}`} checked={selectedFileId === row.id} onChange={() => setSelectedFileId(row.id)} />
                  </td>

                  <td>
                    <button type="button" className="view-btn" disabled title="File View is not connected to backend API yet">
                      View
                    </button>
                  </td>

                  <td>
                    <span className={`file-type file-type-${(row.fileType || "e").toLowerCase()}`}>
                      {row.fileType || "—"}
                    </span>
                  </td>

                  <td>{row.compNo || "—"}</td>
                  <td>{row.documentNumber || row.fileNo || "—"}</td>
                  <td>{row.subject || "—"}</td>
                  <td>{row.location || "—"}</td>
                  <td>{row.sentOn || "—"}</td>
                  <td>{row.currentlyWith || "—"}</td>
                </tr>))) : (<tr>
                  <td colSpan={9} className="empty-table">
                    {fileApplied
                      ? "No records found"
                      : "Enter Comp. No., File No., or Subject and click Search"}
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>

          <SearchPagination page={safeFilePage} pageSize={fileRowsPerPage} total={fileResults.length} onChange={setFilePage} />
        </div>
      </section>) : (<section className="advance-section" data-section="receipt-search">
        {/* RECEIPT SEARCH */}

        <div className="section-top">
          <div>
            <h3>Receipt Search</h3>
            <p>
              Search receipts using the available details
            </p>
          </div>

          <div className="result-count">
            {receiptIsLoading ? "Searching..." : `${receiptTotal} Results`}
          </div>
        </div>

        <form className="search-panel receipt-search-panel" onSubmit={handleReceiptSearchSubmit}>
          <FormField name="receipt-comp-no" label="Comp. No.">
            <AppInput name="receipt-comp-no" value={receiptSearch.compNo} placeholder="Enter Comp. No." onChange={(value) => setReceiptSearch((previous) => ({
              ...previous,
              compNo: value,
            }))} />
          </FormField>

          <FormField name="receipt-no" label="Receipt No.">
            <AppInput name="receipt-no" value={receiptSearch.receiptNo} placeholder="Enter Receipt No." onChange={(value) => setReceiptSearch((previous) => ({
              ...previous,
              receiptNo: value,
            }))} />
          </FormField>

          <FormField name="receipt-subject" label="Subject">
            <AppInput name="receipt-subject" value={receiptSearch.subject} placeholder="Enter Subject" onChange={(value) => setReceiptSearch((previous) => ({
              ...previous,
              subject: value,
            }))} />
          </FormField>

          <FormField name="receipt-origin" label="Origin">
            <AppSelect name="receipt-origin" value={receiptSearch.origin} showEmptyOption={false} options={[
              {
                label: "All",
                value: "",
              },
              {
                label: "Internal",
                value: "0",
              },
              {
                label: "External",
                value: "1",
              },
            ]} onChange={(value) => setReceiptSearch((previous) => ({
              ...previous,
              origin: value,
            }))} />
          </FormField>

          <div className="include-closed-box">
            <FormControlLabel control={<Checkbox size="small" checked={receiptSearch.includeClosed} onChange={(_, checked) => setReceiptSearch((previous) => ({
              ...previous,
              includeClosed: checked,
            }))} />} label="Include closed" />
          </div>

          <div className="search-buttons">
            <AppButton type="submit" variant="contained" disabled={receiptIsLoading}>
              {receiptIsLoading ? "Searching..." : "Search Receipt"}
            </AppButton>

            <AppButton type="button" variant="outlined" onClick={resetReceipt}>
              Clear
            </AppButton>
          </div>
        </form>

        {receiptError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => setReceiptSearchTick((tick) => tick + 1)}>
                Retry
              </Button>
            }
            sx={{ mb: 1.5 }}
          >
            {receiptError}
          </Alert>
        ) : null}

        {/* RECEIPT RECORDS TABLE */}

        <div className="advance-table-card">
          <div className="table-card-header">
            <div>
              <h3>Receipt Records</h3>
              <span>Search results</span>
            </div>

            <select aria-label="Receipt rows per page" value={receiptRowsPerPage} onChange={(event) => {
              setReceiptRowsPerPage(Number(event.target.value));
              setReceiptPage(1);
            }}>
              {PAGE_SIZES.map((size) => (<option key={size} value={size}>
                {size} entries
              </option>))}
            </select>
          </div>

          <div className="advance-table-wrapper">
            <table className="advance-table receipt-table">
              <thead>
                <tr>
                  <th className="select-col">
                    Select
                  </th>
                  <th>Actions</th>
                  <th>Comp. No.</th>
                  <th>Receipt No.</th>
                  <th>Subject</th>
                  <th>Location</th>
                  <th>Sender</th>
                  <th>Section</th>
                  <th>Sent On</th>
                  <th>Forwarding Remark</th>
                  <th>Currently With</th>
                </tr>
              </thead>

              <tbody>
                {receiptIsLoading ? (
                  <tr>
                    <td colSpan={11} className="empty-table">
                      <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                        <CircularProgress size={16} />
                        <span>Searching receipts...</span>
                      </Box>
                    </td>
                  </tr>
                ) : paginatedReceipts.length > 0 ? (paginatedReceipts.map((row) => (<tr key={row.id} className={selectedReceiptId === row.id
                  ? "advance-selected-row"
                  : ""}>
                  <td>
                    <input type="radio" name="advance-receipt-selection" aria-label={`Select receipt ${row.receiptNo}`} checked={selectedReceiptId === row.id} onChange={() => setSelectedReceiptId(row.id)} />
                  </td>

                  <td>
                    <button type="button" className="view-btn" disabled={!row.viewable} title={row.viewable ? "View receipt" : "Receipt ID unavailable"} onClick={() => openReceipt(row)}>
                      View
                    </button>
                  </td>

                  <td>{row.compNo || "—"}</td>

                  <td>
                    {row.viewable ? (<button type="button" className="link-text advance-link-button" onClick={() => openReceipt(row)}>
                      {row.receiptNo}
                    </button>) : (row.receiptNo || "—")}
                  </td>

                  <td>{row.subject || "—"}</td>
                  <td>{row.location || "—"}</td>
                  <td>{row.sender || "—"}</td>
                  <td>{row.section || "—"}</td>
                  <td>{row.sentOn || "—"}</td>
                  <td>{row.forwardingRemark || "—"}</td>
                  <td>{row.currentlyWith || "—"}</td>
                </tr>))) : (<tr>
                  <td colSpan={11} className="empty-table">
                    {receiptApplied
                      ? "No records found"
                      : "Enter Comp. No., Receipt No., or Subject and click Search Receipt"}
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>

          <SearchPagination page={receiptPage} pageSize={receiptRowsPerPage} total={receiptTotal} onChange={setReceiptPage} />
        </div>
      </section>)}
    </div>

    {/* PULL FILE DIALOG */}
    <Dialog
      open={Boolean(pullDialog)}
      onClose={() => {
        if (!isPulling) {
          setPullDialog(null);
          setPullError("");
        }
      }}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>Pull Up File</DialogTitle>
      <DialogContent>
        {pullError ? (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {pullError}
          </Alert>
        ) : null}
        <Box sx={{ mb: 1.5, fontSize: "0.85rem", color: "text.secondary" }}>
          Pulling file <strong>{pullDialog?.file?.documentNumber || pullDialog?.file?.fileNo}</strong>{" "}
          ({pullDialog?.file?.subject || "—"}) to your post.
        </Box>
        <TextField
          fullWidth
          multiline
          rows={3}
          label="Remarks *"
          placeholder="Enter pull up remarks..."
          disabled={isPulling}
          value={pullRemarks}
          onChange={(e) => {
            setPullRemarks(e.target.value);
            if (pullError) {
              setPullError("");
            }
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => {
            if (!isPulling) {
              setPullDialog(null);
              setPullError("");
            }
          }}
          disabled={isPulling}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={isPulling}
          startIcon={isPulling ? <CircularProgress size={14} color="inherit" /> : null}
          onClick={handleConfirmPullUp}
        >
          {isPulling ? "Pulling..." : "Pull File"}
        </Button>
      </DialogActions>
    </Dialog>

    {/* PULL UP / VALIDATION ALERT */}

    <Snackbar open={Boolean(pullUpAlert)} autoHideDuration={5000} onClose={(_, reason) => {
      if (reason !== "clickaway") {
        setPullUpAlert(null);
      }
    }} anchorOrigin={{
      vertical: "top",
      horizontal: "right",
    }}>
      <Alert severity={pullUpAlert?.severity ?? "info"} variant="filled" onClose={() => setPullUpAlert(null)} sx={{ width: "100%" }}>
        {pullUpAlert?.message ?? ""}
      </Alert>
    </Snackbar>
  </div>);
};
export default AdvanceSearch;
// 1011 END
