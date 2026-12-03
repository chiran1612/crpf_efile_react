import { useAppTranslation } from "../../../hooks/useAppTranslation";
// 1011 START
import { useParams } from "react-router-dom";
import { ERRORS } from "../../../constants/messages";
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ContactPageOutlinedIcon from "@mui/icons-material/ContactPageOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
// 1911 START
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ClosedReceiptDialog from "../components/ClosedReceiptDialog";
import useReceiptView from "../hooks/useReceiptView";
// 1911 END
import { receiptViewStyles as styles } from "../styles/ReceiptView.styles";
// 1011 END

const ReceiptView = () => {
  const { t } = useAppTranslation();
  const { id } = useParams();

  // 1011 START
  const {
    routeId,
    receipt,
    isLoading,
    apiError,
    reload,
    goBack,
    goSend,
    goMovement,
    closedReceiptOpen,
    isClosing,
    closeError,
    closeDialogReceipts,
    openClose,
    closeClose,
    confirmClose,
  } = useReceiptView(id);
  // 1011 END
  
  if (isLoading && !receipt) {
    return (<Box className="receipt-view-loading" data-page="receipt-view-loading" sx={{ ...styles.notFound, display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5 }}>
      <CircularProgress size={22} />
      <Typography>{t("ui.loading_receipt_details")}</Typography>
    </Box>);
  }

  if (!receipt) {
    return (<Box className="receipt-view-not-found" data-page="receipt-view-not-found" sx={styles.notFound}>
      {apiError ? (<Alert severity="error" sx={{ mb: 2, textAlign: "left" }}>
        {apiError}
      </Alert>) : null}
      <Typography sx={{ mb: 2 }}>
        {apiError ? ERRORS.RECEIPT.LOAD_UNABLE_WITH_ID(routeId) : ERRORS.RECEIPT.NOT_FOUND}
      </Typography>
      <Box sx={{ display: "inline-flex", gap: 1 }}>
        <Button size="small" variant="outlined" onClick={goBack}>
          {t("efile.btn.back")}
        </Button>
        {routeId ? (<Button size="small" variant="contained" onClick={reload}>
          {t("efile.note.pagination.retry")}
        </Button>) : null}
      </Box>
    </Box>);
  }

  return (<Box className="receipt-view-page app-page" data-page="receipt-view" data-receipt-id={receipt.id} sx={styles.page}>
    {/* PAGE HEADER */}

    <Box className="receipt-view-header app-page-header" data-component="page-header" sx={styles.header}>
      <DescriptionOutlinedIcon sx={styles.headerIcon} />

      <Typography sx={styles.title}>
        {t("receipt.breadcrumb.ereceipt")}
      </Typography>

      <Typography color="text.secondary">
        /
      </Typography>

      <Typography sx={styles.breadcrumb}>
        View
      </Typography>

      <Box sx={styles.spacer} />

      <Button size="small" variant="outlined" startIcon={<AccountTreeOutlinedIcon />} onClick={goMovement} className="receipt-view-movement-button" data-component="receipt-movement-button" sx={styles.actionButton}>
        Movement
      </Button>

      <Button size="small" variant="outlined" color="success" startIcon={<SendOutlinedIcon />} onClick={goSend} className="receipt-view-send-button" data-component="receipt-send-button" sx={styles.actionButton}>
        Send
      </Button>

      {/* 1911 START */}
      <Button
        size="small"
        variant="outlined"
        color="error"
        disabled={isClosing}
        startIcon={<CancelOutlinedIcon />}
        onClick={openClose}
        className="receipt-view-close-button"
        data-component="receipt-close-button"
        sx={styles.actionButton}
      >
        Close
      </Button>
      {/* 1911 END */}
    </Box>

    {/* MAIN CONTENT */}

    <Box className="receipt-view-content" data-component="receipt-view-content" sx={styles.mainGrid}>
      {/* PDF PANEL */}

      <Box className="receipt-view-pdf-container" data-component="receipt-pdf-container" sx={styles.pdfContainer}>
        <Box className="receipt-view-pdf-subject-bar" sx={styles.pdfSubjectBar}>
          <Box className="receipt-view-subject-badge" sx={styles.subjectBadge}>
            Subject: {receipt.subject}
          </Box>
        </Box>

        {receipt.pdfUrl ? (<Box component="iframe" title={t("ui.receipt_pdf")} src={`${receipt.pdfUrl}#toolbar=1&navpanes=1&view=FitH`} className="receipt-view-pdf-frame" data-component="receipt-pdf-frame" sx={styles.pdfFrame} />) : (<Box className="receipt-view-pdf-unavailable" data-component="receipt-pdf-unavailable" sx={{
          flex: 1,
          minHeight: 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "background.default",
          color: "text.secondary",
        }}>
          {ERRORS.RECEIPT.PDF_UNAVAILABLE}
        </Box>)}
      </Box>

      {/* DETAILS PANEL */}

      <Box className="receipt-view-details-panel" data-component="receipt-details-panel" sx={styles.panel}>
        <Box className="receipt-view-details-top-bar" sx={styles.detailsTopBar}>
          <Box className="receipt-view-comp-number" data-field="compNo" sx={styles.compBadge}>
            Comp. No.: {receipt.compNo}
          </Box>

          <Typography sx={styles.separator}>
            |
          </Typography>

          <Box className="receipt-view-receipt-number" data-field="receiptNo" sx={styles.receiptBadge}>
            Receipt No.: {receipt.receiptNo}
          </Box>
        </Box>

        {/* DIARY DETAILS */}

        <SectionHeader name="diary-details" title={t("receipt.heading.diarydetails")} icon={<EmailOutlinedIcon />} />

        <Box className="receipt-view-diary-grid" data-section="diary-details" sx={styles.detailsGrid}>
          <DetailItem name="letterRefNo" label={t("receipt.field.letterrefno")} value={receipt.diaryDetails.letterRefNo} />
          <DetailItem name="letterDate" label={t("receipt.field.letterdate")} value={receipt.diaryDetails.letterDate} />
          <DetailItem name="diaryDate" label={t("receipt.field.diarydate")} value={receipt.diaryDetails.diaryDate} />
          <DetailItem name="receivedDate" label={t("receipt.field.receiveddate")} value={receipt.diaryDetails.receivedDate} />
          <DetailItem name="deliveryMode" label={t("receipt.field.deliverymode")} value={receipt.diaryDetails.deliveryMode} />
          <DetailItem name="modeNumber" label={t("receipt.field.modenumber")} value={receipt.diaryDetails.modeNumber} />
          <DetailItem name="language" label={t("receipt.field.language")} value={receipt.diaryDetails.language} />
          <DetailItem name="subject" label={t("ui.subject")} value={receipt.diaryDetails.subject} />
        </Box>

        {/* CONTACT DETAILS */}

        <SectionHeader name="contact-details" title={t("ui.contact_details")} icon={<ContactPageOutlinedIcon />} />

        <Box className="receipt-view-contact-grid" data-section="contact-details" sx={styles.detailsGrid}>
          <DetailItem name="ministry" label={t("receipt.field.ministry")} value={receipt.contactDetails.ministry} />
          <DetailItem name="department" label={t("receipt.field.department")} value={receipt.contactDetails.department} />
          <DetailItem name="organisation" label={t("ui.organisation")} value={receipt.contactDetails.organisation} />
          <DetailItem name="name" label={t("receipt.field.name")} value={receipt.contactDetails.name} />
          <DetailItem name="designation" label={t("receipt.field.designation")} value={receipt.contactDetails.designation} />
          <DetailItem name="address" label={t("receipt.field.address")} value={receipt.contactDetails.address} />
        </Box>

        {/* CATEGORY & REMARKS */}

        <SectionHeader name="category-remarks" title={t("ui.category_remarks")} icon={<CategoryOutlinedIcon />} />

        <Box className="receipt-view-category-grid" data-section="category-remarks" sx={styles.categoryGrid}>
          <DetailItem name="mainCategory" label={t("receipt.field.maincategory")} value={receipt.categoryDetails.mainCategory} />
          <DetailItem name="subCategory" label={t("receipt.field.subcategory")} value={receipt.categoryDetails.subCategory} />
          <DetailItem name="remarks" label={t("ui.remarks")} value={receipt.categoryDetails.remarks} />
        </Box>
      </Box>
    </Box>

    {/* 1911 START */}
    <ClosedReceiptDialog
      open={closedReceiptOpen}
      selectedReceipts={closeDialogReceipts}
      isSubmitting={isClosing}
      errorMessage={closeError}
      onClose={closeClose}
      onConfirm={confirmClose}
    />
    {/* 1911 END */}
  </Box>);
};

export default ReceiptView;

const SectionHeader = ({ name, title, icon }) => {
  return (<Box className="receipt-view-section-header" data-component="receipt-view-section-header" data-section-header={name} sx={styles.sectionHeader}>
    <Box className="receipt-view-section-icon" sx={styles.sectionIcon}>
      {icon}
    </Box>

    <Typography className="receipt-view-section-title" sx={styles.sectionTitle}>
      {title}
    </Typography>
  </Box>);
};

const DetailItem = ({ name, label, value }) => {
  return (<Box className="receipt-view-detail-item" data-component="receipt-detail-item" data-field={name} sx={styles.detailItem}>
    <Typography className="receipt-view-detail-label" sx={styles.detailLabel}>
      {label}
    </Typography>

    <Typography className="receipt-view-detail-value" sx={styles.detailValue}>
      {value || "—"}
    </Typography>
  </Box>);
};