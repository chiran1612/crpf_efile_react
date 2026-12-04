import TextField from "@mui/material/TextField";
const AppInput = ({ name, onChange, className = "", sx, ...props }) => {
  const handleChange = (event) => {
    onChange?.(event.target.value);
  };
  return (<TextField {...props} name={name} fullWidth size="small" className={`app-input ${className}`.trim()} data-component="app-input" data-field={name} onChange={handleChange} sx={[
    {
      "& .MuiOutlinedInput-root": {
        bgcolor: "background.paper",
        color: "text.primary",
        transition: "background-color 0.2s ease, border-color 0.2s ease",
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
      "& .MuiInputBase-input": {
        color: "text.primary",
        "&::placeholder": {
          color: "text.secondary",
          opacity: 0.8,
        },
        "&.Mui-disabled": {
          WebkitTextFillColor: (theme) => theme.palette.text.secondary,
        },
      },
      "& .MuiFormHelperText-root": {
        mx: 0,
      },
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ]} />);
};
export default AppInput;
