import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { ERRORS } from "../../../constants/messages";

import { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  TextField,
  Typography
} from "@mui/material";

import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";

const ReopenFileDialog = ({
  open,
  selectedFile,
  onClose,
  onConfirm,
  isSubmitting = false,
  errorMessage = ""
}) => {
  const { t } = useAppTranslation();
  const [remarks, setRemarks] = useState("");
  const [validationError, setValidationError] = useState("");

  const resetDialogFields = () => {
    setRemarks("");
    setValidationError("");
  };

  useEffect(() => {
    if (!open) resetDialogFields();
  }, [open]);

  const handleClose = () => {
    if (isSubmitting) return;

    resetDialogFields();
    onClose();
  };

  const handleSubmit = () => {
    if (isSubmitting) return;

    if (!remarks.trim()) {
      setValidationError(ERRORS.COMMON.ENTER_REMARKS);
      return;
    }

    setValidationError("");
    onConfirm(remarks.trim());
  };

  const activeError = errorMessage || validationError;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth={false}
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: { xs: "95vw", sm: 730 },
            borderRadius: "9px",
            overflow: "hidden"
          }
        },
        transition: {
          onExited: resetDialogFields
        }
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#0868b5",
          color: "#fff",
          padding: "12px 16px"
        }}
      >
        <Typography sx={{ fontSize: 16, fontWeight: 700 }}>
          {t("efile.modal.reopenfile")}
        </Typography>

        <Box sx={{ flex: 1 }} />

        <IconButton
          size="small"
          disabled={isSubmitting}
          onClick={handleClose}
          sx={{
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.7)",
            borderRadius: "5px",
            padding: "3px"
          }}
        >
          <CloseOutlinedIcon sx={{ fontSize: "1rem" }} />
        </IconButton>
      </Box>

      <DialogContent sx={{ padding: "18px !important" }}>
        <Typography
          sx={{
            mb: 1.5,
            fontSize: "0.82rem",
            fontWeight: 500,
            color: "text.primary"
          }}
        >
          {t("efile.modal.reopenfilemsg")}
        </Typography>

        {activeError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {activeError}
          </Alert>
        )}

        {/* FILE DETAILS */}
        <Box
          sx={{
            width: "100%",
            overflowX: "auto",
            border: "1px solid #d4e0ec",
            borderRadius: "5px",
            mb: 2
          }}
        >
          <Box
            component="table"
            sx={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px",
              "& th": {
                backgroundColor: "#0868b5",
                color: "#fff",
                textAlign: "left",
                padding: "10px 12px",
                fontWeight: 700,
                borderRight: "1px solid #d4e0ec"
              },
              "& td": {
                padding: "10px 12px",
                borderTop: "1px solid #d4e0ec",
                borderRight: "1px solid #d4e0ec",
                color: "#263548"
              },
              "& th:last-child, & td:last-child": {
                borderRight: "none"
              }
            }}
          >
            <Box component="thead">
              <Box component="tr">
                <Box component="th">{t("efile.table.compno")}</Box>
                <Box component="th">{t("efile.table.fileno")}</Box>
                <Box component="th">{t("ui.subject")}</Box>
              </Box>
            </Box>

            <Box component="tbody">
              <Box component="tr">
                <Box component="td">
                  {selectedFile?.computerNumber || "—"}
                </Box>
                <Box component="td">
                  {selectedFile?.fileNumber ||
                    selectedFile?.fileNo ||
                    "—"}
                </Box>
                <Box component="td">
                  {selectedFile?.subject || "—"}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* REMARKS */}
        <Box>
          <Typography
            sx={{
              fontSize: "13px",
              fontWeight: 500,
              mb: 0.7
            }}
          >
            Remarks
            <Box component="span" sx={{ color: "error.main", ml: 0.2 }}>
              *
            </Box>
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={3}
            size="small"
            disabled={isSubmitting}
            placeholder={t("ui.enter_reason_for_reopening")}
            value={remarks}
            inputProps={{ maxLength: 1000 }}
            onChange={(event) => {
              setRemarks(event.target.value);
              if (validationError) setValidationError("");
            }}
          />
        </Box>
      </DialogContent>

      {/* FOOTER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 1,
          padding: "12px 16px",
          borderTop: "1px solid #e0e7ef"
        }}
      >
        <Button
          variant="contained"
          color="primary"
          size="small"
          disabled={isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            "OK"
          )}
        </Button>  

        <Button
          variant="contained"
          color="error"
          size="small"
          disabled={isSubmitting}
          onClick={handleClose}
        >
          {t("efile.btn.cancel")}
        </Button>
      </Box>
    </Dialog>
  );
};

export default ReopenFileDialog;
