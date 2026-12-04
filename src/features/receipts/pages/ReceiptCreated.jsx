import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
// 1011 START
import { useMemo, useState } from "react";
import { HINTS } from "../../../constants/messages";
import {Alert,Box,Button,Checkbox,CircularProgress,IconButton,InputAdornment,TextField,Tooltip,Typography,} from "@mui/material";
// 1011 END
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
// 1011 START
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
// 1011 END
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import TableRowsOutlinedIcon from "@mui/icons-material/TableRowsOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ReceiptGridCard from "../components/ReceiptGridCard";
import PutInFileDialog from "../components/PutInFileDialog";
import ClosedReceiptDialog from "../components/ClosedReceiptDialog";
import ReceiptFilterDialog from "../components/ReceiptFilterDialog";
// 1011 START
import useDebouncedValue from "../hooks/useDebouncedValue";
import useCreatedReceipts from "../hooks/useCreatedReceipts";
import useCreatedReceiptFilters from "../hooks/useCreatedReceiptFilters";
import useCreatedReceiptActions from "../hooks/useCreatedReceiptActions";
import useClosedReceiptPaging, { buildPageView } from "../hooks/useClosedReceiptPaging";
import useRowSelection from "../hooks/useRowSelection";
// 1011 END
import { receiptCreatedStyles as styles } from "../styles/ReceiptCreated.styles";
/* COLUMNS */
const columns = [
  "Comp. No.",
  "Document No.",
  "Receipt No.",
  "Subject",
  "Name",
  "Create By",
  "Create On",
  "Remarks",
];
/* COMPONENT */
const ReceiptCreated = () => {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  /* LOCAL UI STATE */
  // 1011 START
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [viewMode, setViewMode] = useState("table");
  const [filterOpen, setFilterOpen] = useState(false);
  // 1011 END
  /* PAGING, DATA, FILTERS, SELECTION */
  // 1011 START
  const { currentPage, setCurrentPage, rowsPerPage, changeRowsPerPage } =
    useClosedReceiptPaging();

  const {
    rows: createdReceipts,
    recordsFiltered,
    error: apiError,
    isLoading,
    hasCurrentState,
    reload,
  } = useCreatedReceipts({
    currentPage,
    rowsPerPage,
    search: debouncedSearch,
    onContextChange: () => setCurrentPage(1),
  });

  const { filters, applyFilters, resetFilters, hasActiveFilters, filteredRows } =
    useCreatedReceiptFilters(createdReceipts);

  const usesServerPaging = !apiError && !hasActiveFilters && hasCurrentState;

  const { totalRecords, totalPages, safePage, paginatedData, showingFrom, showingTo } =
    buildPageView({
      filteredRows,
      hasActiveFilters,
      usesServerPaging,
      serverTotal: recordsFiltered,
      currentPage,
      rowsPerPage,
    });

  const { selectedIds, allSelected, toggleRow, toggleAllOnPage, clearSelection } =
    useRowSelection(paginatedData);

  const selectedReceipts = useMemo(
    () => createdReceipts.filter((item) => selectedIds.includes(item.id)),
    [createdReceipts, selectedIds]
  );

  const actions = useCreatedReceiptActions({
    selectedReceipts,
    clearSelection,
    resetPage: () => setCurrentPage(1),
  });
  // 1011 END

  /* HANDLERS  */
  // 1011 START
  // Selecting a row or the page clears the action warning, as the original did.
  const handleToggleRow = (id) => {
    actions.clearWarning();
    toggleRow(id);
  };

  const handleToggleAll = () => {
    actions.clearWarning();
    toggleAllOnPage();
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setCurrentPage(1);
  };

  const handleApplyFilter = (newFilters) => {
    applyFilters(newFilters);
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    resetFilters();
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setSearch("");
    resetFilters();
    clearSelection();
    actions.resetFeedback();
    setCurrentPage(1);
    reload();
  };

  const handleViewReceipt = (row) => {
    const targetId = row?.encryptedDocumentId || row?.id || row;
    // Navigation is handled by the router; see the note below.
    window.location.assign(`/receipts/view/${encodeURIComponent(targetId)}`);
  };
  // 1011 END
  /* UI */
  return (<Box sx={styles.page}>
    <Box sx={styles.workspace}>
      {/* HEADER */}
      <Box sx={styles.header}>
        <Box sx={styles.headingLeft}>
          <DescriptionOutlinedIcon sx={styles.headerIcon} />
          <Box sx={styles.headingText}>
            <Typography sx={styles.crumb}>{t("ui.ereceipt_created")}</Typography>
            <Typography sx={styles.title}>{t("ui.created_receipts")}</Typography>
          </Box>
        </Box>
        <Box sx={styles.spacer} />

        {/* SEARCH */}
        <TextField size="small" value={search} placeholder={t("ui.search_by_subject")} onChange={handleSearchChange} sx={styles.search} slotProps={{
          input: {
            endAdornment: (<InputAdornment position="end">
              <SearchIcon fontSize="small" />
            </InputAdornment>),
          },
        }} />
        {/* 1011 START */}
        {/* REFRESH */}
        <Tooltip title={t("ui.refresh_and_clear_filters")}>
          <IconButton size="small" onClick={handleRefresh} sx={styles.filterButton(false)} aria-label={t("ui.refresh_created_receipts")}>
            <RefreshRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        {/* 1011 END */}
        {/* FILTER */}
        <Tooltip title={t("ui.filter")}>
          <IconButton size="small" onClick={() => setFilterOpen(true)} sx={styles.filterButton(hasActiveFilters)}>
            <FilterAltOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        {/* PUT IN FILE */}
        <Button size="small" variant="outlined" startIcon={<AttachFileOutlinedIcon />} onClick={actions.handlePutInFile} sx={styles.actionButton}>
          {t("receipt.toolbar.putinfile")}
        </Button>
        {/* SEND */}
        <Button size="small" variant="outlined" color="success" startIcon={<SendOutlinedIcon />} onClick={actions.handleSend} sx={styles.actionButton}>
          Send
        </Button>
        {/* CLOSED */}
        {/* 1011 START */}
        <Button size="small" variant="outlined" color="error" disabled={actions.isClosing} startIcon={<CancelOutlinedIcon />} onClick={actions.handleOpenClosed} sx={styles.actionButton}>
          {t("closed")}
        </Button>
        {/* 1011 END */}
      </Box>
      <Box sx={styles.recordToolbar}>
        {/* 1011 START */}
        <Box sx={styles.recordCount}>
          {isLoading ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
              <CircularProgress size={14} />
              <Typography component="span" sx={styles.recordCount}>{t("ui.loading_created_receipts")}</Typography>
            </Box>
          ) : (
            <Typography component="span" sx={styles.recordCount}>{totalRecords} record(s) found</Typography>
          )}
          {selectedIds.length > 0 && (<Typography component="span" sx={styles.selectedCount}>{selectedIds.length} selected</Typography>)}
        </Box>
        {/* 1011 END */}
        <Box sx={styles.viewSwitch}>
          {/* GRID / TABLE */}
          <Tooltip title={viewMode === "table" ? "Grid View" : "Table View"}>
            <IconButton size="small" onClick={() => setViewMode((current) => current === "table" ? "grid" : "table")} sx={styles.gridButton}>
              {viewMode === "table" ? (<GridViewOutlinedIcon fontSize="small" />) : (<TableRowsOutlinedIcon fontSize="small" />)}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      {/* 1011 START */}
      {apiError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={reload}>
              {t("efile.note.pagination.retry")}
            </Button>
          }
          sx={{ mx: 1.7, mt: 1 }}
        >
          {apiError}
        </Alert>
      ) : null}
      {actions.actionWarning ? (
        <Alert severity="warning" onClose={actions.clearWarning} sx={{ mx: 1.7, mt: 1 }}>
          {actions.actionWarning}
        </Alert>
      ) : null}
      {/* 1011 END */}
      {/* TABLE VIEW*/}
      {viewMode === "table" ? (<Box sx={styles.tableContainer}>
          <Box component="table" sx={styles.table}>
            {/* TABLE HEAD */}
            <Box component="thead">
              <Box component="tr">
                <Box component="th" sx={styles.checkboxHeader}>
                  <Checkbox size="small" checked={allSelected} onChange={handleToggleAll} sx={styles.headerCheckbox} />
                </Box>
                {columns.map((column) => (<Box key={column} component="th" sx={styles.tableHeader}>
                  {tl(column)}
                </Box>))}
              </Box>
            </Box>
            {/* TABLE BODY */}
            {/* 1011 START */}
            <Box component="tbody">
              {isLoading && paginatedData.length === 0 ? (<Box component="tr">
                <Box component="td" colSpan={11} sx={styles.emptyCell}>
                  {t("ui.loading_created_receipts")}
                </Box>
              </Box>) : paginatedData.length === 0 ? (<Box component="tr">
                  <Box component="td" colSpan={11} sx={styles.emptyCell}>
                    {HINTS.COMMON.NO_DATA_IN_TABLE}
                  </Box>
                </Box>) : (paginatedData.map((row) => (<Box component="tr" key={row.id} sx={styles.row(selectedIds.includes(row.id))}>
                  {/* CHECKBOX */}
                  <Box component="td" sx={styles.checkboxCell}>
                    <Checkbox size="small" checked={selectedIds.includes(row.id)} onChange={() => handleToggleRow(row.id)} />
                  </Box>
                  {/* COMP NO */}
                  <TableCell value={row.compNo} />
                  {/* DOCUMENT NO */}
                  <TableCell value={row.documentNo} />
                  {/* RECEIPT NO */}
                  <Box component="td" onClick={() => handleViewReceipt(row)} sx={styles.receiptNo}>
                    {row.receiptNo}
                  </Box>
                  {/* SUBJECT */}
                  <TableCell value={row.subject} />
                  {/* SENDER */}
                  <TableCell value={row.sender} />
                  {/* Create BY */}
                  <TableCell value={row.createdBy} />
                  {/* Create ON */}
                  <TableCell value={row.createdOn} />
                  {/* REMARKS */}
                  <TableCell value={row.remarks} />
                </Box>)))}
            </Box>
            {/* 1011 END */}
          </Box>
        </Box>) : (
        /* GRID VIEW*/
        /* 1011 START */
        <Box sx={styles.gridContainer}>
          {isLoading && paginatedData.length === 0 ? (<Typography sx={styles.emptyCell}>
            {t("ui.loading_created_receipts")}
          </Typography>) : paginatedData.length === 0 ? (<Typography sx={styles.emptyCell}>
              {HINTS.COMMON.NO_DATA}
            </Typography>) : (<Box sx={styles.grid}>
              {paginatedData.map((receipt) => (<ReceiptGridCard key={receipt.id} receipt={receipt} selected={selectedIds.includes(receipt.id)} onSelect={() => handleToggleRow(receipt.id)} onView={() => handleViewReceipt(receipt)} />))}
            </Box>)}
        </Box>
        /* 1011 END */
      )}
      {/* FOOTER */}
      <Box sx={styles.footer}>
        <Box>
          Showing{" "}
          {showingFrom} to{" "}
          {showingTo} of{" "}
          {totalRecords} entries
        </Box>
        <Box component="select" value={rowsPerPage} onChange={(event) => changeRowsPerPage(Number(event.target.value))} sx={styles.rowsSelect}>
          <option value={10}>
            10
          </option>
          <option value={20}>
            20
          </option>
          <option value={50}>
            50
          </option>
          <option value={100}>
            100
          </option>
        </Box>
        <Box sx={styles.spacer} />
        {/* 1011 START */}
        <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />
        {/* 1011 END */}
      </Box>
    </Box>
    {/* FILTER */}
    <ReceiptFilterDialog open={filterOpen} onClose={() => setFilterOpen(false)} filters={filters} onApply={handleApplyFilter} onReset={handleResetFilter} />
    {/* PUT IN FILE */}
    {/* 1826 START */}
    <PutInFileDialog
      open={actions.putInFileOpen}
      onClose={actions.handlePutInFileClose}
      selectedReceipts={selectedReceipts}
      onSuccess={actions.handlePutInFileSuccess}
    />
    {/* 1826 END */}
    {/* CLOSED RECEIPT */}

    <ClosedReceiptDialog
      open={actions.closedReceiptOpen}
      selectedReceipts={selectedReceipts}
      isSubmitting={actions.isClosing}
      errorMessage={actions.closeError}
      onClose={actions.handleCloseDialog}
      onConfirm={actions.handleConfirmClosed}
    />
  </Box>);
};

export default ReceiptCreated;

const TableCell = ({ value, }) => {
  return (<Box component="td" sx={styles.cell}>
    {value || "—"}
  </Box>);
};

const Pagination = ({ currentPage, totalPages, onPageChange, }) => {
  return (<Box sx={styles.pagination}>
    {/* FIRST */}
    <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(1)}>
      «
    </PaginationButton>
    {/* PREVIOUS */}
    <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(Math.max(1, currentPage - 1))}>
      ‹
    </PaginationButton>
    {/* PAGE NUMBERS */}
    {Array.from({
      length: totalPages,
    }, (_, index) => index + 1).map((page) => (<PaginationButton key={page} active={page === currentPage} onClick={() => onPageChange(page)}>
      {page}
    </PaginationButton>))}
    {/* NEXT */}
    <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}>
      ›
    </PaginationButton>
    {/* LAST */}
    <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(totalPages)}>
      »
    </PaginationButton>
  </Box>);
};
const PaginationButton = ({ children, onClick, disabled = false, active = false, }) => {
  return (<Box component="button" type="button" disabled={disabled} onClick={onClick} sx={styles.paginationButton(active, disabled)}>
    {children}
  </Box>);
};