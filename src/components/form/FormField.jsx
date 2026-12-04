import { Box, Typography } from "@mui/material";
const FormField = ({ name, label, required = false, children, className = "", }) => {
  return (<Box className={`app-form-field ${className}`.trim()} data-component="form-field" data-field={name}>
    <Typography component="label" htmlFor={name} className="app-form-label" sx={{
      display: "block",
      mb: 0.6,
      fontSize: "0.78rem",
      fontWeight: 600,
      color: "text.primary",
    }}>
      {label}

      {required && (<Box component="span" className="app-form-required" sx={{
        ml: 0.4,
        color: "error.main",
      }}>
        *
      </Box>)}
    </Typography>

    {children}
  </Box>);
};
export default FormField;
