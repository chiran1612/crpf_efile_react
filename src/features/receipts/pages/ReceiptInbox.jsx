import { useState } from "react";
import { Alert, Box, Button, Checkbox, CircularProgress, IconButton, InputAdornment, MenuItem, Select, TextField, Tooltip, Typography } from "@mui/material";
import { AccessTimeOutlined, ArrowBackIosNewRounded, ArrowForwardIosRounded, AttachFileOutlined, CancelOutlined, DescriptionOutlined, GridViewRounded, InboxOutlined, ListRounded, MarkEmailReadOutlined, ReceiptLongOutlined, RefreshRounded, SearchRounded, SendOutlined, SortRounded, TuneRounded, VisibilityOutlined } from "@mui/icons-material";
import ReceiptGridCard from "../components/ReceiptGridCard";
import PutInFileDialog from "../components/PutInFileDialog";
import ClosedReceiptDialog from "../components/ClosedReceiptDialog";
import ReceiptFilterDialog from "../components/ReceiptFilterDialog";
// 1211 START
import useReceiptInbox from "../hooks/useReceiptInbox";
import { isRead, present } from "../../../utils/receiptInboxUtils";
// 1211 END
import { receiptInboxStyles as s } from "../styles/ReceiptInbox.styles";

const columnDefs = [
  { key: "compNo", label: "Comp. No." },
  { key: "documentNo", label: "Document No." },
  { key: "receiptNo", label: "Receipt No." },
  { key: "subject", label: "Subject" },
  { key: "priority", label: "Priority" },
  { key: "sentBy", label: "Sent By" },
  { key: "sentOn", label: "Sent On" },
  { key: "readOn", label: "Read On" },
  { key: "dueOn", label: "Due On" },
  { key: "remarks", label: "Remarks" },
];

const STATUS_OPTIONS = ["All", "Unread", "Read", "Needs Attention"];

