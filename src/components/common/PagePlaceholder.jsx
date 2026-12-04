import { Box, Typography } from "@mui/material";
const PagePlaceholder = ({ title }) => {
  return (<Box sx={{ p: 2 }}>
    <Typography sx={{
      fontSize: "1.25rem",
      fontWeight: 600,
      color: "#173d6b",
    }}>
      {title}
    </Typography>
  </Box>);
};
export default PagePlaceholder;
