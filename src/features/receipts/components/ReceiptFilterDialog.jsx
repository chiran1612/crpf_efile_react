import { useEffect, useState } from "react";
import { Box, Button, Dialog, MenuItem, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import CloseIcon from "@mui/icons-material/Close";
export const emptyReceiptFilters = {
  compNo: "",
  documentNo: "",
  receiptNo: "",
  subject: "",
  priority: "",
  sentBy: "",
};
const ReceiptFilterDialog = ({ open, onClose, filters, onApply, onReset, }) => {
  const [formData, setFormData] = useState(filters);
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
    setFormData(emptyReceiptFilters);
    onReset();
    onClose();
  };
  return (<Dialog open={open} onClose={onClose} fullWidth maxWidth="md" slotProps={{
    paper: {
      sx: {
        borderRadius: 1,
      },
    },
  }}>
    {/* Header */}

    <Box sx={{
      minHeight: 44,
      px: 2,
      bgcolor: "#0878c9",
      color: "#fff",
      display: "flex",
      alignItems: "center",
    }}>
      <Typography sx={{
        fontSize: "0.95rem",
        fontWeight: 600,
      }}>
        Filter Receipt
      </Typography>

      <Box sx={{ flex: 1 }} />

      <Button size="small" onClick={onClose} sx={{
        minWidth: 32,
        color: "#fff",
      }}>
        <CloseIcon fontSize="small" />
      </Button>
    </Box>

    {/* Form */}

    <Box sx={{
      p: 2,
      display: "grid",
      gridTemplateColumns: {
        xs: "1fr",
        sm: "1fr 1fr",
        md: "repeat(3, 1fr)",
      },
      gap: 2,
    }}>
      <TextField size="small" label="Comp. No." value={formData.compNo} onChange={(e) => handleChange("compNo", e.target.value)} />

      <TextField size="small" label="Document No." value={formData.documentNo} onChange={(e) => handleChange("documentNo", e.target.value)} />

      <TextField size="small" label="Receipt No." value={formData.receiptNo} onChange={(e) => handleChange("receiptNo", e.target.value)} />

      <TextField size="small" label="Subject" value={formData.subject} onChange={(e) => handleChange("subject", e.target.value)} />

      <TextField select size="small" label="Priority" value={formData.priority} onChange={(e) => handleChange("priority", e.target.value)}>
        <MenuItem value="">All</MenuItem>
        <MenuItem value="1">High</MenuItem>
        <MenuItem value="Normal">Normal</MenuItem>
        {/* 1211 START */}
        <MenuItem value="IMMEDIATE">IMMEDIATE</MenuItem>
        <MenuItem value="MOST IMMEDIATE">MOST IMMEDIATE</MenuItem>
        <MenuItem value="OUT TODAY">OUT TODAY</MenuItem>
        {/* 1211 END */}
      </TextField>

      <TextField size="small" label="Sent By" value={formData.sentBy} onChange={(e) => handleChange("sentBy", e.target.value)} />
    </Box>

    {/* Footer */}

    <Box sx={{
      px: 2,
      py: 1.5,
      borderTop: "1px solid #e2e8ee",
      display: "flex",
      justifyContent: "flex-end",
      gap: 1,
      flexWrap: "wrap",
    }}>
      <Button size="small" variant="outlined" startIcon={<RestartAltIcon />} onClick={handleReset}>
        Reset
      </Button>

      <Button size="small" variant="contained" startIcon={<SearchIcon />} onClick={() => {
        onApply(formData);
        onClose();
      }}>
        Apply Filter
      </Button>

      <Button size="small" variant="outlined" color="error" startIcon={<CloseIcon />} onClick={onClose}>
        Close
      </Button>
    </Box>
  </Dialog>);
};
export default ReceiptFilterDialog;
