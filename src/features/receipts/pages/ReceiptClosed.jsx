import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
// 1211 START
import { useState } from "react";
import { HINTS } from "../../../constants/messages";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Checkbox, CircularProgress, IconButton, InputAdornment, TextField, Tooltip, Typography } from "@mui/material";
// 1211 END
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
// 1211 START
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
// 1211 END
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import TableRowsOutlinedIcon from "@mui/icons-material/TableRowsOutlined";

import ReceiptClosedGridCard from "../components/ReceiptClosedGridCard";
import ReceiptClosedFilterDialog from "../components/ReceiptClosedFilterDialog";
// 1211 START
import useDebouncedValue from "../hooks/useDebouncedValue";
import useClosedReceipts from "../hooks/useClosedReceipts";
import useClosedReceiptFilters from "../hooks/useClosedReceiptFilters";
import useClosedReceiptPaging, { buildPageView } from "../hooks/useClosedReceiptPaging";
import useRowSelection from "../hooks/useRowSelection";
// 1211 END
import { receiptClosedStyles as styles } from "../styles/ReceiptClosed.styles";

/* =====================================================
   TABLE COLUMNS
===================================================== */
const columns = [
  "Comp. No.",
  "Document No.",
  "Receipt No.",
  "Subject",
  // "Priority",
  "Closed By",
  "Closed On",
  // "Closed Reason",
  "Remarks",
];

