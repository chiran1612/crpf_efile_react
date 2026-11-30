// 1011 START
import { useParams } from "react-router-dom";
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
      <Typography>Loading receipt details...</Typography>
    </Box>);
  }

  if (!receipt) {
    return (<Box className="receipt-view-not-found" data-page="receipt-view-not-found" sx={styles.notFound}>
      {apiError ? (<Alert severity="error" sx={{ mb: 2, textAlign: "left" }}>
        {apiError}
      </Alert>) : null}
      <Typography sx={{ mb: 2 }}>
        {apiError ? `Unable to load receipt (${routeId}).` : "Receipt details not found."}
      </Typography>
      <Box sx={{ display: "inline-flex", gap: 1 }}>
        <Button size="small" variant="outlined" onClick={goBack}>
          Back
        </Button>
        {routeId ? (<Button size="small" variant="contained" onClick={reload}>
          Retry
        </Button>) : null}
      </Box>
    </Box>);
  }

  return (<Box className="receipt-view-page app-page" data-page="receipt-view" data-receipt-id={receipt.id} sx={styles.page}>
    {/* PAGE HEADER */}

    <Box className="receipt-view-header app-page-header" data-component="page-header" sx={styles.header}>
      <DescriptionOutlinedIcon sx={styles.headerIcon} />

      <Typography sx={styles.title}>
        eReceipt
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

        {receipt.pdfUrl ? (<Box component="iframe" title="Receipt PDF" src={`${receipt.pdfUrl}#toolbar=1&navpanes=1&view=FitH`} className="receipt-view-pdf-frame" data-component="receipt-pdf-frame" sx={styles.pdfFrame} />) : (<Box className="receipt-view-pdf-unavailable" data-component="receipt-pdf-unavailable" sx={{
          flex: 1,
          minHeight: 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "background.default",
          color: "text.secondary",
        }}>
          PDF not available.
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

        <SectionHeader name="diary-details" title="Diary Details" icon={<EmailOutlinedIcon />} />

        <Box className="receipt-view-diary-grid" data-section="diary-details" sx={styles.detailsGrid}>
          <DetailItem name="letterRefNo" label="Letter Ref No" value={receipt.diaryDetails.letterRefNo} />
          <DetailItem name="letterDate" label="Letter Date" value={receipt.diaryDetails.letterDate} />
          <DetailItem name="diaryDate" label="Diary Date" value={receipt.diaryDetails.diaryDate} />
          <DetailItem name="receivedDate" label="Received Date" value={receipt.diaryDetails.receivedDate} />
          <DetailItem name="deliveryMode" label="Delivery Mode" value={receipt.diaryDetails.deliveryMode} />
          <DetailItem name="modeNumber" label="Mode Number" value={receipt.diaryDetails.modeNumber} />
          <DetailItem name="language" label="Language" value={receipt.diaryDetails.language} />
          <DetailItem name="subject" label="Subject" value={receipt.diaryDetails.subject} />
        </Box>

        {/* CONTACT DETAILS */}

        <SectionHeader name="contact-details" title="Contact Details" icon={<ContactPageOutlinedIcon />} />

        <Box className="receipt-view-contact-grid" data-section="contact-details" sx={styles.detailsGrid}>
          <DetailItem name="ministry" label="Ministry / Others" value={receipt.contactDetails.ministry} />
          <DetailItem name="department" label="Department" value={receipt.contactDetails.department} />
          <DetailItem name="organisation" label="Organisation" value={receipt.contactDetails.organisation} />
          <DetailItem name="name" label="Name" value={receipt.contactDetails.name} />
          <DetailItem name="designation" label="Designation" value={receipt.contactDetails.designation} />
          <DetailItem name="address" label="Address" value={receipt.contactDetails.address} />
        </Box>

        {/* CATEGORY & REMARKS */}

        <SectionHeader name="category-remarks" title="Category & Remarks" icon={<CategoryOutlinedIcon />} />

        <Box className="receipt-view-category-grid" data-section="category-remarks" sx={styles.categoryGrid}>
          <DetailItem name="mainCategory" label="Main Category" value={receipt.categoryDetails.mainCategory} />
          <DetailItem name="subCategory" label="Sub Category" value={receipt.categoryDetails.subCategory} />
          <DetailItem name="remarks" label="Remarks" value={receipt.categoryDetails.remarks} />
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