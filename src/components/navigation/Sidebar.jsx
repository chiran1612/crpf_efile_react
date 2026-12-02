import { useAppTranslation } from "../../hooks/useAppTranslation";
import { createElement, useState } from "react";
import { ERRORS, HINTS } from "../../constants/messages";
import { NavLink, useLocation } from "react-router-dom";
import { Box, Collapse, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import CreateNewFolderOutlinedIcon from "@mui/icons-material/CreateNewFolderOutlined";
import FolderCopyOutlinedIcon from "@mui/icons-material/FolderCopyOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import NoteAddOutlinedIcon from "@mui/icons-material/NoteAddOutlined";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import bgNavbar from "../../assets/images/bg-navbar.png";

const sidebarIcons = new Map(Object.entries({
  AddOutlined: AddOutlinedIcon,
  CreateNewFolderOutlined: CreateNewFolderOutlinedIcon,
  DescriptionOutlined: DescriptionOutlinedIcon,
  FolderCopyOutlined: FolderCopyOutlinedIcon,
  FolderOutlined: FolderOutlinedIcon,
  HomeRounded: HomeRoundedIcon,
  InboxOutlined: InboxOutlinedIcon,
  Inventory2Outlined: Inventory2OutlinedIcon,
  NoteAddOutlined: NoteAddOutlinedIcon,
  PushPinOutlined: PushPinOutlinedIcon,
  ReceiptLongOutlined: ReceiptLongOutlinedIcon,
  SendOutlined: SendOutlinedIcon,
}));

function renderSidebarIcon({ icon }, fontSize) {
  // A database value can retain its JSP CSS classes alongside the MUI component name.
  const iconName = icon?.trim().split(/\s+/).find((name) => sidebarIcons.has(name));
  return createElement(sidebarIcons.get(iconName) ?? DescriptionOutlinedIcon, { fontSize });
}

import { getItemRoute, getNavigationRoute } from "./navigationRoutes";

const menuStyle = {
  minHeight: 44,
  color: "#ffffff",
  borderRadius: "6px",
  mx: 0.8,
  mb: 0.4,
  px: 1.5,
  backgroundColor: "rgba(255,255,255,0.06)",
  "& .MuiListItemText-primary": { fontSize: "15px", fontWeight: 600 },
  "&:hover": { backgroundColor: "rgba(255,255,255,0.12)" },
  "&.active": { backgroundColor: "#1d82cc" },
};

const subMenuStyle = {
  minHeight: 38,
  color: "#dcebf7",
  mr: 0.8,
  pl: 1.2,
  borderLeft: "2px solid rgba(255,255,255,0.20)",
  borderRadius: "0 5px 5px 0",
  "& .MuiListItemText-primary": { fontSize: "14px", fontWeight: 400 },
  "&:hover": {
    backgroundColor: "rgba(255,255,255,0.08)",
    color: "#ffffff",
    borderLeftColor: "#72bfff",
  },
  "&.active": {
    backgroundColor: "rgba(29,130,204,0.35)",
    color: "#ffffff",
    borderLeftColor: "#ffc107",
    "& .MuiListItemText-primary": { fontWeight: 600 },
  },
};

function containsActiveLink(item, activeRoute) {
  return activeRoute?.id === item.id
    || item.children?.some((child) => containsActiveLink(child, activeRoute));
}

function SidebarItem({ item, open, pathname, navigationRoutes, activeRoute, depth = 0 }) {
  const [expandedOverride, setExpandedOverride] = useState(null);
  const route = getItemRoute(navigationRoutes, item);
  const isGroup = Array.isArray(item.children);
  // Direct page loads open the active link's ancestors. A click overrides that for this page.
  const expanded = expandedOverride?.pathname === pathname
    ? expandedOverride.value
    : isGroup && containsActiveLink(item, activeRoute);
  const visible = open && expanded;

  const itemContent = (
    <>
      <ListItemIcon sx={{ minWidth: depth ? 34 : open ? 40 : 32, color: depth ? "inherit" : "#fff" }}>
        {renderSidebarIcon(item, depth ? "small" : "medium")}
      </ListItemIcon>
      {open && <ListItemText primary={item.label} />}
      {open && isGroup && (visible ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
    </>
  );
  const style = depth ? { ...subMenuStyle, ml: 2.2 + (depth - 1) * 2 } : menuStyle;

  if (isGroup) {
    return (
      <li>
        <ListItemButton
          component="button"
          type="button"
          aria-label={item.label}
          aria-expanded={visible}
          onClick={() => setExpandedOverride({ pathname, value: !expanded })}
          sx={{ ...style, width: "calc(100% - 16px)", textAlign: "left" }}
        >
          {itemContent}
        </ListItemButton>
        <Collapse in={visible} timeout="auto" unmountOnExit>
          <List disablePadding>
            {item.children.map((child) => (
              <SidebarItem key={child.id} item={child} open={open} pathname={pathname} navigationRoutes={navigationRoutes} activeRoute={activeRoute} depth={depth + 1} />
            ))}
          </List>
        </Collapse>
      </li>
    );
  }

  return (
    <li>
      <ListItemButton
        {...(route ? {
          component: NavLink,
          to: route.path,
          end: true,
        } : { disabled: true })}
        aria-label={item.label}
        sx={style}
      >
        {itemContent}
      </ListItemButton>
    </li>
  );
}

// React calls this component when AppLayout renders <Sidebar />, passing the current navigation query result as a prop.
export default function Sidebar({ navigation, navigationRoutes, open, headerVisible, onMouseEnter, onMouseLeave }) {
  const { t } = useAppTranslation();
  const { pathname } = useLocation();
  const activeRoute = getNavigationRoute(navigationRoutes, pathname);
  let navigationMessage;
  if (navigation.isPending) {
    navigationMessage = HINTS.COMMON.LOADING_MENU;
  } else if (navigation.error?.response?.status === 401) {
    navigationMessage = ERRORS.NAVIGATION.SIGN_IN_MENU;
  } else if (navigation.isError) {
    navigationMessage = ERRORS.NAVIGATION.MENU_LOAD_FAILED;
  } else if (navigation.data.length === 0) {
    navigationMessage = HINTS.COMMON.NO_MENU_ITEMS;
  }

  return (
    <Box component="nav" aria-label={t("ui.efile_navigation")} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} sx={{
      position: "fixed",
      top: headerVisible ? 60 : 0,
      left: 0,
      bottom: 0,
      width: open ? 230 : 64,
      backgroundImage: `linear-gradient(rgba(9, 55, 98, 0.82), rgba(9, 55, 98, 0.88)), url(${bgNavbar})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      transition: "width 0.25s ease, top 0.25s ease",
      overflowX: "hidden",
      overflowY: "auto",
      zIndex: 1250,
      boxShadow: open ? "4px 0 12px rgba(0,0,0,0.15)" : "2px 0 6px rgba(0,0,0,0.10)",
    }}>
      {navigationMessage ? (
        open && (
          <Typography role="status" variant="body2" sx={{ px: 2, pt: 1, color: "#fff" }}>
            {navigationMessage}
          </Typography>
        )
      ) : (
        <List sx={{ pt: 1 }}>
          {/* Each item has id, label, and icon, plus screenKey for a link or children for a group. */}
          {/* Render one SidebarItem per top-level entry and use its ID as the React key. */}
          {navigation.data.map((item) => (
            <SidebarItem key={item.id} item={item} open={open} pathname={pathname} navigationRoutes={navigationRoutes} activeRoute={activeRoute} />
          ))}
        </List>
      )}
    </Box>
  );
}
