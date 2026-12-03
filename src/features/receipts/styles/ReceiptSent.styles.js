export const receiptSentStyles = {
  workspace: {
    flex: 1, minHeight: { xs: 440, md: 0 }, minWidth: 0,
    display: "flex", flexDirection: "column", overflow: "hidden",
    bgcolor: "background.paper", border: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark" ? "#344b64" : "#dce6f2",
    borderRadius: "12px",
    boxShadow: (theme) => theme.palette.mode === "dark" ? "none" : "0 3px 16px #1a477008",
  },
  headingLeft: { display: "flex", alignItems: "center", gap: 1.1, flexShrink: 0 },
  headingText: { display: "flex", flexDirection: "column", gap: "2px" },
  crumb: { color: "text.secondary", fontSize: "0.66rem", fontWeight: 650, lineHeight: 1.3 },
  recordToolbar: {
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5,
    px: 1.7, py: 0.8, minHeight: 47, flexWrap: "wrap", flexShrink: 0,
    bgcolor: "background.paper", borderBottom: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark" ? "#344b64" : "#e8eef5",
  },
  recordCount: { color: "text.secondary", fontSize: "0.72rem", display: "flex", alignItems: "center", gap: 1.1 },
  selectedCount: {
    fontSize: "0.68rem", color: "primary.main", border: "1px solid",
    borderColor: "primary.main", borderRadius: "16px", px: 1, py: "3px", fontWeight: 700,
  },
  viewSwitch: {
    display: "flex", alignItems: "center", border: "1px solid",
    borderColor: "divider", borderRadius: "7px", p: "2px",
    "& .MuiIconButton-root": { width: 29, height: 29, border: 0, borderRadius: "5px" },
    "& .MuiSvgIcon-root": { fontSize: 19 },
  },
  /* =========================
     PAGE
  ========================== */
  page: {
    p: { xs: 1, sm: 1.5 },
    width: "100%", minWidth: 0, minHeight: 0,
    height: { xs: "auto", md: "calc(100dvh - 60px)" },
    display: "flex", flexDirection: "column",
    bgcolor: (theme) => theme.palette.mode === "dark" ? "#172537" : "#f3f7fc",
    color: "text.primary", boxSizing: "border-box",
  },
  /* =========================
     HEADER
  ========================== */
  header: {
    minHeight: 65, px: 1.7, py: 1.1,
    bgcolor: "background.paper", color: "text.primary",
    borderBottom: "1px solid", borderColor: "divider", borderRadius: 0,
    display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap",
    flexShrink: 0,
    "& .MuiButton-root": { minHeight: 35, textTransform: "none", fontSize: "0.7rem", fontWeight: 750, borderRadius: "7px", whiteSpace: "nowrap" },
  },
  headerIcon: {
    bgcolor: (theme) => theme.palette.mode === "dark" ? "#263d57" : "#e8f2ff",
    color: "primary.main", borderRadius: "10px", p: 0.85, fontSize: 39, flexShrink: 0,
  },
  title: {
    fontSize: "1.05rem", fontWeight: 750, lineHeight: 1.25,
    color: "text.primary", whiteSpace: "nowrap",
  },
  breadcrumb: {
    color: "primary.main",
    fontWeight: 600,
    fontSize: "0.9rem",
  },
  spacer: {
    flex: 1,
  },
  /* =========================
     SEARCH
  ========================== */
  search: {
    width: { xs: "100%", sm: 240 },
    "& .MuiOutlinedInput-root": {
      height: 35, borderRadius: "7px", bgcolor: "background.paper", fontSize: "0.75rem",
      "& fieldset": { borderColor: "divider" },
      "&:hover fieldset": { borderColor: "primary.main" },
    },
  },
  /* =========================
     ICON BUTTON
  ========================== */
  iconButton: {
    width: 32,
    height: 32,
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    bgcolor: "background.paper",
    color: "text.secondary",
    "&:hover": {
      bgcolor: "action.hover",
      borderColor: "primary.main",
    },
    "& .MuiSvgIcon-root": {
      color: "inherit",
    },
  },
  /* =========================
     GRID BUTTON
  ========================== */
  gridButton: {
    width: 32,
    height: 32,
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    bgcolor: "background.paper",
    color: (theme) => theme.palette.mode === "dark"
      ? "#6ee7a0"
      : "#148a34",
    "&:hover": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "rgba(34,197,94,0.12)"
        : "#effaf2",
      borderColor: (theme) => theme.palette.mode === "dark"
        ? "rgba(74,222,128,0.45)"
        : "#b7dfc2",
    },
    "& .MuiSvgIcon-root": {
      color: "inherit",
    },
  },
  /* =========================
     TABLE CONTAINER
  ========================== */
  tableContainer: {
    mt: 0, flex: 1, minHeight: { xs: 320, md: 0 }, minWidth: 0,
    bgcolor: "background.paper", color: "text.primary", border: 0, borderRadius: 0,
    overflow: "auto", WebkitOverflowScrolling: "touch",
  },
  table: {
    width: "100%",
    minWidth: 1500,
    borderCollapse: "collapse",
    fontSize: "0.76rem",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  /* =========================
     TABLE HEADER
  ========================== */
  checkboxHeader: {
    width: 55,
    background: "linear-gradient(180deg,#1c80d1,#0866b9)",
    p: 0.5,
    borderRight: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.22)"
      : "#7cb3db",
  },
  headerCheckbox: {
    color: "#ffffff",
    p: 0.2,
    "&.Mui-checked": {
      color: "#ffffff",
    },
    "&.MuiCheckbox-indeterminate": {
      color: "#ffffff",
    },
  },
  tableHeader: {
    background: "linear-gradient(180deg,#1c80d1,#0866b9)",
    color: "#ffffff",
    textAlign: "left",
    p: 1,
    fontWeight: 600,
    whiteSpace: "nowrap",
    borderRight: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.22)"
      : "#7cb3db",
  },
  /* =========================
     TABLE ROW
  ========================== */
  row: (selected) => ({
    bgcolor: (theme) => {
      if (selected) {
        return theme.palette.mode === "dark"
          ? "rgba(8,104,185,0.22)"
          : "#eef7ff";
      }
      return theme.palette.background.paper;
    },
    "&:nth-of-type(even)": {
      bgcolor: (theme) => {
        if (selected) {
          return theme.palette.mode === "dark"
            ? "rgba(8,104,185,0.22)"
            : "#eef7ff";
        }
        return theme.palette.mode === "dark"
          ? "rgba(255,255,255,0.025)"
          : "#fafafa";
      },
    },
    "&:hover": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "rgba(8,104,185,0.14)"
        : "#f4f9fd",
    },
    transition: "background-color 0.15s ease",
  }),
  /* =========================
     CHECKBOX CELL
  ========================== */
  checkboxCell: {
    p: 0.4,
    textAlign: "center",
    borderBottom: "1px solid",
    borderColor: "divider",
    "& .MuiCheckbox-root": {
      color: "text.secondary",
    },
    "& .MuiCheckbox-root.Mui-checked": {
      color: "primary.main",
    },
    "& .MuiCheckbox-root.MuiCheckbox-indeterminate": {
      color: "primary.main",
    },
  },
  /* =========================
     NORMAL CELL
  ========================== */
  cell: {
    p: 0.8,
    borderBottom: "1px solid",
    borderColor: "divider",
    whiteSpace: "nowrap",
    color: "text.primary",
  },
  /* =========================
     RECEIPT NUMBER
  ========================== */
  receiptNo: {
    p: 0.8,
    borderBottom: "1px solid",
    borderColor: "divider",
    whiteSpace: "nowrap",
    color: (theme) => theme.palette.mode === "dark"
      ? "#64b5f6"
      : "#355cff",
    cursor: "pointer",
    fontWeight: 500,
    "&:hover": {
      textDecoration: "underline",
      color: (theme) => theme.palette.mode === "dark"
        ? "#90caf9"
        : "#2448e8",
    },
  },
  /* =========================
     SENT TO CELL
  ========================== */
  sentToCell: {
    p: 0.8,
    borderBottom: "1px solid",
    borderColor: "divider",
    minWidth: 290,
    whiteSpace: "nowrap",
    color: "text.primary",
  },
  /* =========================
     EMPTY CELL
  ========================== */
  emptyCell: {
    p: 2,
    textAlign: "center",
    color: "text.secondary",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  /* =========================
     PRIORITY BADGE
  ========================== */
  priority: (priority) => ({
    display: "inline-flex",
    alignItems: "center",
    minHeight: 22,
    px: 1,
    borderRadius: "7px",
    border: "1px solid",
    fontSize: "0.68rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    color: (theme) => {
      const isDark = theme.palette.mode === "dark";
      if (priority === "MOST IMMEDIATE") {
        return isDark
          ? "#fcd34d"
          : "#b87b17";
      }
      if (priority === "IMMEDIATE") {
        return isDark
          ? "#93c5fd"
          : "#1743a3";
      }
      return isDark
        ? "#cbd5e1"
        : "#44515c";
    },
    bgcolor: (theme) => {
      const isDark = theme.palette.mode === "dark";
      if (priority === "MOST IMMEDIATE") {
        return isDark
          ? "rgba(245,158,11,0.14)"
          : "#fff0c9";
      }
      if (priority === "IMMEDIATE") {
        return isDark
          ? "rgba(59,130,246,0.14)"
          : "#dce3ff";
      }
      return isDark
        ? "rgba(148,163,184,0.12)"
        : "#edf1f4";
    },
    borderColor: (theme) => {
      const isDark = theme.palette.mode === "dark";
      if (priority === "MOST IMMEDIATE") {
        return isDark
          ? "rgba(245,158,11,0.30)"
          : "#f2d68b";
      }
      if (priority === "IMMEDIATE") {
        return isDark
          ? "rgba(96,165,250,0.30)"
          : "#bdc9f5";
      }
      return isDark
        ? "rgba(148,163,184,0.24)"
        : "#d8e0e6";
    },
  }),
  /* =========================
     FOOTER
  ========================== */
  footer: {
    minHeight: 47, px: 1.7, py: 0.8,
    bgcolor: "background.paper", color: "text.secondary",
    borderTop: "1px solid", borderColor: "divider",
    display: "flex", alignItems: "center", gap: 1.2,
    flexWrap: "wrap", fontSize: "0.72rem", flexShrink: 0,
  },
  /* =========================
     ROWS SELECT
  ========================== */
  rowsSelect: {
    height: 28,
    minWidth: 60,
    px: 0.6,
    border: "1px solid",
    borderColor: "divider",
    borderRadius: "4px",
    bgcolor: "background.paper",
    color: "text.primary",
    fontFamily: "inherit",
    fontSize: "0.75rem",
    cursor: "pointer",
    outline: 0,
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
     PAGINATION
  ========================== */
  pagination: {
    display: "flex",
    alignItems: "center",
  },
  paginationButton: (active, disabled) => ({
    minWidth: 32,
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
          : "#bbbbbb";
      }
      return theme.palette.text.primary;
    },
    fontFamily: "inherit",
    fontWeight: active
      ? 600
      : 400,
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
};