export default function ReceiptInbox() {
  /* =====================================================
     LOCAL UI STATE
  ===================================================== */
  // 1211 START
  const [viewMode, setViewMode] = useState("table");
  const [filterOpen, setFilterOpen] = useState(false);
  const [showQuickFilters, setShowQuickFilters] = useState(false);
  // 1211 END

  /* =====================================================
     DATA, FILTERS, SELECTION, ACTIONS
  ===================================================== */
  // 1211 START
  const {
    search,
    handleSearchChange,
    changePage,
    rowsPerPage,
    changeRowsPerPage,
    safePage,
    totalPages,
    totalRecords,
    showingFrom,
    showingTo,
    sortKey,
    changeSort,
    isLoading,
    apiError,
    reload,
    filters,
    statusFilter,
    hasActiveFilters,
    changeStatusFilter,
    applyAdvancedFilters,
    resetAdvancedFilters,
    reset,
    paginatedData,
    selectedIds,
    selectedReceipts,
    allSelected,
    someSelected,
    toggleRow,
    toggleAllOnPage,
    clearSelection,
    stats,
    putInFileOpen,
    openPutInFile,
    closePutInFile,
    handlePutInFileSuccess,
    sendSelected,
    closedReceiptOpen,
    isClosing,
    closeError,
    openClosed,
    closeClosed,
    confirmClosed,
    openReceipt,
  } = useReceiptInbox();
  // 1211 END

  const sortHeader = (label, key) => (
    <Box component="button" type="button" sx={s.sortButton(sortKey === key)} onClick={() => changeSort(key)} aria-label={`Sort by ${label}`}>
      {label}<SortRounded sx={{ fontSize: 13, opacity: sortKey === key ? 1 : 0.45 }} />
    </Box>
  );

  const summaryCards = [
    { label: "Total Receipts", value: stats.total, sub: "In your inbox", icon: <ReceiptLongOutlined />, kind: "total" },
    { label: "Unread Receipts", value: stats.unread, sub: "Awaiting review", icon: <InboxOutlined />, kind: "unread" },
    { label: "Read Receipts", value: stats.read, sub: "Already opened", icon: <MarkEmailReadOutlined />, kind: "read" },
    { label: "Needs Attention", value: stats.attention, sub: "High priority or overdue", icon: <AccessTimeOutlined />, kind: "attention" },
  ];

  return (<Box sx={s.page} data-page="receipt-inbox">
    <Box component="header" sx={s.pageHeader}>
      <Box sx={s.headingLeft}>
        <Box sx={s.headingIcon}><ReceiptLongOutlined /></Box>
        <Box>
          <Box sx={s.breadcrumb}>eReceipt <Box component="span">/</Box> Receipts <Box component="span">/</Box> Inbox</Box>
          <Typography component="h1" sx={s.pageTitle}>Receipt Inbox</Typography>
          <Typography sx={s.pageSubtitle}>Review, track and manage receipts received at your desk.</Typography>
        </Box>
      </Box>
      <Box sx={s.headingActions}>
        {/* 1211 START */}
        <Tooltip title="Refresh and clear filters">
          <IconButton sx={s.iconButton} onClick={reset} aria-label="Reset Receipt Inbox filters"><RefreshRounded fontSize="small" /></IconButton>
        </Tooltip>
        {/* 1011 START */}
        <Box sx={s.mockLabel}>
          <Box component="span" sx={[s.mockDot, { bgcolor: apiError ? "#ef4444" : "#10ad7a" }]} />
          {isLoading ? "Loading..." : apiError ? "Error" : "Live API"}
        </Box>
        {/* 1011 END */}
        {/* 1211 END */}
      </Box>
    </Box>

    <Box sx={s.statsGrid}>
      {summaryCards.map((card) => (<Box key={card.kind} sx={s.statCard(card.kind)}>
        <Box sx={s.statIcon(card.kind)}>{card.icon}</Box>
        <Box sx={s.statText}>
          <Typography sx={s.statLabel}>{card.label}</Typography>
          <Typography sx={s.statValue}>{card.value}</Typography>
          <Typography sx={s.statSubtitle}>{card.sub}</Typography>
        </Box>
      </Box>))}
    </Box>

    <Box component="section" sx={s.panel}>
      <Box sx={s.toolbar}>
        <Box sx={s.toolbarTitle}>
          <Box sx={s.toolbarIcon}><DescriptionOutlined fontSize="small" /></Box>
          <Box>
            <Typography component="h2" sx={s.panelTitle}>Received Receipts</Typography>
            {/* 1211 START */}
            <Typography sx={s.panelSubtitle}>
              {isLoading ? (
                <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                  <CircularProgress size={12} />
                  <span>Loading inbox receipts...</span>
                </Box>
              ) : (
                `${totalRecords} record(s) found`
              )}
            </Typography>
            {/* 1211 END */}
          </Box>
        </Box>
        <Box sx={s.toolbarControls}>
          <TextField size="small" placeholder="Search receipt no., subject, sender..." value={search} onChange={(event) => handleSearchChange(event.target.value)} sx={s.searchField} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> }, htmlInput: { "aria-label": "Search receipts" } }} />
          <Tooltip title="Quick filters"><IconButton sx={s.iconButtonActive(showQuickFilters || hasActiveFilters)} onClick={() => setShowQuickFilters((value) => !value)} aria-label="Toggle quick filters"><TuneRounded fontSize="small" /></IconButton></Tooltip>
          <Box sx={s.viewSwitch} role="group" aria-label="Display mode">
            <Tooltip title="Table view"><IconButton sx={s.viewButton(viewMode === "table")} aria-label="Table view" aria-pressed={viewMode === "table"} onClick={() => setViewMode("table")}><ListRounded fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Grid view"><IconButton sx={s.viewButton(viewMode === "grid")} aria-label="Grid view" aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")}><GridViewRounded fontSize="small" /></IconButton></Tooltip>
          </Box>
          <Button sx={s.actionButton("file")} variant="outlined" size="small" startIcon={<AttachFileOutlined />} disabled={!selectedReceipts.length} onClick={openPutInFile}>Put in File</Button>
          <Button sx={s.actionButton("send")} variant="contained" size="small" startIcon={<SendOutlined />} disabled={!selectedReceipts.length} onClick={sendSelected}>Send</Button>
          {/* 1211 START */}
          <Button sx={s.actionButton("close")} variant="outlined" color="error" size="small" startIcon={<CancelOutlined />} disabled={!selectedReceipts.length || isClosing} onClick={openClosed}>Closed</Button>
          {/* 1211 END */}
        </Box>
      </Box>

      {/* 1011 START */}
      {apiError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={reload}>
              Retry
            </Button>
          }
          sx={{ mx: 1.8, mb: 1.2 }}
        >
          {apiError}
        </Alert>
      ) : null}
      {/* 1011 END */}

      {showQuickFilters && (<Box sx={s.filterRow}>
        <Typography component="label" sx={s.filterLabel}>Receipt Status</Typography>
        <Select size="small" value={statusFilter} sx={s.statusSelect} onChange={(event) => changeStatusFilter(event.target.value)}>
          {STATUS_OPTIONS.map((status) => <MenuItem value={status} key={status}>{status === "All" ? "All Statuses" : status}</MenuItem>)}
        </Select>
        <Button variant="text" size="small" onClick={() => setFilterOpen(true)}>Advanced filters</Button>
        {hasActiveFilters && <Button variant="text" size="small" onClick={reset}>Clear filters</Button>}
      </Box>)}

      {selectedReceipts.length > 0 && (<Box sx={s.selectionBar}>
        <strong>{selectedReceipts.length}</strong> receipt(s) selected
        <Box component="button" type="button" sx={s.clearSelection} onClick={clearSelection}>Clear selection</Box>
      </Box>)}

      {viewMode === "table" ? (<Box sx={s.tableScroll}>
        <Box component="table" sx={s.table}>
          <Box component="thead"><Box component="tr">
            <Box component="th" sx={s.checkboxHeader}>
              <Checkbox size="small" sx={s.headerCheckbox} checked={allSelected} indeterminate={!allSelected && someSelected} onChange={toggleAllOnPage} slotProps={{ input: { "aria-label": "Select receipts on this page" } }} />
            </Box>
            {columnDefs.map((column) => (<Box component="th" key={column.key} sx={s.tableHeader}>{sortHeader(column.label, column.key)}</Box>))}
            <Box component="th" sx={s.tableHeader}>Actions</Box>
          </Box></Box>
          <Box component="tbody">
            {paginatedData.map((receipt) => (<Box component="tr" key={receipt.id} sx={s.tableRow(selectedIds.includes(receipt.id), !isRead(receipt))}>
              <Box component="td" sx={s.checkboxCell}>
                <Checkbox size="small" checked={selectedIds.includes(receipt.id)} onChange={() => toggleRow(receipt.id)} slotProps={{ input: { "aria-label": `Select receipt ${receipt.receiptNo}` } }} />
              </Box>
              <Box component="td" sx={s.compCell}>{receipt.compNo}</Box>
              <Box component="td" sx={s.tableCell}>{receipt.documentNo || "—"}</Box>
              {/* 1211 START */}
              <Box component="td" sx={s.tableCell}>
                <Box component="button" type="button" sx={s.receiptLink} onClick={() => openReceipt(receipt)}>{receipt.receiptNo}</Box>
              </Box>
              {/* 1211 END */}
              <Box component="td" sx={s.subjectCell}>{receipt.subject || "—"}</Box>
              <Box component="td" sx={s.tableCell}><Box component="span" sx={s.priorityBadge(String(receipt.priority))}>{receipt.priority || "Normal"}</Box></Box>
              <Box component="td" sx={s.tableCell}>{receipt.sentBy || "—"}</Box>
              <Box component="td" sx={s.tableCell}>{receipt.sentOn || "—"}</Box>
              <Box component="td" sx={s.tableCell}>{present(receipt.readOn) ? receipt.readOn : "—"}</Box>
              <Box component="td" sx={s.tableCell}>{present(receipt.dueOn) ? receipt.dueOn : "—"}</Box>
              <Box component="td" sx={s.remarksCell}>{receipt.remarks || "—"}</Box>
              {/* 1211 START */}
              <Box component="td" sx={s.checkboxCell}>
                <Tooltip title="View receipt"><IconButton size="small" aria-label={`View ${receipt.receiptNo}`} onClick={() => openReceipt(receipt)}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip>
              </Box>
              {/* 1211 END */}
            </Box>))}
          </Box>
        </Box>
        {/* 1211 START */}
        {isLoading && paginatedData.length === 0 ? (<Box sx={s.emptyState}><CircularProgress size={24} />
          <Typography component="h3" sx={s.emptyTitle}>Loading inbox receipts...</Typography>
        </Box>) : paginatedData.length === 0 && (<Box sx={s.emptyState}><InboxOutlined sx={{ fontSize: 35 }} />
          <Typography component="h3" sx={s.emptyTitle}>No receipts found</Typography>
          <Typography sx={s.emptySubtitle}>Try another search or filter.</Typography>
          <Button size="small" onClick={reset}>Reset filters</Button>
        </Box>)}
        {/* 1211 END */}
      </Box>) : (<Box sx={s.gridArea}>
        <Box sx={s.gridTop}>
          <Checkbox size="small" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={toggleAllOnPage} />
          <Typography>Select all receipts on this page</Typography>
          <Typography sx={{ ml: "auto" }}>{paginatedData.length} displayed</Typography>
        </Box>
        <Box sx={s.gridCards}>
          {paginatedData.map((receipt) => (<Box key={receipt.id} sx={s.gridCard}>
            <ReceiptGridCard receipt={receipt} selected={selectedIds.includes(receipt.id)} onSelect={() => toggleRow(receipt.id)} />
            {/* 1211 START */}
            <Button size="small" sx={s.gridViewAction} startIcon={<VisibilityOutlined />} onClick={() => openReceipt(receipt)}>View receipt</Button>
            {/* 1211 END */}
          </Box>))}
        </Box>
        {/* 1211 START */}
        {isLoading && paginatedData.length === 0 ? (
          <Box sx={s.emptyState}><CircularProgress size={24} /><Typography>Loading inbox receipts...</Typography></Box>
        ) : paginatedData.length === 0 && <Box sx={s.emptyState}><InboxOutlined /><Typography>No receipts found</Typography><Button onClick={reset}>Reset filters</Button></Box>}
        {/* 1211 END */}
      </Box>)}

      <Box component="footer" sx={s.paginationFooter}>
        <Typography sx={s.footerSummary}>Showing <strong>{showingFrom}–{showingTo}</strong> of <strong>{totalRecords}</strong> entries</Typography>
        <Box sx={s.paginationControls}>
          <Typography sx={s.paginationLabel}>Rows per page</Typography>
          <Select size="small" value={rowsPerPage} sx={s.rowsPerPageSelect} onChange={(event) => changeRowsPerPage(Number(event.target.value))}>
            {[10, 20, 50, 100].map((size) => <MenuItem key={size} value={size}>{size}</MenuItem>)}
          </Select>
          <Typography sx={s.pageCounter}>Page {safePage} of {totalPages}</Typography>
          <IconButton size="small" sx={s.paginationArrow} disabled={safePage <= 1} aria-label="Previous page" onClick={() => changePage(safePage - 1)}><ArrowBackIosNewRounded fontSize="small" /></IconButton>
          <IconButton size="small" sx={s.paginationArrow} disabled={safePage >= totalPages} aria-label="Next page" onClick={() => changePage(safePage + 1)}><ArrowForwardIosRounded fontSize="small" /></IconButton>
        </Box>
      </Box>
    </Box>

    <ReceiptFilterDialog
      open={filterOpen}
      onClose={() => setFilterOpen(false)}
      filters={filters}
      onApply={(value) => {
        applyAdvancedFilters(value);
        setFilterOpen(false);
      }}
      onReset={resetAdvancedFilters}
    />

    {/* 1826 START */}
    <PutInFileDialog
      open={putInFileOpen}
      onClose={closePutInFile}
      selectedReceipts={selectedReceipts}
      onSuccess={handlePutInFileSuccess}
    />
    {/* 1826 END */}

    {/* 1211 START */}
    <ClosedReceiptDialog
      open={closedReceiptOpen}
      selectedReceipts={selectedReceipts}
      isSubmitting={isClosing}
      errorMessage={closeError}
      onClose={closeClosed}
      onConfirm={confirmClosed}
    />
    {/* 1211 END */}
  </Box>);
}