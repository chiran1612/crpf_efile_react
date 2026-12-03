import { Box, Checkbox, Typography } from "@mui/material";
// 1011 START
const ReceiptSentGridCard = ({ receipt, selected, onSelect, onView, }) => {
// 1011 END
  const rows = [
    ["COMP NO.", receipt.compNo],
    ["DOCUMENT NO.", receipt.documentNo],
    ["RECEIPT NO.", receipt.receiptNo],
    ["SUBJECT", receipt.subject],
    ["PRIORITY", receipt.priority],
    ["SENT TO", receipt.sentTo],
    ["SENT ON", receipt.sentOn],
    ["READ ON", receipt.readOn || "—"],
    ["DUE ON", receipt.dueOn || "—"],
    ["REMARKS", receipt.remarks || "—"],
  ];
  return (<Box onClick={onSelect} sx={{
    position: "relative",
    bgcolor: "background.paper",
    border: selected
      ? "1px solid #0878c9"
      : "1px solid #d7dfe7",
    borderRadius: 2,
    p: "2.5rem 1.5rem 1.5rem",
    boxShadow: "0 2px 7px rgba(0,0,0,.07)",
    cursor: "pointer",
  }}>
    <Checkbox size="small" checked={selected} onClick={(e) => e.stopPropagation()} onChange={onSelect} sx={{
      position: "absolute",
      left: 10,
      top: 5,
    }} />

    {rows.map(([label, value]) => (<Box key={label} sx={{
      minHeight: 32,
      display: "flex",
      alignItems: "center",
      gap: 1,
      borderBottom: "1px solid #edf0f3",
    }}>
      <Typography sx={{
        width: 110,
        flexShrink: 0,
        fontSize: "0.68rem",
        fontWeight: 700,
        color: "text.secondary",
      }}>
        {label}
      </Typography>

      {/* 1011 START */}
      <Typography
        onClick={
          label === "RECEIPT NO." && onView
            ? (e) => {
              e.stopPropagation();
              onView();
            }
            : undefined
        }
        sx={{
          minWidth: 0,
          flex: 1,
          textAlign: "right",
          fontSize: "0.74rem",
          color: label === "RECEIPT NO."
            ? "#355cff"
            : "text.primary",
          cursor: label === "RECEIPT NO." && onView ? "pointer" : "inherit",
          "&:hover": label === "RECEIPT NO." && onView ? { textDecoration: "underline" } : undefined,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </Typography>
      {/* 1011 END */}
    </Box>))}
  </Box>);
};
export default ReceiptSentGridCard;
