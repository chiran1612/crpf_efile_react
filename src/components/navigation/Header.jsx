import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppBar, Toolbar, Box, IconButton, Badge, Menu, MenuItem, Typography } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import NotificationsIcon from "@mui/icons-material/Notifications";
import AppsIcon from "@mui/icons-material/Apps";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import { ColorModeContext } from "../../main";
import { getUserContext, USER_CONTEXT_EVENT } from "../../api/httpClient";
import crpfLogo from "../../assets/images/crpf-logo.png";
const Header = ({ onSidebarToggle, visible, onHeaderToggle, }) => {
  const navigate = useNavigate();
  const navScrollRef = useRef(null);
  const [userContext, setUserContext] = useState(() => getUserContext());
  useEffect(() => {
    const refreshUserContext = () => {
      setUserContext(getUserContext());
    };
    window.addEventListener(USER_CONTEXT_EVENT, refreshUserContext);
    window.addEventListener("storage", refreshUserContext);
    return () => {
      window.removeEventListener(USER_CONTEXT_EVENT, refreshUserContext);
      window.removeEventListener("storage", refreshUserContext);
    };
  }, []);
  const scrollNav = (direction) => {
    navScrollRef.current?.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };
  // const [darkMode, setDarkMode] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const navItems = [
    {
      title: "DASHBOARD",
      items: [
        { label: "View", path: "/" },
        { label: "Advance Search", path: "/advance-search" },
      ],
    },
    {
      title: "FILES",
      items: [
        { label: "Create", path: "/files/create" },
        { label: "Inbox", path: "/files/inbox" },
        { label: "Created", path: "/files/created" },
        { label: "Sent", path: "/files/sent" },
      ],
    },
    {
      title: "RECEIPTS",
      items: [
        { label: "Create", path: "/receipts/browse-diarise" },
        { label: "Inbox", path: "/receipts/inbox" },
        { label: "Created", path: "/receipts/created" },
        { label: "Sent", path: "/receipts/sent" },
      ],
    },
    {
      title: "ISSUE",
      items: [{ label: "ISSUE", path: "/issue" }],
    },
  ];
  const { mode, toggleColorMode, } = useContext(ColorModeContext);
  const darkMode = mode === "dark";
  const handleLogout = () => {
    setProfileAnchor(null);
    // API/Auth team baad me actual logout connect karegi
    console.log("Logout clicked");
  };
  // Font size state with localStorage persistence
  const [fontSize, setFontSize] = useState(() => {
    const savedSize = localStorage.getItem("app-font-size");
    return savedSize ? Number(savedSize) : 16;
  });
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [fontSize]);
  const updateFontSize = (size) => {
    document.documentElement.style.fontSize = `${size}px`;
    setFontSize(size);
    localStorage.setItem("app-font-size", String(size));
  };
  const increaseFont = () => {
    if (fontSize < 18) {
      updateFontSize(fontSize + 1);
    }
  };
  const decreaseFont = () => {
    if (fontSize > 14) {
      updateFontSize(fontSize - 1);
    }
  };
  const resetFont = () => {
    updateFontSize(16);
  };
  return (<>
    <AppBar position="fixed" elevation={0} sx={{
      height: "60px",
      bgcolor: "background.paper",
      color: "text.primary",
      borderBottom: "1px solid",
      borderColor: "divider",
      zIndex: 1300,
      transform: visible
        ? "translateY(0)"
        : "translateY(-100%)",
      transition: "transform 0.25s ease",
    }}>
      <Toolbar sx={{
        minHeight: "60px !important",
        px: "10px !important",
        gap: 1,
      }}>
        {/* Left Section */}
        <IconButton onClick={onSidebarToggle}>
          <MenuIcon />
        </IconButton>

        <img src={crpfLogo} alt="CRPF" style={{
          width: 42,
          height: 42,
          objectFit: "contain",
        }} />

        <Typography sx={{
          fontSize: { xs: 18, md: 24 },
          fontWeight: 600,
          color: "#0876c9",
          whiteSpace: "nowrap",
          mr: 2,
        }}>
          SELO 2.0
        </Typography>
        {/* Center Navigation */}
        <Box sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mx: 1,
        }}>
          {/* Left Scroll */}
          <IconButton size="small" onClick={() => scrollNav("left")} sx={{
            width: 30,
            height: 30,
            flexShrink: 0,
            bgcolor: "#d5dce3",
            mr: 0.5,
            "&:hover": {
              bgcolor: "#c3ccd5",
            },
          }}>
            <ChevronLeftIcon fontSize="small" />
          </IconButton>

          {/* Scroll Area */}
          <Box ref={navScrollRef} sx={{
            flex: 1,
            minWidth: 0,
            overflowX: "auto",
            overflowY: "hidden",
            scrollBehavior: "smooth",
            scrollbarWidth: "none",
            maxWidth: "970px",
            "&::-webkit-scrollbar": {
              display: "none",
            },
          }}>
            <Box sx={{
              display: "flex",
              alignItems: "center",
              width: "max-content",
              bgcolor: "background.paper",
              borderRadius: "18px",
              p: "5px 15px",
            }}>
              {navItems.map((group) => (<Box key={group.title} sx={{
                display: "flex",
                alignItems: "center",
                flexShrink: 0,
              }}>
                <Box sx={{
                  px: 1.4,
                  height: 30,
                  display: "flex",
                  alignItems: "center",
                  bgcolor: "#183a61",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  whiteSpace: "nowrap",
                }}>
                  {group.title}
                </Box>

                {group.items.map((item) => (<Box key={`${group.title}-${item.label}`} component="button" onClick={() => navigate(item.path)} sx={{
                  border: 0,
                  height: 30,
                  px: 1.3,
                  bgcolor: "#0876c9",
                  color: "#fff",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  "&:hover": {
                    bgcolor: "#0565ae",
                  },
                }}>
                  {item.label}
                </Box>))}
              </Box>))}
            </Box>
          </Box>

          {/* Right Scroll */}
          <IconButton size="small" onClick={() => scrollNav("right")} sx={{
            width: 30,
            height: 30,
            flexShrink: 0,
            bgcolor: "#d5dce3",
            ml: 0.5,
            "&:hover": {
              bgcolor: "#c3ccd5",
            },
          }}>
            <ChevronRightIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Right Section */}

        {/* Theme */}
        <IconButton onClick={toggleColorMode} title={darkMode
          ? "Switch to Light Mode"
          : "Switch to Dark Mode"} aria-label={darkMode
            ? "Switch to light mode"
            : "Switch to dark mode"} sx={{
              color: darkMode
                ? "#facc15"
                : "#173d6b",
              "&:hover": {
                bgcolor: darkMode
                  ? "rgba(255,255,255,0.08)"
                  : "#e9f2fa",
              },
            }}>
          {darkMode ? (<LightModeIcon />) : (<DarkModeIcon />)}
        </IconButton>

        {/* Language */}
        <Box component="select" defaultValue="en" sx={{
          border: 0,
          outline: 0,
          bgcolor: "transparent",
          fontSize: "0.75rem",
          cursor: "pointer",
          color: "text.primary",
        }}>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </Box>

        {/* Accessibility Font Controls */}
        <Box sx={{
          display: "flex",
          alignItems: "center",
          height: 28,
          border: "1px solid #d7e1ea",
          borderRadius: "5px",
          overflow: "hidden",
          bgcolor: "background.paper",
          flexShrink: 0,
        }}>
          <Box component="button" type="button" onClick={decreaseFont} disabled={fontSize <= 14} title="Decrease Font Size" aria-label="Decrease font size" sx={{
            border: 0,
            bgcolor: "transparent",
            height: "100%",
            px: 0.6,
            cursor: fontSize <= 14 ? "default" : "pointer",
            fontSize: "0.72rem",
            fontWeight: 700,
            color: fontSize <= 14 ? "#aab4bd" : "#173d6b",
            "&:hover": {
              bgcolor: fontSize <= 14 ? "transparent" : "#e9f2fa",
            },
          }}>
            A−
          </Box>

          <Box component="button" type="button" onClick={resetFont} title="Default Font Size" aria-label="Reset font size" sx={{
            border: 0,
            borderLeft: "1px solid #d7e1ea",
            borderRight: "1px solid #d7e1ea",
            bgcolor: fontSize === 16 ? "#173d6b" : "transparent",
            color: fontSize === 16 ? "#ffffff" : "#173d6b",
            height: "100%",
            px: 0.7,
            cursor: "pointer",
            fontSize: "0.75rem",
            fontWeight: 700,
            "&:hover": {
              bgcolor: fontSize === 16 ? "#173d6b" : "#e9f2fa",
            },
          }}>
            A
          </Box>

          <Box component="button" type="button" onClick={increaseFont} disabled={fontSize >= 18} title="Increase Font Size" aria-label="Increase font size" sx={{
            border: 0,
            bgcolor: "transparent",
            height: "100%",
            px: 0.6,
            cursor: fontSize >= 18 ? "default" : "pointer",
            fontSize: "0.82rem",
            fontWeight: 700,
            color: fontSize >= 18 ? "#aab4bd" : "#173d6b",
            "&:hover": {
              bgcolor: fontSize >= 18 ? "transparent" : "#e9f2fa",
            },
          }}>
            A+
          </Box>
        </Box>

        {/* Notification */}
        <IconButton>
          <Badge badgeContent={4} color="warning" sx={{
            "& .MuiBadge-badge": {
              fontSize: 9,
              minWidth: 16,
              height: 16,
            },
          }}>
            <NotificationsIcon />
          </Badge>
        </IconButton>

        {/* Apps */}
        <IconButton>
          <AppsIcon />
        </IconButton>

        {/* Profile */}
        <Box onClick={(event) => setProfileAnchor(event.currentTarget)} sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          gap: 0.7,
          ml: 0.5,
          px: 0.8,
          py: 0.4,
          "&:hover": {
            bgcolor: "#dfeaf5",
          },
        }}>
          <img src={crpfLogo} alt="User" style={{
            width: 32,
            height: 32,
            objectFit: "contain",
          }} />

          <Typography sx={{
            display: { xs: "none", lg: "block" },
            fontSize: "0.75rem",
            fontWeight: 600,
            maxWidth: 105,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {userContext.name || "User"}
          </Typography>

          <KeyboardArrowDownIcon sx={{
            fontSize: 17,
            display: { xs: "none", lg: "block" },
          }} />
        </Box>
      </Toolbar>
    </AppBar>

    <IconButton onClick={onHeaderToggle} size="small" sx={{
      position: "fixed",
      top: visible ? "59px" : "0px",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 1400,
      width: 40,
      height: 20,
      bgcolor: "background.paper",
      border: "1px solid",
      borderColor: "divider",
      borderRadius: "0 0 8px 8px",
      transition: "top 0.25s ease",
      "&:hover": {
        bgcolor: "action.hover",
      },
    }}>
      {visible ? (<KeyboardArrowUpIcon sx={{ fontSize: "1.125rem" }} />) : (<KeyboardArrowDownIcon sx={{ fontSize: "1.125rem" }} />)}
    </IconButton>

    {/* Profile Dropdown */}
    <Menu anchorEl={profileAnchor} open={Boolean(profileAnchor)} onClose={() => setProfileAnchor(null)} slotProps={{
      paper: {
        sx: {
          width: 240,
          mt: 1,
        },
      },
    }}>
      <MenuItem>
        <BadgeOutlinedIcon sx={{ mr: 1.5 }} />
        {userContext.forceNo || "—"}
      </MenuItem>

      <MenuItem onClick={() => {
        setProfileAnchor(null);
        navigate("/settings");
      }}>
        <SettingsOutlinedIcon sx={{ mr: 1.5 }} />
        Settings
      </MenuItem>

      <MenuItem onClick={handleLogout} sx={{
        color: "#dc3545",
        fontWeight: 600,
      }}>
        <LogoutIcon sx={{ mr: 1.5 }} />
        Logout
      </MenuItem>
    </Menu>
  </>);
};
export default Header;
