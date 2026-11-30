import { Box, Typography } from "@mui/material";
const HomePage = () => {
  return (<Box sx={{
    padding: 3,
  }}>
    <Typography variant="h5" sx={{ fontWeight: 700, color: "#173d6b" }}>
      Home
    </Typography>

    <Typography sx={{ mt: 1, color: "#6b7280", }}>
      Welcome to eFile System
    </Typography>
  </Box>);
};
export default HomePage;
