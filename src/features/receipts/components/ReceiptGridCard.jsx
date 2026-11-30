import { Box, Checkbox, Typography } from "@mui/material";
import FolderIcon from "@mui/icons-material/Folder";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import BoltIcon from "@mui/icons-material/Bolt";
import PersonIcon from "@mui/icons-material/Person";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AlarmIcon from "@mui/icons-material/Alarm";
import CommentOutlinedIcon from "@mui/icons-material/CommentOutlined";
// 1011 START
const ReceiptGridCard = ({ receipt, selected, onSelect, onView, }) => {
// 1011 END
  const rows = [
    {
      label: "COMP NO.",
      value: receipt.compNo,
      icon: <FolderIcon />,
    },
    {
      label: "RECEIPT NO.",
      value: receipt.receiptNo,
      icon: <DescriptionOutlinedIcon />,
      link: true,
    },
    {
      label: "DOCUMENT NO.",
      value: receipt.documentNo,
      icon: <FolderIcon />,
    },
    {
      label: "SUBJECT",
      value: receipt.subject,
      icon: <DescriptionOutlinedIcon />,
    },
    {
      label: "SENDER",
      value: receipt.sender || "—",
      icon: <BoltIcon />,
    },
    {
      label: "SENT BY",
      value: receipt.sentBy || "—",
      icon: <PersonIcon />,
    },
    {
      label: "SENT ON",
      value: receipt.sentOn || "—",
      icon: <CalendarMonthIcon />,
    },
    {
      label: "READ ON",
      value: receipt.readOn || "—",
      icon: <DescriptionOutlinedIcon />,
    },
    {
      label: "DUE ON",
      value: receipt.dueOn || "—",
      icon: <AlarmIcon />,
    },
    {
      label: "REMARKS",
      value: receipt.remarks || "—",
      icon: <CommentOutlinedIcon />,
    },
  ];
  return (<Box onClick={onSelect} sx={{
    position: "relative",
    width: 290,
    bgcolor: "background.paper",
    border: selected
      ? "1px solid #0878c9"
      : "1px solid #d9d9d9",
    borderRadius: "10px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
    p: "20px 15px",
    cursor: "pointer",
    "&:hover": {
      boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
    },
  }}>
    {/* Selection */}
    <Checkbox size="small" checked={selected} onClick={(e) => e.stopPropagation()} onChange={onSelect} sx={{
      position: "absolute",
      top: 2,
      left: 5,
      p: 0.4,
      opacity: selected ? 1 : 0,
      ".MuiBox-root:hover &": {
        opacity: 1,
      },
    }} />

    {rows.map((item) => (<Box key={item.label} sx={{
      minHeight: 34,
      display: "flex",
      alignItems: "center",
      borderBottom: "1px solid #eeeeee",
      "&:last-child": {
        borderBottom: 0,
      },
    }}>
      <Box sx={{
        width: 20,
        display: "flex",
        alignItems: "center",
        "& svg": {
          fontSize: "0.8rem",
          color: "#8b83c5",
        },
      }}>
        {item.icon}
      </Box>

      <Typography sx={{
        width: 105,
        fontSize: "0.7rem",
        fontWeight: 700,
        color: "text.primary",
        whiteSpace: "nowrap",
      }}>
        {item.label}
      </Typography>

      {/* 1011 START */}
      <Typography
        title={item.value}
        onClick={
          item.link && onView
            ? (e) => {
              e.stopPropagation();
              onView();
            }
            : undefined
        }
        sx={{
          flex: 1,
          minWidth: 0,
          textAlign: "right",
          fontSize: "0.75rem",
          color: item.link ? "#0878c9" : "text.primary",
          cursor: item.link && onView ? "pointer" : "inherit",
          "&:hover": item.link && onView ? { textDecoration: "underline" } : undefined,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {item.value}
      </Typography>
      {/* 1011 END */}
    </Box>))}
  </Box>);
};
export default ReceiptGridCard;
