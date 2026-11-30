import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Snackbar,
  TextField,
  Tooltip,
} from "@mui/material";
import {
  CloseRounded,
  EventAvailableOutlined,
  FilterAltOutlined,
  GridViewRounded,
  ListAltRounded,
  LockClockOutlined,
  RefreshRounded,
  SearchRounded,
  UndoRounded,
  VisibilityOutlined,
} from "@mui/icons-material";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import FormController from "../../../components/common/FormController/FormController";
import { readCreatedFiles } from "../store/createdFilesStorage";
import { readInboxFiles } from "../store/inboxSendBridge";
import { readFileViewActions, unparkFileInView } from "../store/fileWorkflow";
import { getParkedFiles, unparkFile, getErrorMessage } from "../../../api/filesParkApi";
import "./css/FilesPark.css";
const EMPTY_FILTERS = {
  fileType: "",
  parkedFrom: "",
  parkedTo: "",
  dueFrom: "",
  dueTo: "",
};
function asDate(value) {
  if (!value) return null;
  const m = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})/);          // ADD
  if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])); // ADD
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}
function dateLabel(value) {
    return value || "—";
}
function dueLabel(value) {
  if (!value) return "—";
  const date = asDate(`${value.slice(0, 10)}T12:00:00`);
  return date
    ? new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(date)
    : value;
}
function dateKey(value) {
  const date = asDate(value);
  if (!date) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function dueKey(value) {
  return value?.slice(0, 10) ?? "";
}

export default function FilesPark() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);

  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [gridView, setGridView] = useState(false);
  const [unparkOpen, setUnparkOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const reload = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        draw: 1,
        start: 0,
        length: 100,
        order: "file.created_on",
        orderDir: "DESC",
        search: "",
      };

      const response = await getParkedFiles(params);

      // Axios response -> ApiResponse -> TableData
      const tableData = response?.data;

      const records = Array.isArray(tableData?.data) ? tableData.data : [];

      const mappedRows = records.map((item) => ({
        ...item,
        type:
          item.fileType === "E" ? "ordinary"
          : item.fileType === "D" ? "data-form"
          : "unknown",
        subject: "—",
        compNo: String(item.computerNumber ?? "—"),
        parkedBy: item.parkedByName ?? "—",
        parked: {
          fileId: item.documentId,
          fileNo: item.fileNumber ?? item.documentId ?? "—",
          parkedAt: item.parkedOn ?? "",
          dueDate: "",
          remarks: item.parkedRemark ?? "",
        },
      }));

      setRows(mappedRows);
      setSelectedIds([]);
    } catch (error) {
      console.error("Error fetching parked files:", error);

      setNotice({
        severity: "error",
        message: getErrorMessage(error, "Unable to fetch parked files."),
      });
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    reload();
}, [reload]);
  const visible = useMemo(
    () =>
      rows.filter((row) => {
        const q = search.trim().toLowerCase();
        if (
          q &&
          ![
            row.parked.fileNo,
            row.compNo,
            row.subject,
            row.parked.remarks,
            row.parkedBy,
          ].some((value) => String(value).toLowerCase().includes(q))
        )
          return false;
        if (filters.fileType && row.type !== filters.fileType) return false;
        const parkedDate = dateKey(row.parked.parkedAt);
        const dueDate = dueKey(row.parked.dueDate);
        if (filters.parkedFrom && parkedDate < filters.parkedFrom) return false;
        if (filters.parkedTo && parkedDate > filters.parkedTo) return false;
        if (filters.dueFrom && dueDate < filters.dueFrom) return false;
        if (filters.dueTo && dueDate > filters.dueTo) return false;
        return true;
      }),
    [rows, search, filters],
  );
  const selected = useMemo(
    () => rows.filter((row) => selectedIds.includes(row.parked.fileId)),
    [rows, selectedIds]
);
  const hasFilters = Object.values(filters).some(Boolean);
  const openFile = (row) => {
    navigate(
        `/files/view/${encodeURIComponent(
            row.encryptedDocumentId
        )}`
    );
};
  const toggleSelected = (id) =>
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id],
    );
  
