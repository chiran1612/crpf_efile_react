import { Box, Typography } from "@mui/material";
const FormSection = ({ title, icon, rightContent, children, name, className = "", }) => {
  const sectionName = name ??
    title
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  return (<Box component="section" className={`app-form-section ${className}`.trim()} data-component="form-section" data-section={sectionName} sx={{
    width: "100%",
  }}>
    <Box className="app-form-section-header" sx={(theme) => ({
      minHeight: 38,
      px: 1.5,
      display: "flex",
      alignItems: "center",
      gap: 0.8,
      bgcolor: theme.palette.mode === "dark"
        ? "rgba(255,255,255,0.04)"
        : "#f5f8fc",
      borderTop: `1px solid ${theme.palette.divider}`,
      borderBottom: `1px solid ${theme.palette.divider}`,
      color: "text.primary",
    })}>
      {icon && (<Box className="app-form-section-icon" sx={{
        display: "flex",
        alignItems: "center",
        color: "primary.main",
        "& svg": {
          fontSize: 19,
        },
      }}>
        {icon}
      </Box>)}

      <Typography className="app-form-section-title" sx={{
        fontSize: "0.82rem",
        fontWeight: 700,
        color: "text.primary",
      }}>
        {title}
      </Typography>

      {rightContent && (<Box className="app-form-section-action" sx={{
        ml: "auto",
        display: "flex",
        alignItems: "center",
      }}>
        {rightContent}
      </Box>)}
    </Box>

    {children}
  </Box>);
};
export default FormSection;