/* =====================================================
   COMPONENT
===================================================== */
const ReceiptClosed = () => {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  const navigate = useNavigate();

  /* =====================================================
     STATE & HOOKS
  ===================================================== */
  // 1211 START
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [viewMode, setViewMode] = useState("table");
  const [filterOpen, setFilterOpen] = useState(false);

  const { currentPage, setCurrentPage, rowsPerPage, changeRowsPerPage } =
    useClosedReceiptPaging();

  const {
    rows,
    recordsFiltered,
    error: apiError,
    isLoading,
    hasCurrentState,
    reload,
  } = useClosedReceipts({ currentPage, rowsPerPage, search: debouncedSearch });

  const { filters, applyFilters, resetFilters, hasActiveFilters, filteredRows } =
    useClosedReceiptFilters(rows);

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
  // 1211 END

  /* =====================================================
     HANDLERS
  ===================================================== */
  // 1211 START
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
    setCurrentPage(1);
    reload();
  };

  const handleViewReceipt = (row) => {
    const targetId = row?.encryptedDocumentId || row?.id || row;
    navigate(`/receipts/view/${encodeURIComponent(targetId)}`);
  };
  // 1211 END

  /* =====================================================
     UI
  ===================================================== */
  return (<Box sx={styles.page}>
    <Box sx={styles.workspace}>
      {/* =================================================
            HEADER
        ================================================== */}

      <Box sx={styles.header}>
        <Box sx={styles.headingLeft}>
          <DescriptionOutlinedIcon sx={styles.headerIcon} />
          <Box sx={styles.headingText}>
            <Typography sx={styles.crumb}>{t("ui.ereceipt_closed")}</Typography>
            <Typography sx={styles.title}>{t("ui.closed_receipts")}</Typography>
          </Box>
        </Box>
        <Box sx={styles.spacer} />

        {/* SEARCH */}

        <TextField size="small" value={search} placeholder={t("ui.search_in_table")} onChange={handleSearchChange} sx={styles.search} slotProps={{
          input: {
            endAdornment: (<InputAdornment position="end">
              <SearchIcon fontSize="small" />
            </InputAdornment>),
          },
        }} />

        {/* 1211 START */}
        {/* REFRESH */}

        <Tooltip title={t("ui.refresh_and_clear_filters")}>
          <IconButton size="small" onClick={handleRefresh} sx={styles.iconButton} aria-label={t("ui.refresh_closed_receipts")}>
            <RefreshRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        {/* 1211 END */}

        {/* FILTER */}

        <Tooltip title={t("ui.filter_closed_receipt")}>
          <IconButton size="small" onClick={() => setFilterOpen(true)} sx={hasActiveFilters
            ? styles.activeFilterButton
            : styles.iconButton}>
            <FilterAltOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>

      </Box>

      <Box sx={styles.recordToolbar}>
        {/* 1211 START */}
        <Box sx={styles.recordCount}>
          {isLoading ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
              <CircularProgress size={14} />
              <Typography component="span" sx={styles.recordCount}>{t("ui.loading_closed_receipts")}</Typography>
            </Box>
          ) : (
            <Typography component="span" sx={styles.recordCount}>{totalRecords} record(s) found</Typography>
          )}
          {selectedIds.length > 0 && (<Typography component="span" sx={styles.selectedCount}>{selectedIds.length} selected</Typography>)}
        </Box>
        {/* 1211 END */}
        <Box sx={styles.viewSwitch}>
          {/* GRID / TABLE */}

          <Tooltip title={viewMode === "table"
            ? "Grid View"
            : "Table View"}>
            <IconButton size="small" onClick={() => setViewMode((current) => current === "table"
              ? "grid"
              : "table")} sx={styles.gridButton}>
              {viewMode ===
                "table" ? (<GridViewOutlinedIcon fontSize="small" />) : (<TableRowsOutlinedIcon fontSize="small" />)}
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
      {/* 1011 END */}

      {/* =================================================
            TABLE / GRID
        ================================================== */}
      {viewMode ===
        "table" ? (<Box sx={styles.tableContainer}>
          <Box component="table" sx={styles.table}>
            {/* TABLE HEADER */}
            <Box component="thead">
              <Box component="tr">
                <Box component="th" sx={styles.checkboxHeader}>
                  <Checkbox size="small" checked={allSelected} onChange={toggleAllOnPage} sx={styles.headerCheckbox} />
                </Box>

                {columns.map((column) => (<Box key={column} component="th" sx={styles.tableHeader}>
                  {tl(column)}
                </Box>))}
              </Box>
            </Box>
            {/* TABLE BODY */}
            {/* 1211 START */}
            <Box component="tbody">
              {isLoading && paginatedData.length === 0 ? (<Box component="tr">
                <Box component="td" colSpan={10} sx={styles.emptyCell}>
                  {t("ui.loading_closed_receipts")}
                </Box>
              </Box>) : paginatedData.length ===
                0 ? (<Box component="tr">
                  <Box component="td" colSpan={10} sx={styles.emptyCell}>
                    {HINTS.RECEIPT.CLOSED_EMPTY}
                  </Box>
                </Box>) : (paginatedData.map((row) => (<Box component="tr" key={row.id} sx={styles.row(selectedIds.includes(row.id))}>
                  {/* CHECKBOX */}
                  <Box component="td" sx={styles.checkboxCell}>
                    <Checkbox size="small" checked={selectedIds.includes(row.id)} onChange={() => toggleRow(row.id)} />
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
                  {/* PRIORITY */}
                  {/* <Box component="td" sx={styles.cell}>
                    <Box component="span" sx={styles.priority(row.priority)}>
                      {row.priority || "—"}
                    </Box>
                  </Box> */}
                  {/* CLOSED BY */}
                  <TableCell value={row.closedBy} />
                  {/* CLOSED ON */}
                  <TableCell value={row.closedOn} />
                  {/* CLOSED REASON */}
                  {/* <TableCell value={row.closedReason} /> */}
                  {/* REMARKS */}
                  <TableCell value={row.remarks} />
                </Box>)))}
            </Box>
            {/* 1211 END */}
          </Box>
        </Box>) : (
        /* =================================================
           GRID VIEW
        ================================================== */
        /* 1211 START */
        <Box sx={styles.gridContainer}>
          {isLoading && paginatedData.length === 0 ? (<Typography sx={styles.emptyCell}>
            {t("ui.loading_closed_receipts")}
          </Typography>) : paginatedData.length ===
            0 ? (<Typography sx={styles.emptyCell}>
              {HINTS.RECEIPT.CLOSED_EMPTY}
            </Typography>) : (<Box sx={styles.grid}>
              {paginatedData.map((receipt) => (<ReceiptClosedGridCard key={receipt.id} receipt={receipt} selected={selectedIds.includes(receipt.id)} onSelect={() => toggleRow(receipt.id)} onView={() => handleViewReceipt(receipt)} />))}
            </Box>)}
        </Box>
        /* 1211 END */
      )}

      {/* =================================================
            FOOTER / PAGINATION
        ================================================== */}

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

        {/* 1211 START */}
        <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />
        {/* 1211 END */}
      </Box>

    </Box>

    {/* =================================================
            FILTER DIALOG
        ================================================== */}

    <ReceiptClosedFilterDialog open={filterOpen} filters={filters} onClose={() => setFilterOpen(false)} onApply={handleApplyFilter} onReset={handleResetFilter} />
  </Box>);
};

export default ReceiptClosed;

const TableCell = ({ value, }) => {
  return (<Box component="td" sx={styles.cell}>
    {value || "—"}
  </Box>);
};

const Pagination = ({ currentPage, totalPages, onPageChange, }) => {
  return (<Box sx={styles.pagination}>
    {/* FIRST PAGE */}

    <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(1)}>
      «
    </PaginationButton>

    {/* PREVIOUS */}

    <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(Math.max(currentPage - 1, 1))}>
      ‹
    </PaginationButton>

    {/* PAGE NUMBERS */}

    {Array.from({
      length: totalPages,
    }, (_, index) => index + 1).map((page) => (<PaginationButton key={page} active={page ===
      currentPage} onClick={() => onPageChange(page)}>
      {page}
    </PaginationButton>))}

    {/* NEXT */}

    <PaginationButton disabled={currentPage ===
      totalPages} onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}>
      ›
    </PaginationButton>

    {/* LAST */}

    <PaginationButton disabled={currentPage ===
      totalPages} onClick={() => onPageChange(totalPages)}>
      »
    </PaginationButton>
  </Box>);
};

const PaginationButton = ({ children, onClick, disabled = false, active = false, }) => {
  return (<Box component="button" type="button" disabled={disabled} onClick={onClick} sx={styles.paginationButton(active, disabled)}>
    {children}
  </Box>);
};