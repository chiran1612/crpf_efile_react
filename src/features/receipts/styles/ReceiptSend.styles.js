export const receiptSendStyles = {
  /* =========================
     PAGE
  ========================== */
  page: {
    p: 0.8,
    width: "100%",
    minWidth: 0,
    minHeight: "calc(100vh - 60px)",
    display: "flex",
    flexDirection: "column",
    overflow: "visible",
    bgcolor: "background.default",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* =========================
     PAGE HEADER
  ========================== */
  pageHeader: {
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    minHeight: 44,
    px: 1.2,
    display: "flex",
    alignItems: "center",
    gap: 1,
    boxShadow: (theme) => theme.palette.mode === "dark"
      ? "0 1px 5px rgba(0,0,0,0.35)"
      : "0 1px 4px rgba(0,0,0,0.06)",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  pageHeaderIcon: {
    bgcolor: "primary.main",
    color: "primary.contrastText",
    borderRadius: 0.7,
    p: 0.5,
    fontSize: 30,
  },
  pageTitle: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "text.primary",
  },
  breadcrumbSlash: {
    color: "text.secondary",
  },
  breadcrumbActive: {
    color: "primary.main",
    fontWeight: 600,
    fontSize: "0.9rem",
  },
  /* =========================
     MAIN CONTENT
  ========================== */
  mainContent: {
    mt: 0.7,
    width: "100%",
    minWidth: 0,
    display: "grid",
    gridTemplateColumns: {
      xs: "minmax(0, 1fr)",
      lg: "minmax(0, 1fr) minmax(0, 1fr)",
    },
    gap: 1,
    alignItems: "start",
    overflow: "visible",
  },
  /* =========================
     PANEL
  ========================== */
  panel: {
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    width: "100%",
    minWidth: 0,
    overflow: "visible",
    transition: "background-color 0.25s ease, border-color 0.25s ease",
  },
  /* =========================
     SECTION TITLE
  ========================== */
  sectionTitle: {
    minHeight: 40,
    px: 1.2,
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
  },
  sectionTitleText: {
    color: "primary.main",
    fontSize: "0.9rem",
    fontWeight: 600,
  },
  /* =========================
     TABS
  ========================== */
  tabsContainer: {
    px: 1,
    width: "100%",
    minWidth: 0,
    display: "flex",
    overflowX: "auto",
    overflowY: "hidden",
    whiteSpace: "nowrap",
    WebkitOverflowScrolling: "touch",
    borderBottom: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    scrollbarWidth: "thin",
    "& > button": {
      flexShrink: 0,
    },
  },
  tab: (active) => ({
    border: 0,
    borderBottom: "2px solid",
    borderBottomColor: active
      ? "primary.main"
      : "transparent",
    bgcolor: "transparent",
    px: 1.5,
    py: 1.1,
    color: active
      ? "primary.main"
      : "text.primary",
    fontSize: "0.8rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "background-color 0.2s ease, color 0.2s ease",
    "&:hover": {
      color: "primary.main",
      bgcolor: "action.hover",
    },
  }),
  /* =========================
     TOOLBAR
  ========================== */
  toolbar: {
    p: 1,
    display: "flex",
    alignItems: "center",
    gap: 0.8,
    flexWrap: "wrap",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  toolbarText: {
    fontSize: "0.72rem",
    color: "text.secondary",
  },
  spacer: {
    flex: 1,
  },
  /* =========================
     NATIVE SELECT
  ========================== */
  nativeSelect: {
    height: 30,
    minWidth: 55,
    px: 0.6,
    border: "1px solid",
    borderColor: "divider",
    borderRadius: "5px",
    bgcolor: "background.paper",
    color: "text.primary",
    fontFamily: "inherit",
    fontSize: "0.75rem",
    outline: 0,
    cursor: "pointer",
    "&:hover": {
      borderColor: "primary.main",
    },
    "&:focus": {
      borderColor: "primary.main",
    },
    "& option": {
      bgcolor: "background.paper",
      color: "text.primary",
    },
  },
  /* =========================
     RECIPIENT SEARCH
  ========================== */
  recipientSearch: {
    width: {
      xs: "100%",
      sm: 185,
    },
    "& .MuiOutlinedInput-root": {
      height: 30,
      bgcolor: "background.paper",
      color: "text.primary",
      borderRadius: "6px",
      fontSize: "0.8rem",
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
    },
    "& .MuiInputBase-input": {
      color: "text.primary",
      "&::placeholder": {
        color: "text.secondary",
        opacity: 1,
      },
    },
    "& .MuiSvgIcon-root": {
      color: "text.secondary",
    },
  },
  /* =========================
     DOCUMENT SEARCH
  ========================== */
  documentSearch: {
    width: {
      xs: "100%",
      sm: 175,
    },
    "& .MuiOutlinedInput-root": {
      height: 30,
      bgcolor: "background.paper",
      color: "text.primary",
      borderRadius: "6px",
      fontSize: "0.8rem",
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
    },
    "& .MuiInputBase-input": {
      color: "text.primary",
      "&::placeholder": {
        color: "text.secondary",
        opacity: 1,
      },
    },
    "& .MuiSvgIcon-root": {
      color: "text.secondary",
    },
  },
  /* =========================
     TABLE WRAPPER
  ========================== */
  tableWrapper: {
    mx: 1,
    width: "calc(100% - 16px)",
    maxWidth: "100%",
    overflowX: "auto",
    overflowY: "hidden",
    WebkitOverflowScrolling: "touch",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 0.6,
    bgcolor: "background.paper",
    color: "text.primary",
  },
  table: {
    width: "100%",
    minWidth: 620,
    borderCollapse: "collapse",
    fontSize: "0.72rem",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  emptyTableCell: {
    p: 2,
    textAlign: "center",
    color: "text.secondary",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  /* =========================
     RECIPIENT ROW
  ========================== */
  recipientRow: (selected, even = false) => ({
    cursor: "pointer",
    bgcolor: (theme) => {
      if (selected) {
        return theme.palette.mode === "dark"
          ? "rgba(8,104,185,0.22)"
          : "#edf7ff";
      }
      if (even) {
        return theme.palette.mode === "dark"
          ? "rgba(255,255,255,0.025)"
          : "#fafafa";
      }
      return theme.palette.background.paper;
    },
    "&:hover": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "rgba(8,104,185,0.14)"
        : "#f1f8fe",
    },
    transition: "background-color 0.15s ease",
  }),
  /* =========================
     TABLE HEADER
  ========================== */
  tableHeader: (width) => ({
    width,
    bgcolor: "primary.main",
    color: "#ffffff",
    textAlign: "left",
    p: 0.8,
    fontWeight: 600,
    borderRight: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.22)"
      : "#72add8",
    whiteSpace: "nowrap",
  }),
  /* =========================
     TABLE DATA
  ========================== */
  tableData: (center = false) => ({
    p: 0.8,
    textAlign: center
      ? "center"
      : "left",
    borderBottom: "1px solid",
    borderColor: "divider",
    whiteSpace: "nowrap",
    color: "text.primary",
  }),
  /* =========================
     PAGINATION FOOTER
  ========================== */
  paginationFooter: {
    px: 1,
    py: 1,
    display: "flex",
    alignItems: "center",
    gap: 1,
    flexWrap: "wrap",
    fontSize: "0.72rem",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  pagination: {
    display: "flex",
    alignItems: "center",
  },
  paginationButton: (active, disabled) => ({
    minWidth: 30,
    height: 30,
    px: 0.8,
    ml: "-1px",
    border: "1px solid",
    borderColor: "divider",
    bgcolor: (theme) => {
      if (active) {
        return theme.palette.mode === "dark"
          ? "rgba(8,104,185,0.30)"
          : "#dcecff";
      }
      if (disabled) {
        return theme.palette.mode === "dark"
          ? "rgba(255,255,255,0.025)"
          : "#fafafa";
      }
      return theme.palette.background.paper;
    },
    color: (theme) => {
      if (active) {
        return theme.palette.mode === "dark"
          ? "#90caf9"
          : "#145c96";
      }
      if (disabled) {
        return theme.palette.mode === "dark"
          ? "#64748b"
          : "#b4bcc4";
      }
      return theme.palette.text.primary;
    },
    fontFamily: "inherit",
    fontWeight: active ? 600 : 400,
    cursor: disabled
      ? "not-allowed"
      : "pointer",
    "&:hover": {
      bgcolor: (theme) => {
        if (disabled) {
          return theme.palette.mode === "dark"
            ? "rgba(255,255,255,0.025)"
            : "#fafafa";
        }
        if (active) {
          return theme.palette.mode === "dark"
            ? "rgba(8,104,185,0.38)"
            : "#dcecff";
        }
        return theme.palette.action.hover;
      },
    },
  }),
  /* =========================
     SUB SECTION TITLE
  ========================== */
  subSectionTitle: (color) => ({
    minHeight: 36,
    px: 1.2,
    display: "flex",
    alignItems: "center",
    gap: 0.8,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.045)"
      : "#eef3f8",
    borderTop: "1px solid",
    borderTopColor: "divider",
    borderBottom: "1px solid",
    borderBottomColor: "divider",
    borderLeft: `3px solid ${color}`,
    color: "text.primary",
  }),
  subSectionIcon: (color) => ({
    width: 24,
    height: 24,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 1,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.07)"
      : "#ffffff",
    color,
    "& svg": {
      fontSize: "1rem",
    },
  }),
  subSectionText: {
    fontSize: "0.8rem",
    fontWeight: 600,
    letterSpacing: "0.01em",
    color: "text.primary",
  },
  /* =========================
     DIARY GRID
  ========================== */
  diaryGrid: {
    p: 1.5,
    display: "grid",
    gridTemplateColumns: {
      xs: "minmax(0, 1fr)",
      sm: "repeat(2, minmax(0, 1fr))",
      xl: "repeat(3, minmax(0, 1fr))",
    },
    gap: 1.4,
    bgcolor: "background.paper",
    color: "text.primary",
  },
  remarksWrapper: {
    gridColumn: {
      xs: "1",
      sm: "1 / -1",
      xl: "1 / span 2",
    },
  },
  /* =========================
     FORM LABEL
  ========================== */
  formLabel: {
    mb: 0.55,
    color: "text.primary",
    fontSize: "0.74rem",
    fontWeight: 500,
    lineHeight: 1.2,
  },
  /* =========================
     TEXT FIELD
  ========================== */
  textField: {
    "& .MuiOutlinedInput-root": {
      bgcolor: "background.paper",
      color: "text.primary",
      borderRadius: "6px",
      fontSize: "0.8rem",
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
      fontSize: "0.8rem",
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
    "& textarea": {
      color: "text.primary",
    },
    "& textarea::placeholder": {
      color: "text.secondary",
      opacity: 1,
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
    /* Native date / datetime icon */
    '& input[type="date"]::-webkit-calendar-picker-indicator, & input[type="datetime-local"]::-webkit-calendar-picker-indicator': {
      cursor: "pointer",
      filter: (theme) => theme.palette.mode === "dark"
        ? "invert(1)"
        : "none",
      opacity: 0.75,
    },
    '& input[type="date"]::-webkit-calendar-picker-indicator:hover, & input[type="datetime-local"]::-webkit-calendar-picker-indicator:hover': {
      opacity: 1,
    },
  },
  /* =========================
     APP SELECT
  ========================== */
  appSelect: {
    height: 38,
    bgcolor: "background.paper",
    color: "text.primary",
    borderRadius: 1,
    fontSize: "0.8rem",
    "& .MuiSelect-select": {
      py: 0.8,
      fontSize: "0.8rem",
      color: "text.primary",
    },
    "& .MuiSelect-icon": {
      color: "text.secondary",
    },
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: "divider",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "primary.main",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "primary.main",
      borderWidth: "1px",
    },
    "&.Mui-disabled": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "rgba(255,255,255,0.035)"
        : "#f4f6f8",
    },
    "&.Mui-disabled .MuiSelect-select": {
      WebkitTextFillColor: (theme) => theme.palette.mode === "dark"
        ? "#94a3b8"
        : "#6b7280",
    },
  },
  selectPlaceholder: {
    color: "text.secondary",
  },
  /* =========================
     SEND FOOTER
  ========================== */
  sendFooter: {
    px: 1.5,
    py: 1,
    borderTop: "1px solid",
    borderColor: "divider",
    display: "flex",
    justifyContent: "flex-end",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.025)"
      : "#fbfcfd",
    color: "text.primary",
  },
  /* =========================
     SEND BUTTON
  ========================== */
  sendButton: {
    minWidth: 100,
    height: 34,
    borderRadius: "6px",
    fontSize: "0.78rem",
    fontWeight: 600,
    textTransform: "none",
    boxShadow: (theme) => theme.palette.mode === "dark"
      ? "0 2px 6px rgba(0,0,0,0.35)"
      : "0 2px 5px rgba(0,0,0,0.15)",
  },
  /* =========================
     HISTORY
  ========================== */
  historyBody: {
    minHeight: 100,
    p: 1.5,
    bgcolor: "background.paper",
    color: "text.secondary",
    fontSize: "0.75rem",
  },
};
