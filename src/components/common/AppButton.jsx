import Button from "@mui/material/Button";
const AppButton = ({ children, className = "", componentName = "app-button", sx, ...props }) => {
  return (<Button {...props} className={`app-button ${className}`.trim()} data-component={componentName} sx={[
    {
      textTransform: "none",
      fontWeight: 600,
      borderRadius: 1.5,
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ]}>
    {children}
  </Button>);
};
export default AppButton;
