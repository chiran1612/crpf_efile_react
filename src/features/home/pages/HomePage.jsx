import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { Box, Typography } from "@mui/material";
import { HINTS } from "../../../constants/messages";
const HomePage = () => {
  const { t } = useAppTranslation();
  return (<Box sx={{
    padding: 3,
  }}>
    <Typography variant="h5" sx={{ fontWeight: 700, color: "#173d6b" }}>
      {t("home")}
    </Typography>

    <Typography sx={{ mt: 1, color: "#6b7280", }}>
      {HINTS.COMMON.WELCOME}
    </Typography>
  </Box>);
};
export default HomePage;
