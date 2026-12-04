import { StrictMode, useEffect, createContext, useMemo, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import { CssBaseline, ThemeProvider } from "@mui/material";
import App from "./App";
// import AppErrorBoundary from "./components/common/AppErrorBoundary";
import "./i18n";
import getTheme from "./theme/theme";
import "./index.css";
export const ColorModeContext = createContext({
  mode: "light",
  toggleColorMode: () => { },
});
/* ==========================================
   ROOT PROVIDER
========================================== */
const queryClient = new QueryClient();

const Root = () => {
  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem("selo-theme-mode");
    return savedMode === "dark"
      ? "dark"
      : "light";
  });
  const toggleColorMode = () => {
    setMode((previousMode) => {
      const nextMode = previousMode === "light"
        ? "dark"
        : "light";
      localStorage.setItem("selo-theme-mode", nextMode);
      return nextMode;
    });
  };
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);
  const theme = useMemo(() => getTheme(mode), [mode]);
  const colorModeValue = useMemo(() => ({
    mode,
    toggleColorMode,
  }), [mode]);
  return (<ColorModeContext.Provider value={colorModeValue}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          {/* <AppErrorBoundary> */}
            <App />
          {/* </AppErrorBoundary> */}
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </ColorModeContext.Provider>);
};
/* ==========================================
   RENDER
========================================== */
createRoot(document.getElementById("root")).render(<StrictMode>
  <Root />
</StrictMode>);
