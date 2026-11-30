export const receiptClosedFilterDialogStyles = {
  /* ===================================
     DIALOG PAPER
  =================================== */
  paper: {
    borderRadius: "8px",
    overflow: "hidden",
    bgcolor: "background.paper",
    color: "text.primary",
    border: "1px solid",
    borderColor: "divider",
    backgroundImage: "none",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* ===================================
     HEADER
  =================================== */
  header: {
    minHeight: 44,
    px: 1.5,
    bgcolor: "primary.main",
    color: "primary.contrastText",
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid",
    borderColor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.18)"
      : "primary.dark",
  },
  title: {
    fontSize: "0.9rem",
    fontWeight: 600,
    color: "inherit",
  },
  spacer: {
    flex: 1,
  },
  closeButton: {
    color: "#ffffff",
    "&:hover": {
      bgcolor: "rgba(255,255,255,0.12)",
    },
  },
  /* ===================================
     CONTENT
  =================================== */
  content: {
    p: 2,
    bgcolor: "background.paper",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* ===================================
     GRID
  =================================== */
  grid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "1fr 1fr",
      md: "repeat(3, 1fr)",
    },
    gap: 1.5,
  },
  /* ===================================
     TEXT FIELD / SELECT / DATE
  =================================== */
  field: {
    "& .MuiOutlinedInput-root": {
      fontSize: "0.8rem",
      borderRadius: "6px",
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
    /* Input text */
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
    /* Input Label */
    "& .MuiInputLabel-root": {
      fontSize: "0.8rem",
      color: "text.secondary",
      "&.Mui-focused": {
        color: "primary.main",
      },
      "&.Mui-disabled": {
        color: "text.disabled",
      },
    },
    /* Select */
    "& .MuiSelect-select": {
      color: "text.primary",
    },
    "& .MuiSelect-icon": {
      color: "text.secondary",
    },
    /* MUI icons */
    "& .MuiSvgIcon-root": {
      color: "text.secondary",
    },
    /* =================================
       NATIVE DATE ICON
    ================================= */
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
  /* ===================================
     FOOTER
  =================================== */
  footer: {
    px: 2,
    py: 1.5,
    borderTop: "1px solid",
    borderColor: "divider",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 1,
    bgcolor: (theme) => theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.025)"
      : "#fbfcfd",
    color: "text.primary",
    transition: "background-color 0.25s ease, color 0.25s ease",
  },
  /* ===================================
     BUTTON
  =================================== */
  button: {
    minWidth: 90,
    height: 34,
    borderRadius: "6px",
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "none",
  },
};
