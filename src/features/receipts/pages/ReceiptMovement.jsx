import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
// 1011 START
import { useParams } from "react-router-dom";
import { HINTS } from "../../../constants/messages";
import { Alert, Box, Button, CircularProgress, TextField, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import useReceiptMovement from "../hooks/useReceiptMovement";
import { receiptMovementStyles as styles } from "../styles/ReceiptMovement.styles";
// 1011 END

const columns = [
  "Sent By",
  "Sent On",
  "Sent To",
  "Action",
  "Remarks",
  "Movement Type",
];

const ReceiptMovement = () => {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  const { id } = useParams();

  // 1011 START
  const {
    routeId,
    search,
    handleSearchChange,
    isLoading,
    apiError,
    reload,
    goBack,
    paginatedData,
    totalRecords,
    totalPages,
    safePage,
    showingFrom,
    showingTo,
    rowsPerPage,
    changeRowsPerPage,
    changePage,
  } = useReceiptMovement(id);
  // 1011 END

  return (<Box sx={styles.page}>
    <Box sx={styles.workspace}>
      {/* =========================
            PAGE HEADER
        ========================== */}

      <Box sx={styles.header}>
        <Box sx={styles.headingLeft}>
          <DescriptionOutlinedIcon sx={styles.headerIcon} />
          <Box sx={styles.headingText}>
            <Typography sx={styles.crumb}>{t("ui.ereceipt_view")}</Typography>
            <Typography sx={styles.title}>{t("receipt.heading.movementhistory")}</Typography>
          </Box>
        </Box>
        <Box sx={styles.spacer} />

        <TextField size="small" placeholder={t("ui.search_movement_2")} value={search} onChange={(event) => handleSearchChange(event.target.value)} sx={styles.search} />

        {/* 1011 START */}
        {routeId ? (
          <Button size="small" variant="outlined" startIcon={<RefreshRoundedIcon />} onClick={reload} sx={styles.backButton}>
            Refresh
          </Button>
        ) : null}
        {/* 1011 END */}

        <Button size="small" variant="outlined" startIcon={<ArrowBackOutlinedIcon />} onClick={goBack} sx={styles.backButton}>
          {t("efile.btn.back")}
        </Button>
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

      <Box sx={styles.panel}>
        <Box sx={styles.recordToolbar}>
          {/* 1011 START */}
          <Typography component="span" sx={styles.recordCount}>
            {isLoading ? (
              <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                <CircularProgress size={14} />
                <span>{t("ui.loading_movement_history")}</span>
              </Box>
            ) : (
              `${totalRecords} record(s) found`
            )}
          </Typography>
          {/* 1011 END */}
          <Box sx={styles.recordCount}>
            <Box component="select" value={rowsPerPage} onChange={(event) => changeRowsPerPage(Number(event.target.value))} sx={styles.rowsSelect}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </Box>
            <Typography sx={styles.toolbarText}>{t("ui.entries_per_page_2")}</Typography>
          </Box>
        </Box>

        {/* =========================
            TABLE
        ========================== */}

        <Box sx={styles.tableWrapper}>
          <Box component="table" sx={styles.table}>
            <Box component="thead">
              <Box component="tr">
                {columns.map((column) => (<Box key={column} component="th" sx={styles.tableHeader}>
                  {tl(column)}
                </Box>))}
              </Box>
            </Box>

            {/* 1011 START */}
            <Box component="tbody">
              {isLoading && paginatedData.length === 0 ? (<Box component="tr">
                <Box component="td" colSpan={6} sx={styles.emptyCell}>
                  {t("ui.loading_movement_history")}
                </Box>
              </Box>) : paginatedData.length === 0 ? (<Box component="tr">
                <Box component="td" colSpan={6} sx={styles.emptyCell}>
                  {HINTS.RECEIPT.MOVEMENT_NO_HISTORY}
                </Box>
              </Box>) : (paginatedData.map((row) => (<Box component="tr" key={row.id} sx={styles.row}>
                <Box component="td" sx={styles.sentByCell}>
                  {row.sentBy || "—"}
                </Box>
                <TableCell value={row.sentOn} />
                <Box component="td" sx={styles.sentToCell}>
                  {row.sentTo || "—"}
                </Box>
                <TableCell value={row.action} />
                <TableCell value={row.remarks} />
                <TableCell value={row.movementType} />
              </Box>)))}
            </Box>
            {/* 1011 END */}
          </Box>
        </Box>
        {/* FOOTER */}
        <Box sx={styles.footer}>
          <Box>
            Showing{" "}
            {showingFrom} to{" "}
            {showingTo} of{" "}
            {totalRecords}{" "}
            {totalRecords === 1 ? "entry" : "entries"}
          </Box>

          <Box sx={styles.spacer} />

          {/* 1011 START */}
          <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={changePage} />
          {/* 1011 END */}
        </Box>
      </Box>
    </Box>
  </Box>);
};

export default ReceiptMovement;

/* TABLE CELL */
const TableCell = ({ value }) => {
  return (<Box component="td" sx={styles.cell}>
    {value || "—"}
  </Box>);
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  return (<Box sx={styles.pagination}>
    <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(1)}>
      «
    </PaginationButton>

    <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(Math.max(currentPage - 1, 1))}>
      ‹
    </PaginationButton>

    {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (<PaginationButton key={page} active={page === currentPage} onClick={() => onPageChange(page)}>
      {page}
    </PaginationButton>))}

    <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}>
      ›
    </PaginationButton>

    <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(totalPages)}>
      »
    </PaginationButton>
  </Box>);
};
const PaginationButton = ({ children, onClick, disabled = false, active = false }) => {
  return (<Box component="button" type="button" disabled={disabled} onClick={onClick} sx={styles.paginationButton(active, disabled)}>
    {children}
  </Box>);
};