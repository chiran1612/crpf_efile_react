import { useAppTranslation } from "../../../hooks/useAppTranslation";
// 1211 START
import { useState } from "react";
import { Alert, Box, Button, CircularProgress, Dialog, DialogContent, IconButton, TextField, Typography } from "@mui/material";
import { ERRORS, HINTS } from "../../../constants/messages";
// 1211 END
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
// 1911 START
// Remove unused CancelOutlinedIcon and CheckCircleOutlineOutlinedIcon to match Image 3 dialog design
// 1911 END
import { closedReceiptDialogStyles as styles } from "../styles/ClosedReceiptDialog.styles";
// 1211 START
const ClosedReceiptDialog = ({
  open,
  selectedReceipts,
  onClose,
  onConfirm,
  isSubmitting = false,
  errorMessage = "",
}) => {
  const { t } = useAppTranslation();
  const [remarks, setRemarks] = useState("");
  const [validationError, setValidationError] = useState("");

  const resetDialogFields = () => {
    setRemarks("");
    setValidationError("");
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }
    resetDialogFields();
    onClose();
  };

  const handleSubmit = () => {
    if (isSubmitting) {
      return;
    }
    if (!remarks.trim()) {
      setValidationError(ERRORS.COMMON.ENTER_REMARKS);
      return;
    }
    setValidationError("");
    onConfirm({
      reason: "",
      remarks: remarks.trim(),
    });
  };

  const activeError = errorMessage || validationError;

  // 1911 START
  return (<Dialog
    open={open}
    onClose={handleClose}
    fullWidth
    maxWidth={false}
    slotProps={{
      paper: {
        sx: {
          ...styles.dialogPaper,
          width: "100%",
          maxWidth: { xs: "95vw", sm: 730 },
        },
      },
      transition: {
        onExited: resetDialogFields,
      },
    }}
  >
  {/* 1911 END */}
    {/* HEADER */}

    <Box sx={styles.header}>
      {/* 1911 START */}
      <Typography sx={styles.headerTitle}>
        {t("receipt.modal.closetitle")}
      </Typography>
      {/* 1911 END */}

      <Box sx={styles.spacer} />

      {/* 1911 START */}
      <IconButton size="small" disabled={isSubmitting} onClick={handleClose} sx={styles.closeIconButton}>
        <CloseOutlinedIcon sx={{ fontSize: "1rem" }} />
      </IconButton>
      {/* 1911 END */}
    </Box>

    <DialogContent sx={styles.content}>
      {/* 1911 START */}
      <Typography sx={styles.questionText || { mb: 1.5, fontSize: "0.82rem", fontWeight: 500, color: "text.primary" }}>
        {selectedReceipts.length > 1
          ? HINTS.RECEIPT.CLOSE_CONFIRM_MULTIPLE
          : HINTS.RECEIPT.CLOSE_CONFIRM_SINGLE}
      </Typography>
      {/* 1911 END */}

      {/* 1211 START */}
      {activeError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {activeError}
        </Alert>
      ) : null}
      {/* 1211 END */}

      {/* SELECTED RECEIPTS */}

      <Box sx={styles.tableWrapper}>
        <Box component="table" sx={styles.table}>
          <Box component="thead">
            <Box component="tr">
              {/* 1911 START */}
              <Box component="th" sx={{ ...styles.tableHeader, width: "30%" }}>
                {t("efile.table.compno")}
              </Box>

              <Box component="th" sx={{ ...styles.tableHeader, width: "45%" }}>
                {t("efile.table.receiptno")}
              </Box>

              <Box component="th" sx={{ ...styles.tableHeader, width: "25%" }}>
                Subject
              </Box>
              {/* 1911 END */}
            </Box>
          </Box>

          <Box component="tbody">
            {/* 1911 START */}
            {selectedReceipts.map((receipt, index) => (<Box component="tr" key={receipt.id || receipt.documentId || index}>
              <Box component="td" sx={styles.tableCell}>
                {receipt.compNo || "—"}
              </Box>

              <Box component="td" sx={styles.tableCell}>
                {receipt.receiptNo || receipt.documentNo || "—"}
              </Box>

              <Box component="td" sx={styles.tableCell}>
                {receipt.subject || "—"}
              </Box>
            </Box>))}
            {/* 1911 END */}
          </Box>
        </Box>
      </Box>

      {/* FORM */}

      <Box sx={styles.formGrid}>
        <Box sx={styles.fullWidthField}>
          {/* 1911 START */}
          <Typography sx={styles.label}>
            Remarks<Box component="span" sx={{ color: "error.main", ml: 0.2 }}>*</Box>
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={3}
            size="small"
            disabled={isSubmitting}
            placeholder={t("efile.placeholder.remarks")}
            value={remarks}
            onChange={(event) => {
              setRemarks(event.target.value);
              if (validationError) {
                setValidationError("");
              }
            }}
            sx={styles.field}
          />
          {/* 1911 END */}
        </Box>
      </Box>
    </DialogContent>

    {/* FOOTER */}

    <Box sx={styles.footer}>
      {/* 1911 START */}
      <Button
        variant="contained"
        color="primary"
        size="small"
        disabled={isSubmitting}
        onClick={handleSubmit}
        sx={styles.okButton}
      >
        {isSubmitting ? <CircularProgress size={16} color="inherit" /> : "OK"}
      </Button>

      <Button
        variant="contained"
        color="error"
        size="small"
        disabled={isSubmitting}
        onClick={handleClose}
        sx={styles.cancelButton}
      >
        {t("efile.btn.cancel")}
      </Button>
      {/* 1911 END */}
    </Box>
  </Dialog>);
};
export default ClosedReceiptDialog;
