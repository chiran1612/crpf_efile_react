import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import Header from "../components/navigation/Header";
import Sidebar from "../components/navigation/Sidebar";
import { getNavigation } from "../api/navigationApi";
import { buildNavigationRoutes } from "../components/navigation/navigationRoutes";
const AppLayout = () => {
  const theme = useTheme();
  // The shared layout stays mounted as users move between eFile routes.
  // Start the query and get its current data, loading status, and error details.
  const navigation = useQuery({
    // Identify the menu in the cache so TanStack Query can reuse it.
    queryKey: ["navigation"],
    // Pass the function without parentheses so TanStack Query can call it.
    queryFn: getNavigation,
    // Skip the menu refetch when the user returns to the browser tab.
    refetchOnWindowFocus: false,
    // Report failures such as HTTP 401 immediately without retrying.
    retry: false,
  });
  // Build the URL-to-page lookup again when the API menu changes.
  const navigationRoutes = useMemo(() => buildNavigationRoutes(navigation.data), [navigation.data]);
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

    {/* Give the sidebar the route lookup it uses to build clickable links. */}
    <Sidebar navigation={navigation} navigationRoutes={navigationRoutes} open={sidebarExpanded} headerVisible={headerVisible} onMouseEnter={() => {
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
      {/* Give the page renderer the same lookup to resolve the current URL. */}
      <Outlet context={{ navigation, navigationRoutes }} />
    </main>
  </div>);
};
export default AppLayout;
