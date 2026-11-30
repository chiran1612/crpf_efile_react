import Box from "@mui/material/Box";
const FormGrid = ({ children, columns = 2, className = "", }) => {
  return (<Box className={`app-form-grid ${className}`.trim()} data-component="form-grid" sx={{
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      md: `repeat(${columns}, minmax(0, 1fr))`,
    },
    gap: 1.5,
    p: 1.5,
  }}>
    {children}
  </Box>);
};
export default FormGrid;
