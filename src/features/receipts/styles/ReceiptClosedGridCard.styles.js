export const receiptClosedGridCardStyles = {
  /* ===================================
     CARD
  =================================== */
  card: (selected) => ({
    position: "relative",
    p: "2.5em 1em 1.5em",
    bgcolor: (theme) => {
      if (selected) {
        return theme.palette.mode === "dark"
          ? "rgba(8, 104, 185, 0.12)"
          : "#ffffff";
      }
      return theme.palette.background.paper;
    },
    color: "text.primary",
    border: "1px solid",
    borderColor: selected
      ? "primary.main"
      : "divider",
    borderRadius: "8px",
    boxShadow: (theme) => {
      if (selected) {
        return theme.palette.mode === "dark"
          ? "0 3px 12px rgba(0,0,0,0.35)"
          : "0 3px 10px rgba(8,120,201,0.12)";
      }
      return theme.palette.mode === "dark"
        ? "0 2px 8px rgba(0,0,0,0.28)"
        : "0 2px 7px rgba(0,0,0,0.06)";
    },
    cursor: "pointer",
    transition: "background-color 0.2s ease, " +
      "border-color 0.2s ease, " +
      "box-shadow 0.2s ease",
    "&:hover": {
      borderColor: (theme) => theme.palette.mode === "dark"
        ? "primary.main"
        : "#8ab8da",
      bgcolor: (theme) => {
        if (selected) {
          return theme.palette.mode === "dark"
            ? "rgba(8, 104, 185, 0.18)"
            : "#fafdff";
        }
        return theme.palette.mode === "dark"
          ? "rgba(255,255,255,0.035)"
          : "#ffffff";
      },
      boxShadow: (theme) => theme.palette.mode === "dark"
        ? "0 4px 14px rgba(0,0,0,0.38)"
        : "0 4px 12px rgba(0,0,0,0.09)",
    },
  }),
  /* ===================================
     CHECKBOX
  =================================== */
  checkbox: {
    position: "absolute",
    top: 4,
    right: 4,
    color: "text.secondary",
    "&.Mui-checked": {
      color: "primary.main",
    },
    "&.MuiCheckbox-indeterminate": {
      color: "primary.main",
    },
  },
  /* ===================================
     ROW
  =================================== */
  row: {
    minHeight: 33,
    display: "flex",
    alignItems: "center",
    gap: 1,
    borderBottom: "1px solid",
    borderColor: "divider",
    "&:last-child": {
      borderBottom: 0,
    },
  },
  /* ===================================
     LABEL
  =================================== */
  label: {
    width: 115,
    flexShrink: 0,
    color: "text.secondary",
    fontSize: "0.68rem",
    fontWeight: 700,
  },
  /* ===================================
     VALUE
  =================================== */
  value: {
    flex: 1,
    minWidth: 0,
    textAlign: "right",
    color: "text.primary",
    fontSize: "0.74rem",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  /* ===================================
     RECEIPT NUMBER
  =================================== */
  receiptValue: {
    flex: 1,
    minWidth: 0,
    textAlign: "right",
    color: (theme) => theme.palette.mode === "dark"
      ? "#64b5f6"
      : "#355cff",
    fontSize: "0.74rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    cursor: "pointer",
    "&:hover": {
      textDecoration: "underline",
      color: (theme) => theme.palette.mode === "dark"
        ? "#90caf9"
        : "#2448e8",
    },
  },
};
