export const receiptMovementStyles = {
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
    fontSize: "0.9rem",
    fontWeight: 600,
  },
  spacer: {
    flex: 1,
  },
  /* =========================
     MOVEMENT PANEL
  ========================== */
  panel: {
    mt: 0, flex: 1, minWidth: 0, minHeight: 0,
    bgcolor: "background.paper", color: "text.primary", border: 0, borderRadius: 0,
    display: "flex", flexDirection: "column", overflow: "hidden",
  },
  panelHeader: {
    minHeight: 40,
    px: 1,
    display: "flex",
    alignItems: "center",
    gap: 0.7,
    borderBottom: "1px solid",
    borderColor: "divider",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.035)"
      : "#f7f9fb",
    color: "text.primary",
  },
  panelTitleBox: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    px: 0.8,
    py: 0.3,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(3,169,244,0.14)"
      : "#d7f2ff",
    border: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(56,189,248,0.25)"
      : "transparent",
    borderRadius: "5px",
    color: (theme) => theme.palette.mode === "dark"
      ? "#7dd3fc"
      : "#04769a",
  },
  panelIcon: {
    fontSize: "1rem",
    color: "inherit",
  },
  panelTitle: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "inherit",
  },
  backButton: {
    height: 30,
    borderRadius: "5px",
    fontSize: "0.72rem",
    fontWeight: 600,
    textTransform: "none",
  },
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
  /* =========================
     ROWS SELECT
  ========================== */
  rowsSelect: {
    height: 30,
    minWidth: 55,
    px: 0.5,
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
  toolbarText: {
    fontSize: "0.72rem",
    color: "text.secondary",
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
     TABLE WRAPPER
  ========================== */
  tableWrapper: {
    mx: 0, flex: 1, minHeight: 0, minWidth: 0,
    overflow: "auto", WebkitOverflowScrolling: "touch", border: 0, borderRadius: 0,
    bgcolor: "background.paper", color: "text.primary",
  },
  /* =========================
     TABLE
  ========================== */
  table: {
    width: "100%",
    minWidth: 1100,
    borderCollapse: "collapse",
    fontSize: "0.75rem",
    bgcolor: "background.paper",
    color: "text.primary",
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
      : "#76b2dc",
  },
  /* =========================
     TABLE ROW
  ========================== */
  row: {
    bgcolor: "background.paper",
    "&:nth-of-type(even)": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "rgba(255,255,255,0.025)"
        : "#fafafa",
    },
    "&:hover": {
      bgcolor: (theme) => theme.palette.mode === "dark"
        ? "rgba(8,104,185,0.14)"
        : "#f4f9fd",
    },
    transition: "background-color 0.15s ease",
  },
  /* =========================
     TABLE CELLS
  ========================== */
  cell: {
    p: 0.9,
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.primary",
    whiteSpace: "nowrap",
  },
  sentByCell: {
    p: 0.9,
    minWidth: 350,
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.primary",
    whiteSpace: "nowrap",
  },
  sentToCell: {
    p: 0.9,
    minWidth: 300,
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.primary",
    whiteSpace: "nowrap",
  },
  emptyCell: {
    p: 2,
    textAlign: "center",
    color: "text.secondary",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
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
