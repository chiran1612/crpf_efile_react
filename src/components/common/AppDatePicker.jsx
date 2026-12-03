import TextField from "@mui/material/TextField";
const AppDatePicker = ({ name, value, min, max, onChange, className = "", sx, ...props }) => {
  return (<TextField {...props} type="date" name={name} value={value ?? ""} fullWidth size="small" className={`app-date-picker ${className}`.trim()} data-component="app-date-picker" data-field={name} onChange={(event) => onChange?.(event.target.value)} slotProps={{
    htmlInput: {
      min,
      max,
    },
  }} sx={[
    {
      "& .MuiOutlinedInput-root": {
        bgcolor: "background.paper",
        color: "text.primary",
        "& fieldset": {
          borderColor: "divider",
        },
        "&:hover fieldset": {
          borderColor: "primary.main",
        },
        "&.Mui-focused fieldset": {
          borderColor: "primary.main",
        },
        "&.Mui-disabled": {
          bgcolor: (theme) => theme.palette.mode === "dark"
            ? "rgba(255,255,255,0.04)"
            : "rgba(0,0,0,0.03)",
        },
      },
      "& input": {
        color: "text.primary",
      },
      '& input[type="date"]::-webkit-calendar-picker-indicator': {
        cursor: "pointer",
        opacity: 0.75,
        filter: (theme) => theme.palette.mode === "dark"
          ? "invert(1)"
          : "none",
      },
      '& input[type="date"]::-webkit-calendar-picker-indicator:hover': {
        opacity: 1,
      },
      "& .MuiFormHelperText-root": {
        mx: 0,
      },
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ]} />);
};
export default AppDatePicker;
