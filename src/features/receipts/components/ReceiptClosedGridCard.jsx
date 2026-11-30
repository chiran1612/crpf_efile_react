import { Box, Checkbox, Typography } from "@mui/material";
import { receiptClosedGridCardStyles as styles } from "../styles/ReceiptClosedGridCard.styles";
const ReceiptClosedGridCard = ({ receipt, selected, onSelect, onView, }) => {
  const rows = [
    {
      label: "COMP NO.",
      value: receipt.compNo,
    },
    {
      label: "DOCUMENT NO.",
      value: receipt.documentNo,
    },
    {
      label: "RECEIPT NO.",
      value: receipt.receiptNo,
      receiptLink: true,
    },
    {
      label: "SUBJECT",
      value: receipt.subject,
    },
    {
      label: "PRIORITY",
      value: receipt.priority,
    },
    {
      label: "CLOSED BY",
      value: receipt.closedBy,
    },
    {
      label: "CLOSED ON",
      value: receipt.closedOn,
    },
    {
      label: "CLOSED REASON",
      value: receipt.closedReason,
    },
    {
      label: "REMARKS",
      value: receipt.remarks,
    },
  ];
  return (<Box onClick={onSelect} sx={styles.card(selected)}>
    <Checkbox size="small" checked={selected} onClick={(event) => event.stopPropagation()} onChange={onSelect} sx={styles.checkbox} />

    {rows.map((item) => (<Box key={item.label} sx={styles.row}>
      <Typography sx={styles.label}>
        {item.label}
      </Typography>

      <Typography title={item.value || "—"} onClick={item.receiptLink
        ? (event) => {
          event.stopPropagation();
          onView();
        }
        : undefined} sx={item.receiptLink
          ? styles.receiptValue
          : styles.value}>
        {item.value || "—"}
      </Typography>
    </Box>))}
  </Box>);
};
export default ReceiptClosedGridCard;
