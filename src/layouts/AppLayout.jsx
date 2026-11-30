import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import Header from "../components/navigation/Header";
import Sidebar from "../components/navigation/Sidebar";
import { getNavigation } from "../api/navigationApi";
const AppLayout = () => {
  const theme = useTheme();
  // The shared layout stays mounted as users move between eFile routes.
  const navigation = useQuery({
    queryKey: ["navigation"],
    queryFn: getNavigation,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const sidebarExpanded = sidebarPinned || sidebarHovered;
  const handleSidebarToggle = () => {
    setSidebarPinned((prev) => !prev);
    setSidebarHovered(false);
  };
  return (<div className="app-layout" style={{
    minHeight: "100vh",
    backgroundColor: theme.palette.background.default,
    color: theme.palette.text.primary,
    transition: "background-color 0.25s ease, color 0.25s ease",
  }}>
    <Header onSidebarToggle={handleSidebarToggle} visible={headerVisible} onHeaderToggle={() => setHeaderVisible((prev) => !prev)} />

    <Sidebar navigation={navigation} open={sidebarExpanded} headerVisible={headerVisible} onMouseEnter={() => {
      if (!sidebarPinned) {
        setSidebarHovered(true);
      }
    }} onMouseLeave={() => {
      if (!sidebarPinned) {
        setSidebarHovered(false);
      }
    }} />

    <main style={{
      minHeight: "100vh",
      paddingTop: headerVisible ? 60 : 0,
      // Hover par content move nahi hoga.
      // Sirf permanently open hone par move hoga.
      marginLeft: sidebarPinned ? 230 : 64,
      backgroundColor: theme.palette.background.default,
      color: theme.palette.text.primary,
      transition: "margin-left 0.25s ease, " +
        "padding-top 0.25s ease, " +
        "background-color 0.25s ease, " +
        "color 0.25s ease",
    }}>
      <Outlet />
    </main>
  </div>);
};
export default AppLayout;
