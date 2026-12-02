import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button } from '@mui/material';
export function FileViewModal({ open, title, onClose, children }) {
  const { t } = useAppTranslation();
  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="file-view-modal-title"><DialogTitle id="file-view-modal-title">{title}</DialogTitle><DialogContent dividers>{children}</DialogContent><DialogActions><Button onClick={onClose}>{t("ui.close")}</Button></DialogActions></Dialog>;
}
