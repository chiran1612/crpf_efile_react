import { useEffect, useState } from "react";
import { Box, Button, Dialog, IconButton, MenuItem, TextField, Typography } from "@mui/material";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { receiptClosedFilterDialogStyles as styles } from "../styles/ReceiptClosedFilterDialog.styles";
export const emptyClosedReceiptFilters = {
  compNo: "",
  documentNo: "",
  receiptNo: "",
  subject: "",
  priority: "",
  closedBy: "",
  closedReason: "",
};
const ReceiptClosedFilterDialog = ({ open, filters, onClose, onApply, onReset, }) => {
  const [formData, setFormData,] = useState(filters);
  useEffect(() => {
    if (open) {
      setFormData(filters);
    }
  }, [open, filters]);
  const handleChange = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };
  const handleReset = () => {
    setFormData(emptyClosedReceiptFilters);
    onReset();
    onClose();
  };
  return (<Dialog open={open} onClose={onClose} fullWidth maxWidth="md" slotProps={{
    paper: {
      sx: styles.paper,
    },
  }}>
    <Box sx={styles.header}>
      <Typography sx={styles.title}>
        Filter Closed Receipt
      </Typography>

      <Box sx={styles.spacer} />

      <IconButton size="small" onClick={onClose} sx={styles.closeButton}>
        <CloseOutlinedIcon fontSize="small" />
      </IconButton>
    </Box>

    <Box sx={styles.content}>
      <Box sx={styles.grid}>
        <TextField size="small" label="Comp. No." value={formData.compNo} onChange={(event) => handleChange("compNo", event.target.value)} sx={styles.field} />

        <TextField size="small" label="Document No." value={formData.documentNo} onChange={(event) => handleChange("documentNo", event.target.value)} sx={styles.field} />

        <TextField size="small" label="Receipt No." value={formData.receiptNo} onChange={(event) => handleChange("receiptNo", event.target.value)} sx={styles.field} />

        <TextField size="small" label="Subject" value={formData.subject} onChange={(event) => handleChange("subject", event.target.value)} sx={styles.field} />

        <TextField select size="small" label="Priority" value={formData.priority} onChange={(event) => handleChange("priority", event.target.value)} sx={styles.field}>
          <MenuItem value="">
            All
          </MenuItem>

          <MenuItem value="Normal">
            Normal
          </MenuItem>

          <MenuItem value="High">
            High
          </MenuItem>

          <MenuItem value="Urgent">
            Urgent
          </MenuItem>
        </TextField>

        <TextField size="small" label="Closed By" value={formData.closedBy} onChange={(event) => handleChange("closedBy", event.target.value)} sx={styles.field} />

        <TextField size="small" label="Closed Reason" value={formData.closedReason} onChange={(event) => handleChange("closedReason", event.target.value)} sx={styles.field} />
      </Box>
    </Box>

    <Box sx={styles.footer}>
      <Button size="small" variant="outlined" onClick={handleReset} sx={styles.button}>
        Reset
      </Button>

      <Button size="small" variant="contained" startIcon={<SearchIcon />} onClick={() => {
        onApply(formData);
        onClose();
      }} sx={styles.button}>
        Apply Filter
      </Button>
    </Box>
  </Dialog>);
};
export default ReceiptClosedFilterDialog;
