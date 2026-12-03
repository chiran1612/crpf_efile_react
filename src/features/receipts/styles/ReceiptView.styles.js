export const receiptViewStyles = {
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
    bgcolor: "background.default",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* =========================
     HEADER
  ========================== */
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
    flexWrap: "wrap",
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
  spacer: {
    flex: 1,
  },
  actionButton: {
    height: 32,
    borderRadius: "5px",
    fontSize: "0.75rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
    textTransform: "none",
  },
  /* =========================
     MAIN GRID
  ========================== */
  mainGrid: {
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
  },
  /* =========================
     PANEL
  ========================== */
  panel: {
    width: "100%",
    minWidth: 0,
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    overflow: "hidden",
    transition: "background-color 0.25s ease, border-color 0.25s ease",
  },
  /* =========================
     PDF CONTAINER
  ========================== */
  pdfContainer: {
    width: "100%",
    minWidth: 0,
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 1,
    overflow: "hidden",
    height: {
      xs: 600,
      lg: "calc(100vh - 125px)",
    },
    display: "flex",
    flexDirection: "column",
    transition: "background-color 0.25s ease, border-color 0.25s ease",
  },
  pdfPanel: {
    height: {
      xs: 600,
      lg: "calc(100vh - 125px)",
    },
    display: "flex",
    flexDirection: "column",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  /* =========================
     PDF SUBJECT BAR
  ========================== */
  pdfSubjectBar: {
    minHeight: 36,
    px: 1,
    display: "flex",
    alignItems: "center",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.035)"
      : "#f6f8fa",
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.primary",
  },
  subjectBadge: {
    px: 0.8,
    py: 0.25,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(148,163,184,0.14)"
      : "#e7edf3",
    border: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(148,163,184,0.20)"
      : "transparent",
    borderRadius: "5px",
    color: (theme) => theme.palette.mode === "dark"
      ? "#cbd5e1"
      : "#415364",
    fontSize: "0.7rem",
    fontWeight: 600,
  },
  /* =========================
     PDF FRAME
  ========================== */
  pdfFrame: {
    width: "100%",
    flex: 1,
    minHeight: 0,
    border: 0,
    bgcolor: "#2f2f2f",
  },
  /* =========================
     DETAILS TOP BAR
  ========================== */
  detailsTopBar: {
    minHeight: 36,
    px: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 0.8,
    flexWrap: "wrap",
    bgcolor: "background.paper",
    color: "text.primary",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  /* =========================
     COMP BADGE
  ========================== */
  compBadge: {
    px: 0.8,
    py: 0.25,
    borderRadius: "6px",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(14,165,233,0.14)"
      : "#cdeff8",
    color: (theme) => theme.palette.mode === "dark"
      ? "#7dd3fc"
      : "#047295",
    border: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(56,189,248,0.25)"
      : "transparent",
    fontSize: "0.72rem",
    fontWeight: 700,
  },
  /* =========================
     RECEIPT BADGE
  ========================== */
  receiptBadge: {
    px: 0.8,
    py: 0.25,
    borderRadius: "6px",
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(34,197,94,0.14)"
      : "#dbf3c7",
    color: (theme) => theme.palette.mode === "dark"
      ? "#86efac"
      : "#36751b",
    border: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(74,222,128,0.25)"
      : "transparent",
    fontSize: "0.72rem",
    fontWeight: 700,
  },
  separator: {
    color: "text.secondary",
    fontWeight: 600,
  },
  /* =========================
     SECTION HEADER
  ========================== */
  sectionHeader: {
    minHeight: 36,
    px: 1,
    display: "flex",
    alignItems: "center",
    gap: 0.7,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.055)"
      : "#e9edf1",
    borderBottom: "1px solid",
    borderColor: "divider",
    color: "text.primary",
  },
  sectionIcon: {
    display: "flex",
    color: (theme) => theme.palette.mode === "dark"
      ? "#90caf9"
      : "#173d6b",
    "& svg": {
      fontSize: "1rem",
    },
  },
  sectionTitle: {
    color: "text.primary",
    fontSize: "0.8rem",
    fontWeight: 700,
  },
  /* =========================
     DETAILS GRID
  ========================== */
  detailsGrid: {
    p: 1.5,
    display: "grid",
    gridTemplateColumns: {
      xs: "minmax(0, 1fr)",
      sm: "repeat(2, minmax(0, 1fr))",
      xl: "repeat(3, minmax(0, 1fr))",
    },
    gap: "20px 28px",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  detailItem: {
    minWidth: 0,
  },
  detailLabel: {
    mb: 0.5,
    color: "text.secondary",
    fontSize: "0.7rem",
    fontWeight: 500,
  },
  detailValue: {
    color: "text.primary",
    fontSize: "0.76rem",
    fontWeight: 600,
    lineHeight: 1.5,
    overflowWrap: "anywhere",
  },
  /* =========================
     CATEGORY GRID
  ========================== */
  categoryGrid: {
    p: 1.5,
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      md: "repeat(3, minmax(0, 1fr))",
    },
    gap: "20px 28px",
    bgcolor: "background.paper",
    color: "text.primary",
  },
  /* =========================
     NOT FOUND
  ========================== */
  notFound: {
    p: 4,
    textAlign: "center",
    bgcolor: "background.paper",
    color: "text.secondary",
  },
};
