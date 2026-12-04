import { useAppTranslation } from "../../hooks/useAppTranslation";
import { useLocation, useOutletContext } from "react-router-dom";
import { Alert, Box, Typography } from "@mui/material";
import { ERRORS } from "../../constants/messages";
import { getNavigationRoute } from "./navigationRoutes";

export default function NavigationPage() {
  const { t } = useAppTranslation();
  const { pathname } = useLocation();
  const { navigation, navigationRoutes } = useOutletContext();
  let message;

  if (navigation.isPending) {
    return <Typography role="status" sx={{ p: 3 }}>{t("ui.loading_page")}</Typography>;
  }
  if (navigation.isError) {
    message = navigation.error?.response?.status === 401
      ? ERRORS.NAVIGATION.SIGN_IN_PAGE
      : ERRORS.NAVIGATION.LOAD_FAILED;
  } else {
    const route = getNavigationRoute(navigationRoutes, pathname);
    if (route) {
      const Page = route.Component;
      return <Page key={route.id} />;
    }
    message = ERRORS.NAVIGATION.PAGE_NOT_FOUND;
  }

  return <Box sx={{ p: 3 }}><Alert severity="info">{message}</Alert></Box>;
}
