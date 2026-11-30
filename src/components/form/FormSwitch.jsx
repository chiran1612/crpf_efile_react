import { Box, Switch, Typography } from "@mui/material";
const FormSwitch = ({ name, label, checked, onChange, disabled = false, className = "", }) => {
  return (<Box className={`app-form-switch ${className}`.trim()} data-component="form-switch" data-field={name} sx={{
    display: "flex",
    alignItems: "center",
    gap: 0.4,
  }}>
    <Switch name={name} size="small" checked={checked} disabled={disabled} slotProps={{
      input: {
        "aria-label": label,
      },
    }} onChange={(event) => onChange(event.target.checked)} />

    <Typography component="span" sx={{
      fontSize: "0.78rem",
      fontWeight: 500,
      color: disabled
        ? "text.disabled"
        : "text.secondary",
    }}>
      {label}
    </Typography>
  </Box>);
};
export default FormSwitch;
