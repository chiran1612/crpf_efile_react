export const closedReceiptDialogStyles = {
  /* =========================
     DIALOG
  ========================= */
  dialogPaper: {
    borderRadius: "8px",
    overflow: "hidden",
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    backgroundImage: "none",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* =========================
     HEADER
  ========================= */
  header: {
    minHeight: 44,
    px: 1.5,
    display: "flex",
    alignItems: "center",
    bgcolor: "primary.main",
    color: "primary.contrastText",
    borderBottom: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.18)"
      : "primary.dark",
  },
  headerIcon: {
    fontSize: "1.1rem",
    mr: 0.8,
    color: "inherit",
  },
  headerTitle: {
    fontSize: "0.9rem",
    fontWeight: 600,
    color: "inherit",
  },
  spacer: {
    flex: 1,
  },
  // 1911 START
  closeIconButton: {
    width: 26,
    height: 26,
    borderRadius: "4px",
    border: "1px solid rgba(255,255,255,0.75)",
    color: "#ffffff",
    p: 0,
    "&:hover": {
      bgcolor: "rgba(255,255,255,0.15)",
      borderColor: "#ffffff",
    },
  },
  // 1911 END
  /* =========================
     CONTENT
  ========================= */
  content: {
    p: 2,
    bgcolor: "background.paper",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* =========================
     INFO BOX
  ========================= */
  infoBox: {
    mb: 2,
    p: 1,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.035)"
      : "#f8fafc",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: "6px",
  },
  infoText: {
    fontSize: "0.75rem",
    color: "text.secondary",
  },
  /* =========================
     TABLE
  ========================= */
  // 1911 START
  tableWrapper: {
    mb: 2,
    width: "100%",
    overflowX: "hidden",
    bgcolor: "background.paper",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: "4px",
  },
  table: {
    width: "100%",
    tableLayout: "fixed",
    borderCollapse: "collapse",
    fontSize: "0.8rem",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  tableHeader: {
    py: 1,
    px: 1.5,
    bgcolor: "primary.main",
    color: "#ffffff",
    textAlign: "left",
    whiteSpace: "nowrap",
    fontWeight: 600,
    borderRight: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.20)"
      : "#72add8",
    "&:last-child": {
      borderRight: "none",
    },
  },
  tableCell: {
    py: 1,
    px: 1.5,
    bgcolor: "background.paper",
    color: "text.primary",
    borderBottom: "1px solid",
    borderRight: "1px solid",
    borderColor: "divider",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    "&:last-child": {
      borderRight: "none",
    },
  },
  // 1911 END
  /* =========================
     FORM
  ========================= */
  formGrid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "1fr 1fr",
    },
    gap: 1.5,
  },
  fullWidthField: {
    gridColumn: {
      xs: "1",
      sm: "1 / -1",
    },
  },
  label: {
    mb: 0.5,
    fontSize: "0.74rem",
    fontWeight: 500,
    color: "text.primary",
  },
  /* =========================
     INPUT FIELD
  ========================= */
  field: {
    "& .MuiOutlinedInput-root": {
      borderRadius: "6px",
      fontSize: "0.8rem",
      bgcolor: "background.paper",
      color: "text.primary",
      "& fieldset": {
        borderColor: "divider",
      },
      "&:hover fieldset": {
        borderColor: "primary.main",
      },
      "&.Mui-focused fieldset": {
        borderColor: "primary.main",
        borderWidth: "1px",
      },
      "&.Mui-disabled": {
        bgcolor: (theme) => theme.palette.mode === "dark"
          ? "rgba(255,255,255,0.04)"
          : "#f5f7f9",
      },
    },
    "& .MuiInputBase-input": {
      color: "text.primary",
      "&::placeholder": {
        color: "text.secondary",
        opacity: 1,
      },
      "&.Mui-disabled": {
        WebkitTextFillColor: (theme) => theme.palette.mode === "dark"
          ? "#94a3b8"
          : "#6b7280",
      },
    },
    "& .MuiInputLabel-root": {
      color: "text.secondary",
      "&.Mui-focused": {
        color: "primary.main",
      },
    },
    "& .MuiSvgIcon-root": {
      color: "text.secondary",
    },
  },
  /* =========================
     FOOTER
  ========================= */
  footer: {
    px: 2,
    py: 1.5,
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 1,
    borderTop: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* =========================
     ACTION BUTTON
  ========================= */
  actionButton: {
    minWidth: 100,
    height: 34,
    borderRadius: "6px",
    fontSize: "0.76rem",
    fontWeight: 600,
    textTransform: "none",
  },
  // 1911 START
  okButton: {
    minWidth: "auto",
    px: 1.75,
    height: 30,
    borderRadius: "4px",
    fontSize: "0.8rem",
    fontWeight: 500,
    textTransform: "none",
    bgcolor: "#007bff",
    color: "#ffffff",
    boxShadow: "none",
    "&:hover": {
      bgcolor: "#0069d9",
      boxShadow: "none",
    },
  },
  cancelButton: {
    minWidth: "auto",
    px: 1.75,
    height: 30,
    borderRadius: "4px",
    fontSize: "0.8rem",
    fontWeight: 500,
    textTransform: "none",
    bgcolor: "#dc3545",
    color: "#ffffff",
    boxShadow: "none",
    "&:hover": {
      bgcolor: "#c82333",
      boxShadow: "none",
    },
  },
  questionText: {
    mb: 1.5,
    fontSize: "0.82rem",
    fontWeight: 500,
    color: "text.primary",
  },
  // 1911 END
};
