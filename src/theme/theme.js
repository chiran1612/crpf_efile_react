import { createTheme } from "@mui/material/styles";
const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: {
      main: "#0868b9",
      dark: "#064c89",
      light: "#eaf4ff",
    },
    secondary: {
      main: "#173d6b",
    },
    background: {
      default: mode === "light"
        ? "#f3f6fa"
        : "#0f172a",
      paper: mode === "light"
        ? "#ffffff"
        : "#172033",
    },
    text: {
      primary: mode === "light"
        ? "#1f2937"
        : "#e5e7eb",
      secondary: mode === "light"
        ? "#6b7280"
        : "#94a3b8",
    },
    divider: mode === "light"
      ? "#d9e2ec"
      : "#334155",
  },
  typography: {
    fontFamily: '"Inter", "Arial", sans-serif',
    fontSize: 13,
  },
  shape: {
    borderRadius: 6,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          transition: "background-color 0.2s ease",
        },
        body: {
          backgroundColor: mode === "light"
            ? "#f3f6fa"
            : "#0f172a",
          color: mode === "light"
            ? "#1f2937"
            : "#e5e7eb",
          transition: "background-color 0.2s ease, color 0.2s ease",
        },
        "#root": {
          minHeight: "100vh",
        },
        "*": {
          boxSizing: "border-box",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
      },
    },
    MuiSelect: {
      defaultProps: {
        size: "small",
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: mode === "light"
            ? "#e5e7eb"
            : "#334155",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: mode === "light"
            ? "#ffffff"
            : "#172033",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: mode === "light"
              ? "#cbd5e1"
              : "#475569",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#0868b9",
          },
        },
      },
    },
  },
});
export default getTheme;
