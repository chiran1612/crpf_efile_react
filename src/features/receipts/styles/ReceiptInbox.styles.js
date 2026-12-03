const statColors = {
  total: "#1875d1", unread: "#ef9c16", read: "#16a475", attention: "#f04456",
};
export const receiptInboxStyles = {
  page: {
    width: "100%", minWidth: 0, minHeight: "calc(100dvh - 125px)",
    display: "flex", flexDirection: "column", gap: "14px",
    p: { xs: 1.25, sm: 2 }, pb: 2.5,
    bgcolor: "background.default", color: "text.primary",
  },
  pageHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    gap: 2, flexWrap: "wrap", minHeight: 65,
  },
  headingLeft: { display: "flex", alignItems: "center", gap: 1.6, minWidth: 0 },
  headingIcon: {
    width: 46, height: 46, borderRadius: "12px", flexShrink: 0,
    display: "grid", placeItems: "center", color: "#fff",
    background: "linear-gradient(145deg, #2995ed, #0863b5)",
    boxShadow: "0 7px 14px rgba(20,107,194,.16)",
    "& .MuiSvgIcon-root": { fontSize: 24 },
  },
  breadcrumb: {
    fontSize: 10, fontWeight: 600, color: "text.secondary", mb: 0.2,
    display: "flex", gap: 0.8, alignItems: "center",
    "& span": { opacity: 0.45 },
  },
  pageTitle: { m: 0, fontSize: { xs: 20, sm: 23 }, lineHeight: 1.25, fontWeight: 800, letterSpacing: "-.45px" },
  pageSubtitle: { mt: 0.35, fontSize: 11.5, color: "text.secondary" },
  headingActions: { display: "flex", alignItems: "center", gap: 1 },
  mockLabel: {
    display: "inline-flex", alignItems: "center", gap: 0.8, borderRadius: "25px",
    px: 1.35, py: 0.9, fontSize: 11, fontWeight: 700,
    color: "text.primary", bgcolor: "action.hover", border: "1px solid", borderColor: "divider",
  },
  mockDot: { width: 6, height: 6, borderRadius: "50%", bgcolor: "#10ad7a" },
  iconButton: {
    width: 34, height: 34, borderRadius: "9px", border: "1px solid", borderColor: "divider",
    bgcolor: "background.paper", color: "text.secondary",
    "&:hover": { color: "primary.main", borderColor: "primary.main", bgcolor: "action.hover" },
  },
  iconButtonActive: (active) => ({
    width: 34, height: 34, borderRadius: "9px", border: "1px solid",
    borderColor: active ? "primary.main" : "divider",
    bgcolor: active ? "action.selected" : "background.paper",
    color: active ? "primary.main" : "text.secondary",
  }),
  statsGrid: {
    display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2,minmax(0,1fr))", lg: "repeat(4,minmax(0,1fr))" },
    gap: 1.5,
  },
  statCard: (kind) => ({
    minWidth: 0, minHeight: 88, display: "flex", alignItems: "center", gap: 1.7,
    px: 1.8, py: 1.5, borderRadius: "12px", border: "1px solid", borderColor: "divider",
    borderLeft: `2px solid ${statColors[kind]}`, bgcolor: "background.paper",
    boxShadow: "0 3px 12px rgba(23,54,90,.035)",
  }),
  statIcon: (kind) => ({
    width: 41, height: 41, flexShrink: 0, display: "grid", placeItems: "center",
    borderRadius: "11px", color: statColors[kind],
    bgcolor: (theme) => theme.palette.mode === "dark" ? "rgba(255,255,255,.07)" :
      { total: "#e9f2ff", unread: "#fff5e7", read: "#e4f7f0", attention: "#fff0f1" }[kind],
    "& .MuiSvgIcon-root": { fontSize: 22 },
  }),
  statText: { minWidth: 0, display: "flex", flexDirection: "column" },
  statLabel: { color: "text.secondary", fontSize: 10.5, fontWeight: 500 },
  statValue: { fontSize: 23, lineHeight: 1.35, fontWeight: 800, color: "text.primary" },
  statSubtitle: { fontSize: 10, color: "text.secondary" },
  panel: {
    display: "flex", flexDirection: "column", minWidth: 0, flex: 1,
    border: "1px solid", borderColor: "divider", borderRadius: "12px",
    bgcolor: "background.paper", overflow: "hidden",
    boxShadow: "0 5px 18px rgba(25,55,92,.055)",
  },
  toolbar: {
    display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap",
    gap: 1.5, px: 1.8, py: 1.7,
  },
  toolbarTitle: { display: "flex", alignItems: "center", gap: 1.1 },
  toolbarIcon: {
    display: "grid", placeItems: "center", width: 31, height: 33, borderRadius: "9px",
    color: "primary.main", bgcolor: "action.hover",
  },
  panelTitle: { m: 0, fontSize: 14, fontWeight: 800, lineHeight: 1.3 },
  panelSubtitle: { fontSize: 10.5, color: "text.secondary", mt: 0.2 },
  toolbarControls: {
    display: "flex", alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end", gap: 0.8,
    "& .MuiButton-root": { whiteSpace: "nowrap" },
  },
  searchField: {
    width: { xs: "100%", sm: 245 },
    "& .MuiOutlinedInput-root": { height: 34, borderRadius: "8px", fontSize: 11.5, bgcolor: "background.paper" },
    "& .MuiSvgIcon-root": { color: "text.secondary" },
  },
  viewSwitch: {
    display: "flex", gap: 0.2, p: "2px", borderRadius: "9px",
    border: "1px solid", borderColor: "divider", bgcolor: "action.hover",
  },
  viewButton: (active) => ({
    width: 30, height: 29, borderRadius: "7px",
    bgcolor: active ? "background.paper" : "transparent",
    color: active ? "primary.main" : "text.secondary",
    boxShadow: active ? "0 1px 4px rgba(10,50,90,.11)" : "none",
    "&:hover": { bgcolor: "background.paper" },
  }),
  actionButton: (kind) => ({
    minHeight: 33, borderRadius: "7px", px: 1.2, textTransform: "none",
    fontSize: 11, fontWeight: 700, boxShadow: "none",
    ...(kind === "send" ? { bgcolor: "#12935b", "&:hover": { bgcolor: "#0b7d4b" } } : {}),
    ...(kind === "file" ? { color: "primary.main", borderColor: "divider" } : {}),
    "& .MuiButton-startIcon": { mr: 0.5 },
    "& .MuiSvgIcon-root": { fontSize: "17px !important" },
  }),
  filterRow: {
    display: "flex", alignItems: "center", gap: 1.2, flexWrap: "wrap",
    px: 1.8, py: 1.2, borderTop: "1px solid", borderColor: "divider", bgcolor: "action.hover",
  },
  filterLabel: { fontSize: 11, fontWeight: 700, color: "text.secondary" },
  statusSelect: { minWidth: 150, height: 32, bgcolor: "background.paper", fontSize: 11.5 },
  selectionBar: {
    display: "flex", alignItems: "center", gap: 0.65, px: 1.8, py: 0.9,
    borderTop: "1px solid", borderColor: "divider", bgcolor: "action.selected",
    fontSize: 11.5, color: "text.primary",
  },
  clearSelection: {
    ml: 1, border: 0, p: 0, bgcolor: "transparent", color: "primary.main",
    font: "inherit", fontWeight: 700, cursor: "pointer", "&:hover": { textDecoration: "underline" },
  },
  tableScroll: { width: "100%", minWidth: 0, flex: 1, overflowX: "auto", overflowY: "auto" },
  table: {
    width: "100%", minWidth: 1350, borderCollapse: "collapse", tableLayout: "auto",
    fontSize: 11, color: "text.primary",
  },
  checkboxHeader: {
    width: 42, bgcolor: "#156eb9", borderRight: "1px solid rgba(255,255,255,.13)",
    textAlign: "center", py: 0.4,
  },
  headerCheckbox: { p: 0.35, color: "#fff", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" } },
  tableHeader: {
    bgcolor: "#156eb9", color: "#fff", borderRight: "1px solid rgba(255,255,255,.14)",
    p: 0, whiteSpace: "nowrap", textAlign: "left",
  },
  sortButton: (active) => ({
    width: "100%", minHeight: 40, display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 1, px: 1.1, border: 0, bgcolor: "transparent", color: "#fff",
    fontFamily: "inherit", fontSize: 10.5, fontWeight: active ? 800 : 700,
    cursor: "pointer", textAlign: "left", whiteSpace: "nowrap",
    "&:hover": { bgcolor: "rgba(255,255,255,.1)" },
  }),
  tableRow: (selected, unread) => ({
    bgcolor: selected ? "action.selected" : "background.paper",
    "&:nth-of-type(even)": { bgcolor: selected ? "action.selected" : "action.hover" },
    "&:hover": { bgcolor: "action.selected" },
    "& td": { fontWeight: unread ? 600 : 400 },
  }),
  tableCell: {
    px: 1.1, py: 1.05, height: 44, borderBottom: "1px solid", borderColor: "divider",
    whiteSpace: "nowrap", color: "text.primary", fontSize: 10.7,
  },
  checkboxCell: {
    px: 0.7, py: 0.25, borderBottom: "1px solid", borderColor: "divider", textAlign: "center",
    "& .MuiCheckbox-root": { p: 0.55 },
    "& .MuiSvgIcon-root": { fontSize: 18 },
  },
  compCell: {
    px: 1.1, py: 1.05, borderBottom: "1px solid", borderColor: "divider",
    fontWeight: 700, fontSize: 10.8, whiteSpace: "nowrap",
  },
  subjectCell: {
    px: 1.1, py: 1.05, borderBottom: "1px solid", borderColor: "divider",
    fontSize: 10.8, fontWeight: 650, minWidth: 160,
  },
  remarksCell: {
    px: 1.1, py: 1.05, borderBottom: "1px solid", borderColor: "divider",
    fontSize: 10.5, color: "text.secondary", minWidth: 110,
  },
  receiptLink: {
    border: 0, bgcolor: "transparent", p: 0, color: "primary.main", font: "inherit",
    fontSize: 10.8, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap",
    "&:hover": { textDecoration: "underline" },
  },
  // 1211 START
  priorityBadge: (priority) => ({
    display: "inline-flex", alignItems: "center", px: 0.8, py: 0.4,
    borderRadius: "5px", fontSize: 10, fontWeight: 750,
    color: /urgent|out\s*today|most\s*immediate/i.test(String(priority || ""))
      ? "#bd343f"
      : /high|immediate/i.test(String(priority || ""))
        ? "#a86d09"
        : "text.secondary",
    bgcolor: (theme) => theme.palette.mode === "dark" ? "action.hover" :
      /urgent|out\s*today|most\s*immediate/i.test(String(priority || ""))
        ? "#fff0f1"
        : /high|immediate/i.test(String(priority || ""))
          ? "#fff5e1"
          : "#f1f5f9",
  }),
  // 1211 END
  emptyState: {
    display: "flex", alignItems: "center", flexDirection: "column", justifyContent: "center",
    gap: 1, py: 6, color: "text.secondary",
  },
  emptyTitle: { fontWeight: 800, color: "text.primary", fontSize: 14 },
  emptySubtitle: { fontSize: 11.5 },
  gridArea: { flex: 1, px: 1.8, pb: 2, minHeight: 200 },
  gridTop: { display: "flex", alignItems: "center", gap: 0.6, fontSize: 11, color: "text.secondary", mb: 1 },
  gridCards: {
    display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))", gap: 1.5,
  },
  gridCard: { border: "1px solid", borderColor: "divider", borderRadius: "9px", overflow: "hidden" },
  gridViewAction: { m: 1, fontSize: 11, textTransform: "none" },
  paginationFooter: {
    minHeight: 48, px: 1.8, py: 1, display: "flex", justifyContent: "space-between",
    alignItems: "center", flexWrap: "wrap", gap: 1,
    borderTop: "1px solid", borderColor: "divider", bgcolor: "background.paper",
  },
  footerSummary: { fontSize: 10.5, color: "text.secondary", "& strong": { color: "text.primary" } },
  paginationControls: { display: "flex", alignItems: "center", gap: 1 },
  paginationLabel: { fontSize: 10.5, color: "text.secondary" },
  rowsPerPageSelect: {
    height: 30, minWidth: 62, borderRadius: "7px", fontSize: 11,
    "& .MuiSelect-select": { py: 0.5, pl: 1 },
  },
  pageCounter: { fontSize: 10.5, fontWeight: 800, whiteSpace: "nowrap" },
  paginationArrow: {
    width: 30, height: 30, border: "1px solid", borderColor: "divider",
    borderRadius: "7px", "& .MuiSvgIcon-root": { fontSize: 14 },
  },
};
