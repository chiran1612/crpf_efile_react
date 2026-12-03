import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useRef } from "react";
import { HINTS } from "../../../constants/messages";
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ContactPageOutlinedIcon from "@mui/icons-material/ContactPageOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import AppInput from "../../../components/common/AppInput";
import AppSelect from "../../../components/common/AppSelect";
import AppDatePicker from "../../../components/common/AppDatePicker";
import AppButton from "../../../components/common/AppButton";
import { FormActions, FormField, FormGrid, FormSection, FormSwitch } from "../../../components/form";
import { receiptBrowseDiariseStyles as styles } from "../styles/ReceiptBrowseDiarise.styles";
import useSubmitFeedback from "../hooks/useSubmitFeedback";
import useReceiptForm from "../hooks/useReceiptForm";
import useReceiptMasterData, {
  getMasterDefaults,
  getDepartmentOptions,
} from "../hooks/useReceiptMasterData";
import useReceiptSubCategories from "../hooks/useReceiptSubCategories";
import usePdfUpload from "../hooks/usePdfUpload";
import useReceiptSubmit from "../hooks/useReceiptSubmit";

/* COMPONENT */
const ReceiptBrowseDiarise = () => {
  const { t } = useAppTranslation();
    const fileInputRef = useRef(null);
    /* HOOKS */
    const feedback = useSubmitFeedback();
    const {
        submitFeedbackRef,
        submitError,
        submitSuccess,
        setSubmitError,
        setSubmitSuccess,
    } = feedback;
    const {
        formData,
        updateField,
        applyMasterDefaults,
        handleMinistryChange,
        letterDateError,
        receivedDateError,
    } = useReceiptForm();

    const { masterData, isMasterLoading, masterError, retryMasterData } = useReceiptMasterData(
        (data) => applyMasterDefaults(getMasterDefaults(data))
    );

    const departmentOptions = getDepartmentOptions(masterData.departments, formData.ministry);
    // 1711 START
    const subCategoryOptions = useReceiptSubCategories(
        formData.mainCategory,
        masterData.subCategories
    );
    // 1711 END
    const pdfUpload = usePdfUpload({ feedback });
    const { pdfUrl, uploadState } = pdfUpload;
    const { isSubmitting, handleGenerate, handleGenerateAndSend, handleGenerateAndCopy } =
        useReceiptSubmit({
            formData,
            pdfUpload,
            feedback,
            masterData,
            departmentOptions,
            subCategoryOptions,
        });

    const deliveryModeOptions = masterData.deliveryModes;
    const languageOptions = masterData.languages;
    const ministryOptions = masterData.ministries;
    const organisationOptions = masterData.organisations;
    const mainCategoryOptions = masterData.mainCategories;
    // 1011 END

    /* UI */
    return (<Box className="receipt-browse-diarise-page app-page" data-page="receipt-browse-diarise" sx={styles.page}>
      {/* HEADER*/}
      <Box className="receipt-browse-diarise-header app-page-header" data-component="page-header" sx={styles.header}>
        <DescriptionOutlinedIcon sx={styles.headerIcon}/>
        <Typography sx={styles.title}>
          {t("receipt.breadcrumb.ereceipt")}
        </Typography>
        <Typography color="text.secondary">
          /
        </Typography>
        <Typography sx={styles.breadcrumb}>
          {t("create")}
        </Typography>
      </Box>

      {/* MAIN CONTENT*/}
      <Box className="receipt-browse-diarise-content" data-component="page-content" sx={styles.mainGrid}>
        {/* PDF PANEL */}
        <Box className="receipt-upload-panel" data-component="receipt-pdf-panel" sx={styles.pdfPanel}>
          <Box className="receipt-upload-bar" data-component="upload-bar" sx={styles.uploadBar}>
            <Typography sx={styles.uploadTitle}>
              {HINTS.RECEIPT.UPLOAD_HEADER_LIMIT}
            </Typography>
            <Box sx={styles.spacer}/>
            {/* 1011 START */}
            <AppButton type="button" variant="contained" disabled={isSubmitting || uploadState.status === "uploading"} startIcon={uploadState.status === "uploading" ? <CircularProgress size={14} color="inherit" /> : <UploadFileOutlinedIcon />} onClick={() => fileInputRef.current?.click()} className="receipt-upload-button" componentName="receipt-upload-button" sx={styles.uploadButton}>
              {uploadState.status === "uploading" ? "Uploading..." : "Upload"}
            </AppButton>
            {/* 1011 END */}
            <Box component="input" ref={fileInputRef} type="file" accept="application/pdf" onChange={pdfUpload.handleFileChange} className="receipt-pdf-input" data-component="receipt-pdf-input" sx={styles.hiddenInput}/>
          </Box>
          {pdfUrl ? (<Box component="iframe" title={t("ui.uploaded_receipt")} src={`${pdfUrl}#toolbar=1&navpanes=1&view=FitH`} className="receipt-pdf-preview" data-component="receipt-pdf-preview" sx={styles.pdfFrame}/>) : (<Box className="receipt-pdf-empty" data-component="receipt-pdf-empty" sx={styles.pdfEmpty}>
              <Typography sx={styles.emptyReceiptText}>
                SELO-2.0 RECEIPT
              </Typography>
            </Box>)}
        </Box>
        {/* FORM PANEL */}
        <Box component="form" className="receipt-diarise-form app-form" data-component="receipt-diarise-form" onSubmit={(event) => event.preventDefault()} sx={styles.panel}>
          {/* 1011 START */}
          <Box className="receipt-diarise-form-header" data-component="form-header" sx={{ ...styles.formHeader, justifyContent: "space-between", gap: 1 }}>
            <span>{t("receipt.label.receiptmetadata")}</span>
            {isMasterLoading && (
              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, fontSize: "0.75rem", color: "text.secondary" }}>
                <CircularProgress size={14} />
                <span>{t("ui.loading_dropdowns")}</span>
              </Box>
            )}
          </Box>
          {masterError && (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={retryMasterData}>
                  {t("efile.note.pagination.retry")}
                </Button>
              }
              sx={{ m: 1 }}
            >
              {masterError}
            </Alert>
          )}
          {/* 1011 END */}

          {/* DIARY DETAILS */}
          <FormSection name="diary-details" title={t("receipt.heading.diarydetails")} icon={<EmailOutlinedIcon />} className="receipt-diary-section">
            <FormGrid columns={3} className="receipt-diary-grid">
              <FormField name="letterRefNo" label={t("receipt.field.letterrefno")}>
                <AppInput name="letterRefNo" placeholder={t("ui.enter_letter_ref_no")} value={formData.letterRefNo} onChange={(value) => updateField("letterRefNo", value)} className="receipt-letter-ref-input" sx={styles.field}/>
              </FormField>
              {/* 1011 START */}
              <FormField name="letterDate" label={t("receipt.field.letterdate")}>
                <AppDatePicker name="letterDate" value={formData.letterDate} max={formData.diaryDate || undefined} error={Boolean(letterDateError)} helperText={letterDateError} onChange={(value) => updateField("letterDate", value)} className="receipt-letter-date-input" sx={styles.field}/>
              </FormField>
              {/* 1011 END */}
              <FormField name="diaryDate" label={t("receipt.field.diarydate")}>
                <AppDatePicker name="diaryDate" value={formData.diaryDate} onChange={(value) => updateField("diaryDate", value)} className="receipt-diary-date-input" sx={styles.field}/>
              </FormField>
              <FormField name="receivedDate" label={t("receipt.field.receiveddate")}>
                <AppDatePicker name="receivedDate" value={formData.receivedDate} min={formData.letterDate ||
            undefined} max={formData.diaryDate ||
            undefined} error={Boolean(receivedDateError)} helperText={receivedDateError} onChange={(value) => updateField("receivedDate", value)} className="receipt-received-date-input" sx={styles.field}/>
              </FormField>

              <FormField name="deliveryMode" label={t("receipt.field.deliverymode")} required>
                <AppSelect name="deliveryMode" value={formData.deliveryMode} options={deliveryModeOptions} onChange={(value) => updateField("deliveryMode", value)} className="receipt-delivery-mode-select" sx={styles.field}/>
              </FormField>

              <FormField name="modeNumber" label={t("receipt.field.modenumber")}>
                <AppInput name="modeNumber" placeholder={t("ui.enter_mode_no")} value={formData.modeNumber} onChange={(value) => updateField("modeNumber", value)} className="receipt-mode-number-input" sx={styles.field}/>
              </FormField>

              <FormField name="language" label={t("receipt.field.language")}>
                <AppSelect name="language" value={formData.language} options={languageOptions} showEmptyOption={false} onChange={(value) => updateField("language", value)} className="receipt-language-select" sx={styles.field}/>
              </FormField>

              <FormField name="subject" label={t("ui.subject")} required>
                <AppInput name="subject" placeholder={t("ui.enter_subject")} value={formData.subject} onChange={(value) => updateField("subject", value)} className="receipt-subject-input" sx={styles.field}/>
              </FormField>
            </FormGrid>
          </FormSection>

          {/* CONTACT DETAILS */}
          <FormSection name="contact-details" title={t("ui.contact_details")} icon={<ContactPageOutlinedIcon />} className="receipt-contact-section" rightContent={<FormSwitch name="externalAddress" label={t("receipt.field.externaladdress")} checked={formData.externalAddress} onChange={(checked) => updateField("externalAddress", checked)} className="receipt-external-address-switch"/>}>
            <FormGrid columns={3} className="receipt-contact-grid">
              {/* 1011 START */}
              <FormField name="ministry" label={t("receipt.field.ministry")} required>
                <AppSelect name="ministry" value={formData.ministry} options={ministryOptions} onChange={(value) => handleMinistryChange(value, masterData.departments)} className="receipt-ministry-select" sx={styles.field}/>
              </FormField>
              {/* 1011 END */}
              <FormField name="department" label={t("receipt.field.department")} required>
                <AppSelect name="department" value={formData.department} options={departmentOptions} onChange={(value) => updateField("department", value)} className="receipt-department-select" sx={styles.field}/>
              </FormField>

              <FormField name="organisation" label={t("ui.organisation")} required>
                <AppSelect name="organisation" value={formData.organisation} options={organisationOptions} onChange={(value) => updateField("organisation", value)} className="receipt-organisation-select" sx={styles.field}/>
              </FormField>

              <FormField name="name" label={t("receipt.field.name")}>
                <AppInput name="name" placeholder={t("efile.placeholder.name")} value={formData.name} onChange={(value) => updateField("name", value)} className="receipt-name-input" sx={styles.field}/>
              </FormField>

              <FormField name="designation" label={t("receipt.field.designation")}>
                <AppInput name="designation" placeholder={t("ui.enter_designation")} value={formData.designation} onChange={(value) => updateField("designation", value)} className="receipt-designation-input" sx={styles.field}/>
              </FormField>

              <FormField name="address" label={t("receipt.field.address")}>
                <AppInput name="address" multiline rows={3} placeholder={formData.externalAddress
            ? HINTS.RECEIPT.ADDRESS_ENTER
            : HINTS.RECEIPT.ADDRESS_ENABLE_EXTERNAL} value={formData.address} disabled={!formData.externalAddress} onChange={(value) => updateField("address", value)} className="receipt-address-input" sx={styles.textarea}/>
              </FormField>
            </FormGrid>
          </FormSection>

          {/* CATEGORY & REMARKS */}
          <FormSection name="category-remarks" title={t("ui.category_remarks")} icon={<CategoryOutlinedIcon />} className="receipt-category-section">
            <FormGrid columns={3} className="receipt-category-grid">
              {/* 1711 START */}
              <FormField name="mainCategory" label={t("receipt.field.maincategory")} required>
                <AppSelect
                  name="mainCategory"
                  value={formData.mainCategory}
                  options={mainCategoryOptions}
                  onChange={(value) => {
                    updateField("mainCategory", value);
                    updateField("subCategory", "");
                  }}
                  className="receipt-main-category-select"
                  sx={styles.field}
                />
              </FormField>

              <FormField name="subCategory" label={t("receipt.field.subcategory")} required>
                <AppSelect
                  name="subCategory"
                  value={formData.subCategory}
                  options={subCategoryOptions}
                  onChange={(value) => updateField("subCategory", value)}
                  className="receipt-sub-category-select"
                  sx={styles.field}
                />
              </FormField>
              {/* 1711 END */}
              <FormField name="remarks" label={t("ui.remarks")}>
                <AppInput name="remarks" multiline rows={3} placeholder={t("ui.enter_remarks_3")} value={formData.remarks} onChange={(value) => updateField("remarks", value)} className="receipt-remarks-input" sx={styles.textarea}/>
              </FormField>
            </FormGrid>
          </FormSection>

          {/* ACTIONS */}
          {/* 1011 START */}
          <Box ref={submitFeedbackRef} sx={{ px: 2, pt: submitError || submitSuccess ? 1 : 0 }}>
            {submitError && (
              <Alert severity="error" onClose={() => setSubmitError("")} sx={{ mb: 1 }}>
                {submitError}
              </Alert>
            )}
            {submitSuccess && (
              <Alert severity="success" onClose={() => setSubmitSuccess("")} sx={{ mb: 1 }}>
                {submitSuccess}
              </Alert>
            )}
          </Box>
          <FormActions className="receipt-diarise-actions">
            <AppButton type="button" variant="contained" disabled={isSubmitting || uploadState.status === "uploading"} startIcon={isSubmitting ? <CircularProgress size={14} color="inherit" /> : <AddOutlinedIcon />} onClick={handleGenerate} className="receipt-generate-button" componentName="receipt-generate-button" sx={styles.generateButton}>
              {isSubmitting ? "Generating..." : "Generate"}
            </AppButton>

            <AppButton type="button" variant="contained" color="success" disabled={isSubmitting || uploadState.status === "uploading"} startIcon={<SendOutlinedIcon />} onClick={handleGenerateAndSend} className="receipt-generate-send-button" componentName="receipt-generate-send-button" sx={styles.actionButton}>
              {t("receipt.btn.generatesend")}
            </AppButton>
            <AppButton type="button" variant="contained" disabled={isSubmitting || uploadState.status === "uploading"} startIcon={<ContentCopyOutlinedIcon />} onClick={handleGenerateAndCopy} className="receipt-generate-copy-button" componentName="receipt-generate-copy-button" sx={styles.actionButton}>
              {t("receipt.btn.generatecopy")}
            </AppButton>
          </FormActions>
          {/* 1011 END */}
        </Box>
      </Box>
    </Box>);
};
export default ReceiptBrowseDiarise;