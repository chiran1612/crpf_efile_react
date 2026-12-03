import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { HINTS } from "../../../constants/messages";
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
import { FILTER_FIELDS } from "../services/filesParkService";
import useFilesPark from "../hooks/useFilesPark";
import "./css/FilesPark.css";

export default function FilesPark() {
  const { t } = useAppTranslation();
  const {
    visible,
    totalCount,
    selected,
    selectedIds,
    isUnparking,
    hasFilters,
    filters,
    search,
    gridView,
    filterOpen,
    unparkOpen,
    unparkRemarks,
    notice,
    setSearch,
    setGridView,
    setSelectedIds,
    setNotice,
    setUnparkRemarks,
    refresh,
    openFile,
    toggleSelected,
    openFilter,
    closeFilter,
    clearFilters,
    clearFiltersAndSelection,
    applyFilters,
    openUnpark,
    closeUnpark,
    unparkOne,
    confirmUnpark,
  } = useFilesPark();

  const emptyMessage = totalCount
    ? HINTS.FILE.PARK_EMPTY_FILTERED
    : HINTS.FILE.PARK_EMPTY;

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
      render: (row) => row.parked.parkedOnLabel,
      sortValue: (row) => row.parked.parkedAt,
    },
    {
      id: "due",
      header: "Parking Due",
      render: (row) => (
        <span className="files-park-due">{row.parked.dueLabel}</span>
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
        <Tooltip title={t("ui.open_file_view")}>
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
                {t("efile.breadcrumb.efile")} <span>/</span> <strong>{t("ui.park")}</strong>{" "}
                <span className="files-park-dots">•••</span>
              </div>
              <h1>{t("ui.parked_files")}</h1>
            </div>
          </div>
          <div className="files-park-heading-actions">
            <TextField
              size="small"
              className="files-park-search"
              placeholder={t("ui.search_by_subject_or_file_no")}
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
                        aria-label={t("ui.clear_search")}
                      >
                        <CloseRounded fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />
            <Tooltip title={t("ui.advanced_filters")}>
              <IconButton
                className={`files-park-tool ${hasFilters ? "active" : ""}`}
                onClick={openFilter}
                aria-label={t("ui.filter_parked_files")}
              >
                <FilterAltOutlined />
              </IconButton>
            </Tooltip>

            <Tooltip title={t("ui.refresh")}>
              <IconButton
                className="files-park-tool"
                onClick={refresh}
                aria-label={t("ui.refresh_parked_files")}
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
              onClick={openUnpark}
            >
              Unpark{selected.length ? ` (${selected.length})` : ""}
            </Button>
          </div>
        </header>
        {hasFilters && (
          <div className="files-park-active-filter">
            <FilterAltOutlined fontSize="small" /> Advanced filters active{" "}
            <button type="button" onClick={clearFiltersAndSelection}>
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
            aria-label={t("ui.view_mode")}
          >
            <Tooltip title={t("ui.table_view")}>
              <IconButton
                size="small"
                color={!gridView ? "primary" : "default"}
                onClick={() => setGridView(false)}
                aria-label={t("ui.table_view")}
              >
                <ListAltRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title={t("ui.grid_view")}>
              <IconButton
                size="small"
                color={gridView ? "primary" : "default"}
                onClick={() => setGridView(true)}
                aria-label={t("ui.grid_view")}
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
            emptyMessage={emptyMessage}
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
                      label={t("ui.parked")}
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
                      <dt>{t("efile.table.compno")}</dt>
                      <dd>{row.compNo}</dd>
                    </div>
                    <div>
                      <dt>{t("efile.table.parkedby")}</dt>
                      <dd>{row.parkedBy}</dd>
                    </div>
                    <div>
                      <dt>{t("efile.table.parkedon")}</dt>
                      <dd>{row.parked.parkedOnLabel}</dd>
                    </div>
                    <div>
                      <dt>{t("ui.parking_due")}</dt>
                      <dd>{row.parked.dueLabel}</dd>
                    </div>
                    <div>
                      <dt>{t("ui.remarks")}</dt>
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
                      onClick={() => unparkOne(row)}
                    >
                      {t("efile.toolbar.unpark")}
                    </Button>
                  </div>
                </article>
              ))
            ) : (
              <div className="files-park-grid-empty">{emptyMessage}</div>
            )}
          </div>
        )}
      </section>

      {/* FILTER DIALOG */}
      <Dialog
        open={filterOpen}
        onClose={closeFilter}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { className: "files-park-dialog" } }}
      >
        <DialogTitle>
          <FilterAltOutlined fontSize="small" /> Filter Parked Files{" "}
          <IconButton onClick={closeFilter} aria-label={t("ui.close_filter")}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <FormController
            key={`park-filter-${filterOpen}-${JSON.stringify(filters)}`}
            fields={FILTER_FIELDS}
            initialValues={{ ...filters }}
            submitLabel="Apply Filters"
            resetLabel="Clear"
            onReset={clearFilters}
            onSubmit={applyFilters}
          />
        </DialogContent>
      </Dialog>

      {/* UNPARK CONFIRM DIALOG */}
      <Dialog
        open={unparkOpen}
        onClose={closeUnpark}
        fullWidth
        maxWidth="sm"
        slotProps={{ paper: { className: "files-park-unpark-dialog" } }}
      >
        <DialogTitle className="files-park-unpark-title">
          Unparking Confirmation
        </DialogTitle>

        <DialogContent className="files-park-unpark-body">
          <p className="files-park-unpark-question">
            {selected.length > 1
              ? HINTS.FILE.UNPARK_CONFIRM_MULTIPLE
              : HINTS.FILE.UNPARK_CONFIRM_SINGLE}
          </p>

          <div className="files-park-unpark-table-wrap">
            <table className="files-park-unpark-table">
              <thead>
                <tr>
                  <th>{t("efile.table.compno")}</th>
                  <th>{t("efile.table.fileno")}</th>
                  <th>{t("ui.subject")}</th>
                </tr>
              </thead>
              <tbody>
                {selected.map((row) => (
                  <tr key={row.parked.fileId}>
                    <td>{row.compNo}</td>
                    <td>{row.parked.fileNo}</td>
                    <td>{row.subject}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <label
            className="files-park-unpark-label"
            htmlFor="files-park-unpark-remarks"
          >
            Unparking Remark{" "}
            <span className="files-park-unpark-required">*</span>
          </label>
          <TextField
            id="files-park-unpark-remarks"
            className="files-park-unpark-remarks"
            multiline
            minRows={3}
            fullWidth
            placeholder={t("efile.placeholder.remarks")}
            value={unparkRemarks}
            disabled={isUnparking}
            onChange={(event) => setUnparkRemarks(event.target.value)}
          />
        </DialogContent>

        <DialogActions className="files-park-unpark-actions">
          <Button
            className="files-park-unpark-close-btn"
            onClick={closeUnpark}
            disabled={isUnparking}
          >
            Close
          </Button>
          <Button
            className="files-park-unpark-ok"
            onClick={confirmUnpark}
            variant="contained"
            disabled={!selected.length || !unparkRemarks.trim() || isUnparking}
          >
            {isUnparking ? "Unparking..." : "OK"}
          </Button>
        </DialogActions>
      </Dialog>
      {/* NOTICE */}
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
