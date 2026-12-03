import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
// 1011 START
import { useState } from "react";
import { HINTS } from "../../../constants/messages";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SearchIcon from "@mui/icons-material/Search";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import TableRowsOutlinedIcon from "@mui/icons-material/TableRowsOutlined";
import ReceiptSentGridCard from "../components/ReceiptSentGridCard";
import ReceiptSentFilterDialog from "../components/ReceiptSentFilterDialog";
import useReceiptSent from "../hooks/useReceiptSent";
import { receiptSentStyles as styles } from "../styles/ReceiptSent.styles";
// 1011 END

const columns = [
  "Comp. No.",
  "Document No.",
  "Receipt No.",
  "Subject",
  "Priority",
  "Sent To",
  "Sent On",
  "Read On",
  "Due On",
  "Remarks",
];

const ReceiptSent = () => {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  /* =====================================================
     LOCAL UI STATE
  ===================================================== */
  // 1011 START
  const [viewMode, setViewMode] = useState("table");
  const [filterOpen, setFilterOpen] = useState(false);
  // 1011 END

  /* =====================================================
     DATA, FILTERS, SELECTION, ACTIONS
  ===================================================== */
  // 1011 START
  const {
    search,
    handleSearchChange,
    currentPage,
    changePage,
    rowsPerPage,
    changeRowsPerPage,
    totalRecords,
    totalPages,
    showingFrom,
    showingTo,
    isLoading,
    apiError,
    reload,
    reset,
    filters,
    hasActiveFilters,
    applyFilters,
    resetFilters,
    paginatedData,
    selectedIds,
    allSelected,
    toggleRow,
    toggleAllOnPage,
    viewReceipt,
  } = useReceiptSent();
  // 1011 END

  return (<Box sx={styles.page}>
    <Box sx={styles.workspace}>
      {/* HEADER */}

      <Box sx={styles.header}>
        <Box sx={styles.headingLeft}>
          <DescriptionOutlinedIcon sx={styles.headerIcon} />
          <Box sx={styles.headingText}>
            <Typography sx={styles.crumb}>{t("ui.ereceipt_sent")}</Typography>
            <Typography sx={styles.title}>{t("ui.sent_receipts")}</Typography>
          </Box>
        </Box>
        <Box sx={styles.spacer} />

        {/* SEARCH */}

        <TextField size="small" value={search} placeholder={t("ui.search_by_subject")} onChange={(event) => handleSearchChange(event.target.value)} sx={styles.search} slotProps={{
          input: {
            endAdornment: (<InputAdornment position="end">
              <SearchIcon fontSize="small" />
            </InputAdornment>),
          },
        }} />

        {/* REFRESH */}

        {/* 1011 START */}
        <Tooltip title={t("ui.refresh_and_clear_filters")}>
          <IconButton size="small" onClick={reset} sx={styles.iconButton} aria-label={t("ui.refresh_sent_receipts")}>
            <RefreshRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        {/* 1011 END */}

        {/* FILTER */}

        <Tooltip title={t("ui.filter")}>
          <IconButton size="small" onClick={() => setFilterOpen(true)} sx={{
            ...styles.iconButton,
            bgcolor: hasActiveFilters ? "#0878c9" : "#fff",
            color: hasActiveFilters ? "#fff" : "#536271",
          }}>
            <FilterAltOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={styles.recordToolbar}>
        {/* 1011 START */}
        <Box sx={styles.recordCount}>
          {isLoading ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
              <CircularProgress size={14} />
              <Typography component="span" sx={styles.recordCount}>{t("ui.loading_sent_receipts")}</Typography>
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
      {/* 1011 END */}

      {/* TABLE / GRID */}

      {viewMode === "table" ? (<Box sx={styles.tableContainer}>
        <Box component="table" sx={styles.table}>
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

          <Box component="tbody">
            {/* 1011 START */}
            {isLoading && paginatedData.length === 0 ? (<Box component="tr">
              <Box component="td" colSpan={11} sx={styles.emptyCell}>
                {t("ui.loading_sent_receipts")}
              </Box>
            </Box>) : paginatedData.length === 0 ? (<Box component="tr">
              <Box component="td" colSpan={11} sx={styles.emptyCell}>
                {HINTS.COMMON.NO_DATA_IN_TABLE}
              </Box>
            </Box>) : (paginatedData.map((row) => (<Box component="tr" key={row.id} sx={styles.row(selectedIds.includes(row.id))}>
              <Box component="td" sx={styles.checkboxCell}>
                <Checkbox size="small" checked={selectedIds.includes(row.id)} onChange={() => toggleRow(row.id)} />
              </Box>

              <TableCell value={row.compNo} />

              <TableCell value={row.documentNo} />

              <Box component="td" onClick={() => viewReceipt(row)} sx={styles.receiptNo}>
                {row.receiptNo}
              </Box>

              <TableCell value={row.subject} />

              <Box component="td" sx={styles.cell}>
                <Box component="span" sx={styles.priority(row.priority)}>
                  {row.priority || "—"}
                </Box>
              </Box>

              <Box component="td" sx={styles.sentToCell}>
                {row.sentTo || "—"}
              </Box>

              <TableCell value={row.sentOn} />

              <TableCell value={row.readOn} />

              <TableCell value={row.dueOn} />

              <TableCell value={row.remarks} />
            </Box>)))}
            {/* 1011 END */}
          </Box>
        </Box>
      </Box>) : (<Box sx={{
        ...styles.tableContainer,
        p: 1.5,
      }}>
        {/* 1011 START */}
        {isLoading && paginatedData.length === 0 ? (<Typography sx={styles.emptyCell}>
          {t("ui.loading_sent_receipts")}
        </Typography>) : paginatedData.length === 0 ? (<Typography sx={styles.emptyCell}>
          {HINTS.COMMON.NO_DATA}
        </Typography>) : (<Box sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(auto-fill, minmax(290px, 1fr))",
          },
          gap: 1.5,
        }}>
          {paginatedData.map((receipt) => (<ReceiptSentGridCard key={receipt.id} receipt={receipt} selected={selectedIds.includes(receipt.id)} onSelect={() => toggleRow(receipt.id)} onView={() => viewReceipt(receipt)} />))}
        </Box>)}
        {/* 1011 END */}
      </Box>)}

      {/* FOOTER */}

      <Box sx={styles.footer}>
        <Box>
          Showing {showingFrom} to{" "}
          {showingTo} of{" "}
          {totalRecords} entries
        </Box>

        <Box component="select" value={rowsPerPage} onChange={(event) => changeRowsPerPage(Number(event.target.value))} sx={styles.rowsSelect}>
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </Box>

        <Box sx={styles.spacer} />

        {/* 1011 START */}
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage} />
        {/* 1011 END */}
      </Box>
    </Box>

    {/* FILTER DIALOG */}

    <ReceiptSentFilterDialog
      open={filterOpen}
      onClose={() => setFilterOpen(false)}
      filters={filters}
      onApply={applyFilters}
      onReset={resetFilters}
    />
  </Box>);
};

export default ReceiptSent;

const TableCell = ({ value }) => (<Box component="td" sx={styles.cell}>
  {value || "—"}
</Box>);

const Pagination = ({ currentPage, totalPages, onPageChange }) => (<Box sx={styles.pagination}>
  <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(1)}>
    «
  </PaginationButton>

  <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(Math.max(1, currentPage - 1))}>
    ‹
  </PaginationButton>

  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (<PaginationButton key={page} active={page === currentPage} onClick={() => onPageChange(page)}>
    {page}
  </PaginationButton>))}

  <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}>
    ›
  </PaginationButton>

  <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(totalPages)}>
    »
  </PaginationButton>
</Box>);

const PaginationButton = ({ children, onClick, disabled = false, active = false }) => (<Box component="button" type="button" disabled={disabled} onClick={onClick} sx={styles.paginationButton(active, disabled)}>
  {children}
</Box>);