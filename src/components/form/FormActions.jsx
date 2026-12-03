import Box from "@mui/material/Box";
const FormActions = ({ children, className = "", }) => {
  return (<Box className={`app-form-actions ${className}`.trim()} data-component="form-actions" sx={(theme) => ({
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 1,
    px: 1.5,
    py: 1.25,
    borderTop: `1px solid ${theme.palette.divider}`,
    bgcolor: theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.02)"
      : "#fafbfd",
  })}>
    {children}
  </Box>);
};
export default FormActions;
