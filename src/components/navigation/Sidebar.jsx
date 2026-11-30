import { useState } from "react";
import { matchPath, NavLink, useLocation } from "react-router-dom";
import { Box, Collapse, List, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { API_BASE_URL } from "../../api/httpClient";
import bgNavbar from "../../assets/images/bg-navbar.png";

const iconAssets = `${(API_BASE_URL ?? "").replace(/\/+$/, "")}/assets`;
const iconClassPattern = /^(?:bi bi-[a-z0-9-]+|(?:fa|fa-solid) fa-[a-z0-9-]+)$/;

const supportedScreenKeys = new Set([
  "home",
  "receipt_CreateNew",
  "receipt_inbox",
  "receipt_sent",
  "receipt_created",
  "receipt_closed",
  "files_part",
  "files_volume",
  "files_CreateNew",
  "files_inbox",
  "files_created",
  "files_sent",
  "files_closed",
  "files_park",
]);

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

function isActiveLink(screenKey, pathname) {
  return Boolean(matchPath(`/${screenKey}`, pathname));
}

function containsActiveLink(item, pathname) {
  return supportedScreenKeys.has(item.screenKey)
    ? isActiveLink(item.screenKey, pathname)
    : Boolean(item.children?.some((child) => containsActiveLink(child, pathname)));
}

function SidebarItem({ item, open, pathname, depth = 0 }) {
  const [expandedOverride, setExpandedOverride] = useState(null);
  const hasRoute = supportedScreenKeys.has(item.screenKey);
  const isGroup = Array.isArray(item.children);
  // Direct page loads open the active link's ancestors. A click overrides that for this page.
  const expanded = expandedOverride?.pathname === pathname
    ? expandedOverride.value
    : isGroup && containsActiveLink(item, pathname);
  const visible = open && expanded;
  const iconClass = typeof item.icon === "string" ? item.icon.trim() : "";

  const itemContent = (
    <>
      <ListItemIcon sx={{ minWidth: depth ? 34 : open ? 40 : 32, color: depth ? "inherit" : "#fff" }}>
        {iconClassPattern.test(iconClass) ? (
          <Box component="i" className={iconClass} aria-hidden="true" sx={{ fontSize: depth ? 20 : 24 }} />
        ) : (
          <DescriptionOutlinedIcon fontSize={depth ? "small" : "medium"} />
        )}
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
              <SidebarItem key={child.id} item={child} open={open} pathname={pathname} depth={depth + 1} />
            ))}
          </List>
        </Collapse>
      </li>
    );
  }

  return (
    <li>
      <ListItemButton
        {...(hasRoute ? {
          component: NavLink,
          to: `/${item.screenKey}`,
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

export default function Sidebar({ navigation, open, headerVisible, onMouseEnter, onMouseLeave }) {
  const { pathname } = useLocation();
  let navigationMessage;
  if (navigation.isPending) {
    navigationMessage = "Loading menu…";
  } else if (navigation.error?.response?.status === 401) {
    navigationMessage = "Sign in to load the menu.";
  } else if (navigation.isError) {
    navigationMessage = "Could not load the menu.";
  } else if (navigation.data.length === 0) {
    navigationMessage = "No menu items available.";
  }

  return (
    <Box component="nav" aria-label="eFile navigation" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} sx={{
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
      <link rel="stylesheet" href={`${iconAssets}/vendor/bootstrap-icons/bootstrap-icons.css`} precedence="sidebar-icons" />
      <link rel="stylesheet" href={`${iconAssets}/css/all.min.css`} precedence="sidebar-icons" />
      {navigationMessage ? (
        open && (
          <Typography role="status" variant="body2" sx={{ px: 2, pt: 1, color: "#fff" }}>
            {navigationMessage}
          </Typography>
        )
      ) : (
        <List sx={{ pt: 1 }}>
          {navigation.data.map((item) => (
            <SidebarItem key={item.id} item={item} open={open} pathname={pathname} />
          ))}
        </List>
      )}
    </Box>
  );
}
