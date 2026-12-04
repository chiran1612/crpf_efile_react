export const receiptCreatedStyles = {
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
  /* ===================================
     PAGE
  =================================== */
  page: {
    p: { xs: 1, sm: 1.5 },
    width: "100%", minWidth: 0, minHeight: 0,
    height: { xs: "auto", md: "calc(100dvh - 60px)" },
    display: "flex", flexDirection: "column",
    bgcolor: (theme) => theme.palette.mode === "dark" ? "#172537" : "#f3f7fc",
    color: "text.primary", boxSizing: "border-box",
  },
  /* ===================================
     HEADER
  =================================== */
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
    fontSize: "0.9rem",
    fontWeight: 600,
  },
  spacer: {
    flex: 1,
  },
  /* ===================================
     SEARCH
  =================================== */
  search: {
    width: { xs: "100%", sm: 240 },
    "& .MuiOutlinedInput-root": {
      height: 35, borderRadius: "7px", bgcolor: "background.paper", fontSize: "0.75rem",
      "& fieldset": { borderColor: "divider" },
      "&:hover fieldset": { borderColor: "primary.main" },
    },
  },
  /* ===================================
     FILTER BUTTON
  =================================== */
  filterButton: (active) => ({
    width: 32,
    height: 32,
    border: "1px solid",
    borderColor: active
      ? "primary.main"
      : "divider",
    borderRadius: 1,
    bgcolor: active
      ? "primary.main"
      : "background.paper",
    color: active
      ? "primary.contrastText"
      : "text.secondary",
    "&:hover": {
      bgcolor: active
        ? "primary.dark"
        : "action.hover",
      borderColor: active
        ? "primary.dark"
        : "primary.main",
    },
  }),
  /* ===================================
     GRID BUTTON
  =================================== */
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
  },
  /* ===================================
     ACTION BUTTON
  =================================== */
  actionButton: {
    height: 32,
    whiteSpace: "nowrap",
    borderRadius: "5px",
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "none",
  },
  /* ===================================
     TABLE CONTAINER
  =================================== */
  tableContainer: {
    mt: 0, flex: 1, minHeight: { xs: 320, md: 0 }, minWidth: 0,
    bgcolor: "background.paper", color: "text.primary", border: 0, borderRadius: 0,
    overflow: "auto", WebkitOverflowScrolling: "touch",
  },
  table: {
    width: "100%",
    minWidth: 1550,
    borderCollapse: "collapse",
    fontSize: "0.76rem",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  /* ===================================
     TABLE HEADER
  =================================== */
  checkboxHeader: {
    width: 55,
    p: 0.5,
    background: "linear-gradient(180deg,#1c80d1,#0866b9)",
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
    p: 1,
    background: "linear-gradient(180deg,#1c80d1,#0866b9)",
    color: "#ffffff",
    textAlign: "left",
    fontWeight: 600,
    whiteSpace: "nowrap",
    borderRight: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.22)"
      : "#7cb3db",
  },
  /* ===================================
     TABLE ROW
  =================================== */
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
  /* ===================================
     CHECKBOX CELL
  =================================== */
  checkboxCell: {
    p: 0.4,
    textAlign: "center",
    color: "text.primary",
    borderBottom: "1px solid",
    borderColor: "divider",
    "& .MuiCheckbox-root": {
      color: "text.secondary",
    },
    "& .MuiCheckbox-root.Mui-checked": {
      color: "primary.main",
    },
  },
  /* ===================================
     TABLE CELL
  =================================== */
  cell: {
    p: 0.8,
    color: "text.primary",
    whiteSpace: "nowrap",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  /* ===================================
     RECEIPT NUMBER
  =================================== */
  receiptNo: {
    p: 0.8,
    color: (theme) => theme.palette.mode === "dark"
      ? "#64b5f6"
      : "#355cff",
    whiteSpace: "nowrap",
    borderBottom: "1px solid",
    borderColor: "divider",
    cursor: "pointer",
    fontWeight: 500,
    "&:hover": {
      textDecoration: "underline",
      color: (theme) => theme.palette.mode === "dark"
        ? "#90caf9"
        : "#2448e8",
    },
  },
  /* ===================================
     EMPTY TABLE
  =================================== */
  emptyCell: {
    p: 2,
    textAlign: "center",
    color: "text.secondary",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  /* ===================================
     GRID VIEW
  =================================== */
  gridContainer: {
    mt: 0, flex: 1, minHeight: { xs: 320, md: 0 }, minWidth: 0,
    p: 1.5, bgcolor: "background.paper", color: "text.primary",
    border: 0, borderRadius: 0, overflow: "auto",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(auto-fill, minmax(300px, 1fr))",
    },
    gap: 1.5,
  },
  /* ===================================
     FOOTER
  =================================== */
  footer: {
    minHeight: 47, px: 1.7, py: 0.8,
    bgcolor: "background.paper", color: "text.secondary",
    borderTop: "1px solid", borderColor: "divider",
    display: "flex", alignItems: "center", gap: 1.2,
    flexWrap: "wrap", fontSize: "0.72rem", flexShrink: 0,
  },
  /* ===================================
     ROWS SELECT
  =================================== */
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
  /* ===================================
     PAGINATION
  =================================== */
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
};
