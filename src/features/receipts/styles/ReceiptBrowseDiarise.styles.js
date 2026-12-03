export const receiptBrowseDiariseStyles = {
  /* ===================================
     PAGE
  =================================== */
  page: {
    p: 0.8,
    width: "100%",
    minWidth: 0,
    minHeight: "calc(100vh - 60px)",
    display: "flex",
    flexDirection: "column",
    bgcolor: "background.default",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* ===================================
     HEADER
  =================================== */
  header: {
    minHeight: 44,
    px: 1.2,
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    display: "flex",
    alignItems: "center",
    gap: 1,
    boxShadow: (theme) => theme.palette.mode === "dark"
      ? "0 1px 5px rgba(0,0,0,0.35)"
      : "0 1px 4px rgba(0,0,0,0.06)",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  headerIcon: {
    bgcolor: "primary.main",
    color: "primary.contrastText",
    borderRadius: 0.7,
    p: 0.5,
    fontSize: 30,
  },
  title: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "text.primary",
  },
  breadcrumb: {
    color: "primary.main",
    fontSize: "0.9rem",
    fontWeight: 600,
  },
  /* ===================================
     MAIN
  =================================== */
  mainGrid: {
    mt: 0.7,
    flex: 1,
    minWidth: 0,
    display: "grid",
    gridTemplateColumns: {
      xs: "minmax(0, 1fr)",
      lg: "minmax(0, 1.02fr) minmax(0, 0.98fr)",
    },
    gap: 1,
  },
  panel: {
    minWidth: 0,
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    overflow: "hidden",
    transition: "background-color 0.25s ease, border-color 0.25s ease",
  },
  /* ===================================
     PDF SIDE
  =================================== */
  pdfPanel: {
    minWidth: 0,
    height: {
      xs: 550,
      lg: "calc(100vh - 125px)",
    },
    display: "flex",
    flexDirection: "column",
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    overflow: "hidden",
    transition: "background-color 0.25s ease, border-color 0.25s ease",
  },
  uploadBar: {
    minHeight: 44,
    px: 1,
    display: "flex",
    alignItems: "center",
    gap: 1,
    borderBottom: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  uploadTitle: {
    color: (theme) => theme.palette.mode === "dark"
      ? "#ff9b6a"
      : "#e85f27",
    fontSize: "0.78rem",
    fontWeight: 600,
  },
  spacer: {
    flex: 1,
  },
  uploadButton: {
    height: 32,
    px: 1.5,
    bgcolor: "#118a46",
    color: "#ffffff",
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "none",
    "&:hover": {
      bgcolor: "#0c733a",
    },
  },
  hiddenInput: {
    display: "none",
  },
  /* ===================================
     EMPTY PDF
  =================================== */
  pdfEmpty: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "#111827"
      : "#ffffff",
    color: "text.secondary",
  },
  emptyReceiptText: {
    color: (theme) => theme.palette.mode === "dark"
      ? "#475569"
      : "#dddddd",
    fontSize: {
      xs: "1.8rem",
      md: "2.5rem",
    },
    fontWeight: 700,
    letterSpacing: "1px",
    userSelect: "none",
  },
  pdfFrame: {
    width: "100%",
    flex: 1,
    minHeight: 0,
    border: 0,
    bgcolor: "#333333",
  },
  /* ===================================
     FORM HEADER
  =================================== */
  formHeader: {
    minHeight: 42,
    px: 1,
    display: "flex",
    alignItems: "center",
    bgcolor: "background.paper",
    color: "primary.main",
    fontSize: "0.9rem",
    fontWeight: 700,
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  /* ===================================
     SECTION TITLE
  =================================== */
  sectionTitle: {
    minHeight: 34,
    px: 1,
    display: "flex",
    alignItems: "center",
    gap: 0.6,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.055)"
      : "#e9edf1",
    color: "text.primary",
    borderBottom: "1px solid",
    borderColor: "divider",
    fontSize: "0.8rem",
    fontWeight: 700,
    "& svg": {
      fontSize: "1rem",
      color: "text.secondary",
    },
  },
  /* ===================================
     FORM GRID
  =================================== */
  formGrid: {
    p: 1.2,
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(2, minmax(0, 1fr))",
      xl: "repeat(3, minmax(0, 1fr))",
    },
    gap: 1.2,
    bgcolor: "background.paper",
    color: "text.primary",
  },
  categoryGrid: {
    p: 1.2,
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(2, minmax(0, 1fr))",
      xl: "repeat(3, minmax(0, 1fr))",
    },
    gap: 1.2,
    bgcolor: "background.paper",
    color: "text.primary",
  },
  /* ===================================
     LABEL
  =================================== */
  formLabel: {
    mb: 0.4,
    color: "text.primary",
    fontSize: "0.72rem",
    fontWeight: 500,
  },
  required: {
    color: (theme) => theme.palette.mode === "dark"
      ? "#ff6b6b"
      : "#e53935",
  },
  /* ===================================
     TEXT FIELD / SELECT
  =================================== */
  field: {
    "& .MuiOutlinedInput-root": {
      minHeight: 34,
      borderRadius: "5px",
      fontSize: "0.76rem",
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
          ? "rgba(255,255,255,0.035)"
          : "#f4f6f8",
      },
    },
    "& .MuiInputBase-input": {
      py: 0.75,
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
    "& .MuiSelect-select": {
      color: "text.primary",
    },
    "& .MuiSelect-icon": {
      color: "text.secondary",
    },
    "& .MuiSvgIcon-root": {
      color: "text.secondary",
    },
    '& input[type="date"]::-webkit-calendar-picker-indicator, & input[type="datetime-local"]::-webkit-calendar-picker-indicator': {
      cursor: "pointer",
      filter: (theme) => theme.palette.mode === "dark"
        ? "invert(1)"
        : "none",
      opacity: 0.75,
    },
  },
  /* ===================================
     TEXT AREA
  =================================== */
  textarea: {
    "& .MuiOutlinedInput-root": {
      borderRadius: "5px",
      fontSize: "0.76rem",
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
          ? "rgba(255,255,255,0.035)"
          : "#f4f6f8",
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
  },
  /* ===================================
     EXTERNAL ADDRESS
  =================================== */
  externalToggle: {
    ml: "auto",
    display: "flex",
    alignItems: "center",
    gap: 0.3,
    color: "text.primary",
    "& .MuiSwitch-track": {
      bgcolor: "text.secondary",
    },
    "& .MuiSwitch-switchBase.Mui-checked": {
      color: "primary.main",
    },
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
      bgcolor: "primary.main",
    },
  },
  externalLabel: {
    fontSize: "0.72rem",
    color: "text.secondary",
  },
  /* ===================================
     ACTIONS
  =================================== */
  actions: {
    px: 1,
    py: 0.8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 0.5,
    flexWrap: "wrap",
    borderTop: "1px solid",
    borderColor: "divider",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.025)"
      : "#fbfcfd",
    color: "text.primary",
  },
  actionButton: {
    height: 32,
    px: 1.3,
    borderRadius: "5px",
    fontSize: "0.73rem",
    fontWeight: 600,
    textTransform: "none",
  },
  /* ===================================
     GENERATE BUTTON
  =================================== */
  generateButton: {
    height: 32,
    px: 1.3,
    borderRadius: "5px",
    fontSize: "0.73rem",
    fontWeight: 600,
    textTransform: "none",
    bgcolor: "#f47b38",
    color: "#ffffff",
    "&:hover": {
      bgcolor: "#d9662d",
    },
    "&.Mui-disabled": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "#4b5563"
        : "#d1d5db",
      color: (theme) => theme.palette.mode === "dark"
        ? "#94a3b8"
        : "#7b8490",
    },
  },
};