const confirmUnpark = async () => {
    if (!selected.length) return;

    try {
        setLoading(true);

        let completed = 0;

        for (const row of selected) {
            await unparkFile(
                row.encryptedDocumentId,
                ""
            );

            completed++;
        }

        setSelectedIds([]);
        setUnparkOpen(false);

        setNotice({
            severity: "success",
            message: `${completed} file(s) unparked successfully.`
        });

        // Fetch the updated Parking Register from DB.
        await reload();

    } catch (error) {
        console.error("Unpark error:", error);

                setNotice({
            severity: "error",
            message: getErrorMessage(error, "Unable to unpark selected files.")
        });

        // Refresh to reflect the actual backend state.
        await reload();

    } finally {
        setLoading(false);
    }
};

  const columns = [
    {
      id: "type",
      header: "Type",
      width: 56,
      render: (row) => (
        <span
          className={`files-park-type ${row.type === "ordinary" ? "ordinary" : row.type === "unknown" ? "unknown" : ""}`}
        >
          {row.type === "ordinary" ? "E" : row.type === "data-form" ? "D" : "?"}
        </span>
      ),
      sortValue: (row) => row.type,
    },
    {
      id: "comp",
      header: "Comp. No.",
      width: 112,
      render: (row) => row.compNo,
      sortValue: (row) => row.compNo,
    },
    {
      id: "file",
      header: "File No.",
      render: (row) => (
        <button
          type="button"
          className="files-park-link"
          onClick={() => openFile(row)}
        >
          {row.parked.fileNo}
        </button>
      ),
      sortValue: (row) => row.parked.fileNo,
    },
    {
      id: "parkedBy",
      header: "Parked By",
      render: (row) => row.parkedBy,
      sortValue: (row) => row.parkedBy,
    },
    {
      id: "parkedOn",
      header: "Parked On",
      render: (row) => dateLabel(row.parked.parkedAt),
      sortValue: (row) => row.parked.parkedAt,
    },
    {
      id: "due",
      header: "Parking Due",
      render: (row) => (
        <span className="files-park-due">{dueLabel(row.parked.dueDate)}</span>
      ),
      sortValue: (row) => row.parked.dueDate,
    },
    {
      id: "remarks",
      header: "Remarks",
      render: (row) => (
        <span className="files-park-remarks" title={row.parked.remarks}>
          {row.parked.remarks || "—"}
        </span>
      ),
      sortValue: (row) => row.parked.remarks,
    },
    {
      id: "view",
      header: "",
      width: 46,
      render: (row) => (
        <Tooltip title="Open File View">
          <IconButton
            size="small"
            color="primary"
            onClick={() => openFile(row)}
            aria-label={`Open file ${row.parked.fileNo}`}
          >
            <VisibilityOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];
  const filterFields = [
    {
      name: "fileType",
      label: "File Type",
      type: "select",
      options: [
        { value: "", label: "All types" },
        { value: "data-form", label: "Data Form File" },
        { value: "ordinary", label: "Ordinary File" },
        { value: "unknown", label: "Unknown" },
      ],
    },
    { name: "parkedFrom", label: "Parked From", type: "date" },
    {
      name: "parkedTo",
      label: "Parked To",
      type: "date",
      validate: (value, values) =>
        values.parkedFrom && value && String(value) < String(values.parkedFrom)
          ? "End date cannot be before start date"
          : undefined,
    },
    { name: "dueFrom", label: "Due From", type: "date" },
    {
      name: "dueTo",
      label: "Due To",
      type: "date",
      validate: (value, values) =>
        values.dueFrom && value && String(value) < String(values.dueFrom)
          ? "End date cannot be before start date"
          : undefined,
    },
  ];
  return (
    <main className="files-park-page" data-page="files-park">
      <section className="files-park-workspace">
        <header className="files-park-heading">
          <div className="files-park-heading-left">
            <span className="files-park-heading-icon">
              <LockClockOutlined />
            </span>
            <div>
              <div className="files-park-crumb">
                eFile <span>/</span> <strong>Park</strong>{" "}
                <span className="files-park-dots">•••</span>
              </div>
              <h1>Parked Files</h1>
            </div>
          </div>
          <div className="files-park-heading-actions">
            <TextField
              size="small"
              className="files-park-search"
              placeholder="Search by Subject or File No."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRounded fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                      >
                        <CloseRounded fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />
            <Tooltip title="Advanced filters">
              <IconButton
                className={`files-park-tool ${hasFilters ? "active" : ""}`}
                onClick={() => setFilterOpen(true)}
                aria-label="Filter parked files"
              >
                <FilterAltOutlined />
              </IconButton>
            </Tooltip>

            <Tooltip title="Refresh">
              <IconButton
                className="files-park-tool"
                onClick={reload}
                aria-label="Refresh parked files"
              >
                <RefreshRounded />
              </IconButton>
            </Tooltip>
            <span className="files-park-toolbar-separator" />
            <Button
              className="files-park-unpark"
              variant="contained"
              startIcon={<UndoRounded />}
              disabled={!selected.length}
              onClick={() => setUnparkOpen(true)}
            >
              Unpark{selected.length ? ` (${selected.length})` : ""}
            </Button>
          </div>
        </header>
        {hasFilters && (
          <div className="files-park-active-filter">
            <FilterAltOutlined fontSize="small" /> Advanced filters active{" "}
            <button
              type="button"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                setSelectedIds([]);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        <div className="files-park-record-toolbar">
          <div className="files-park-record-count">
            <span>{visible.length} record(s) found</span>
            {selected.length > 0 && (
              <Chip
                className="files-park-selected-badge"
                size="small"
                variant="outlined"
                color="primary"
                label={`${selected.length} selected`}
              />
            )}
          </div>
          <div
            className="files-park-view-toggle"
            role="group"
            aria-label="View mode"
          >
            <Tooltip title="Table view">
              <IconButton
                size="small"
                color={!gridView ? "primary" : "default"}
                onClick={() => setGridView(false)}
                aria-label="Table view"
              >
                <ListAltRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Grid view">
              <IconButton
                size="small"
                color={gridView ? "primary" : "default"}
                onClick={() => setGridView(true)}
                aria-label="Grid view"
              >
                <GridViewRounded />
              </IconButton>
            </Tooltip>
          </div>
        </div>
        {!gridView ? (
          <DataTableController
            className="files-park-table"
            rows={visible}
            columns={columns}
            getRowId={(row) => row.parked.fileId}
            selectionMode="multiple"
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            enableSearch={false}
            initialPageSize={20}
            pageSizeOptions={[10, 20, 50]}
            emptyMessage={
              rows.length
                ? "No parked files match your search or filters."
                : "No parked files yet. Use Park from File View to add a file."
            }
          />
        ) : (
          <div className="files-park-grid-view">
            {visible.length ? (
              visible.map((row) => (
                <article
                  key={row.parked.fileId}
                  className={`files-park-card ${selectedIds.includes(row.parked.fileId) ? "selected" : ""}`}
                >
                  <div className="files-park-card-top">
                    <span
                      className={`files-park-type ${row.type === "ordinary" ? "ordinary" : row.type === "unknown" ? "unknown" : ""}`}
                    >
                      {row.type === "ordinary"
                        ? "E"
                        : row.type === "data-form"
                          ? "D"
                          : "?"}
                    </span>
                    <Chip
                      size="small"
                      color="warning"
                      variant="outlined"
                      label="Parked"
                    />
                    <Button
                      size="small"
                      variant={
                        selectedIds.includes(row.parked.fileId)
                          ? "contained"
                          : "outlined"
                      }
                      onClick={() => toggleSelected(row.parked.fileId)}
                    >
                      {selectedIds.includes(row.parked.fileId)
                        ? "Selected"
                        : "Select"}
                    </Button>
                  </div>
                  <button
                    type="button"
                    className="files-park-link"
                    onClick={() => openFile(row)}
                  >
                    {row.parked.fileNo}
                  </button>
                  <h3>{row.subject}</h3>
                  <dl>
                    <div>
                      <dt>Comp. No.</dt>
                      <dd>{row.compNo}</dd>
                    </div>
                    <div>
                      <dt>Parked By</dt>
                      <dd>{row.parkedBy}</dd>
                    </div>
                    <div>
                      <dt>Parked On</dt>
                      <dd>{dateLabel(row.parked.parkedAt)}</dd>
                    </div>
                    <div>
                      <dt>Parking Due</dt>
                      <dd>{dueLabel(row.parked.dueDate)}</dd>
                    </div>
                    <div>
                      <dt>Remarks</dt>
                      <dd>{row.parked.remarks || "—"}</dd>
                    </div>
                  </dl>
                  <div className="files-park-card-footer">
                    <Button
                      size="small"
                      onClick={() => openFile(row)}
                      startIcon={<VisibilityOutlined />}
                    >
                      Open File
                    </Button>
                    <Button
                      size="small"
                      startIcon={<UndoRounded />}
                      onClick={() => {
                        setSelectedIds([row.parked.fileId]);
                        setUnparkOpen(true);
                      }}
                    >
                      Unpark
                    </Button>
                  </div>
                </article>
              ))
            ) : (
              <div className="files-park-grid-empty">
                {rows.length
                  ? "No parked files match your search or filters."
                  : "No parked files yet. Use Park from File View to add a file."}
              </div>
            )}
          </div>
        )}
      </section>
      <Dialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { className: "files-park-dialog" } }}
      >
        <DialogTitle>
          <FilterAltOutlined fontSize="small" /> Filter Parked Files{" "}
          <IconButton
            onClick={() => setFilterOpen(false)}
            aria-label="Close filter"
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <FormController
            key={`park-filter-${filterOpen}-${JSON.stringify(filters)}`}
            fields={filterFields}
            initialValues={{ ...filters }}
            submitLabel="Apply Filters"
            resetLabel="Clear"
            onReset={() => setFilters(EMPTY_FILTERS)}
            onSubmit={(values) => {
              setFilters({
                fileType: String(values.fileType ?? ""),
                parkedFrom: String(values.parkedFrom ?? ""),
                parkedTo: String(values.parkedTo ?? ""),
                dueFrom: String(values.dueFrom ?? ""),
                dueTo: String(values.dueTo ?? ""),
              });
              setSelectedIds([]);
              setFilterOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={unparkOpen}
        onClose={() => setUnparkOpen(false)}
        fullWidth
        maxWidth="xs"
        slotProps={{ paper: { className: "files-park-dialog" } }}
      >
        <DialogTitle>
          <EventAvailableOutlined fontSize="small" /> Unpark File{" "}
          <IconButton
            onClick={() => setUnparkOpen(false)}
            aria-label="Close unpark dialog"
          >
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <p className="files-park-dialog-description">
            Unpark {selected.length} selected file(s)? They will be removed from
            the Parking Register. Their File View and parking history will
            remain available.
          </p>
          <div className="files-park-confirm-files">
            {selected.map((row) => (
              <div key={row.parked.fileId}>
                <strong>{row.parked.fileNo}</strong>
                <span>{row.subject}</span>
              </div>
            ))}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUnparkOpen(false)} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={confirmUnpark}
            variant="contained"
            startIcon={<UndoRounded />}
            disabled={!selected.length}
          >
            Confirm Unpark
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={!!notice}
        autoHideDuration={4500}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={notice?.severity ?? "warning"}
          onClose={() => setNotice(null)}
        >
          {notice?.message}
        </Alert>
      </Snackbar>
    </main>
  );
}

