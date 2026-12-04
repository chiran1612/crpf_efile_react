import { useAppTranslation } from "../../../hooks/useAppTranslation";
// 1011 START
import { Alert, Box, Button, CircularProgress, Typography } from "@mui/material";
import { HINTS } from "../../../constants/messages";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import AppInput from "../../../components/common/AppInput";
import AppSelect from "../../../components/common/AppSelect";
import AppDatePicker from "../../../components/common/AppDatePicker";
import AppButton from "../../../components/common/AppButton";
import { FormField } from "../../../components/form";
import useReceiptSend from "../hooks/useReceiptSend";
import { receiptSendStyles as styles } from "../styles/ReceiptSend.styles";
// 1011 END

const ReceiptSend = () => {
  const { t } = useAppTranslation();
  // 1011 START
  const {
    selectedReceipts,
    tabs,
    todayYmd,
    isSendBack,
    isSubmitting,
    goToCreated,
    clearSubmitError,
    submitError,
    handleFinalSend,

    branch,
    branchOptions,
    masterLoading,
    masterError,
    retryMaster,
    handleBranchChange,

    activeTab,
    handleTabChange,
    usersLoading,
    usersError,
    retryUsers,
    missingRawDocForTab,
    recipientSearch,
    handleRecipientSearchChange,
    recipientRowsPerPage,
    changeRecipientRowsPerPage,
    recipientPage,
    recipientStart,
    recipientTotalPages,
    changeRecipientPage,
    paginatedRecipients,
    filteredRecipients,
    selectedRecipient,
    handleRecipientSelect,

    dedupedRecipientOptions,
    to,
    handleToChange,
    ccOptions,
    cc,
    handleCcChange,
    action,
    actionOptions,
    handleActionChange,
    priority,
    priorityOptions,
    handlePriorityChange,
    dueDate,
    handleDueDateChange,
    remarks,
    handleRemarksChange,

    documentSearch,
    handleDocumentSearchChange,
    documentRowsPerPage,
    changeDocumentRowsPerPage,
    documentPage,
    documentStart,
    documentTotalPages,
    changeDocumentPage,
    paginatedDocuments,
    filteredDocuments,

    historyLoading,
    historyError,
    retryHistory,
    historyRows,
  } = useReceiptSend();
  // 1011 END

  return (<Box className="receipt-send-page app-page" data-page="receipt-send" sx={styles.page}>
    <Box className="receipt-send-page-header app-page-header" data-component="page-header" sx={styles.pageHeader}>
      <DescriptionOutlinedIcon sx={styles.pageHeaderIcon} />
      <Typography sx={styles.pageTitle}>{t("receipt.breadcrumb.ereceipt")}</Typography>
      <Typography sx={styles.breadcrumbSlash}>/</Typography>
      <Typography sx={styles.breadcrumbActive}>{t("ui.send")}</Typography>
    </Box>

    {selectedReceipts.length === 0 ? (
      <Alert
        severity="warning"
        action={
          <Button color="inherit" size="small" onClick={goToCreated}>
            Go to Created
          </Button>
        }
        sx={{ mx: 1.5, mt: 1 }}
      >
        {HINTS.RECEIPT.SEND_EMPTY_WARNING}
      </Alert>
    ) : null}

    {masterError ? (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={retryMaster}>
            {t("efile.note.pagination.retry")}
          </Button>
        }
        sx={{ mx: 1.5, mt: 1 }}
      >
        {masterError}
      </Alert>
    ) : null}

    <Box className="receipt-send-content" data-component="send-content" sx={styles.mainContent}>
      <Box className="receipt-send-left-panel" data-component="send-form-panel" sx={styles.panel}>
        {/* 1. Organization */}
        <SubSectionTitle title={t("ui.organization")} icon={<AssignmentOutlinedIcon />} />
        <Box className="receipt-send-organization-form" data-section="organization" sx={{ px: 1.5, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
          <Box sx={{ maxWidth: 360 }}>
            <FormField name="branch" label={t("ui.organization")} required>
              <AppSelect
                name="branch"
                value={branch}
                disabled={isSubmitting}
                onChange={handleBranchChange}
                options={branchOptions}
                emptyLabel={masterLoading ? HINTS.RECEIPT.SEND_LOADING_ORGS : HINTS.COMMON.DEFAULT_SELECT}
                showEmptyOption={masterLoading || branchOptions.length === 0}
              />
            </FormField>
          </Box>
        </Box>

        {/* 2. Recipient's Details */}
        <SectionTitle title={t("efile.heading.recipientdetails")} />
        <Box className="receipt-send-recipient-tabs" data-component="recipient-tabs" sx={styles.tabsContainer}>
          {tabs.map((tab) => (
            <Box
              key={tab}
              component="button"
              type="button"
              className={`receipt-send-recipient-tab ${activeTab === tab ? "is-active" : ""}`}
              data-tab={tab}
              onClick={() => handleTabChange(tab)}
              sx={styles.tab(activeTab === tab)}
            >
              {tab}
            </Box>
          ))}
        </Box>

        {usersError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={retryUsers}>
                {t("efile.note.pagination.retry")}
              </Button>
            }
            sx={{ mx: 1.5, mt: 1 }}
          >
            {usersError}
          </Alert>
        ) : null}

        <Box className="receipt-send-recipient-toolbar" data-component="recipient-toolbar" sx={styles.toolbar}>
          <Box
            component="select"
            className="receipt-send-page-size-select"
            data-component="recipient-page-size"
            value={recipientRowsPerPage}
            onChange={(event) => changeRecipientRowsPerPage(Number(event.target.value))}
            sx={styles.nativeSelect}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </Box>
          <Typography sx={styles.toolbarText}>{t("ui.entries_per_page_2")}</Typography>
          <Box sx={styles.spacer} />
          <Typography sx={styles.toolbarText}>{t("efile.btn.search")}</Typography>
          <Box className="receipt-send-recipient-search" data-field="recipientSearch" sx={styles.recipientSearch}>
            <AppInput
              name="recipientSearch"
              value={recipientSearch}
              placeholder={t("ui.search_recipient")}
              onChange={handleRecipientSearchChange}
            />
          </Box>
        </Box>

        <Box className="receipt-send-recipient-table-wrapper" data-component="recipient-table" sx={styles.tableWrapper}>
          <Box component="table" sx={styles.table}>
            <Box component="thead">
              <Box component="tr">
                <TableHeader width={55} />
                <TableHeader>{t("efile.label.receivername")}</TableHeader>
                <TableHeader>{t("efile.label.postname")}</TableHeader>
                <TableHeader>{t("ui.organization")}</TableHeader>
              </Box>
            </Box>
            <Box component="tbody">
              {usersLoading ? (
                <Box component="tr">
                  <Box component="td" colSpan={4} sx={styles.emptyTableCell}>
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                      <CircularProgress size={14} />
                      <span>{t("ui.loading_recipients")}</span>
                    </Box>
                  </Box>
                </Box>
              ) : missingRawDocForTab ? (
                <Box component="tr">
                  <Box component="td" colSpan={4} sx={styles.emptyTableCell}>
                    {HINTS.RECEIPT.SEND_RAW_ID_REQUIRED(activeTab)}
                  </Box>
                </Box>
              ) : paginatedRecipients.length === 0 ? (
                <Box component="tr">
                  <Box component="td" colSpan={4} sx={styles.emptyTableCell}>
                    {HINTS.RECEIPT.SEND_NO_RECIPIENTS}
                  </Box>
                </Box>
              ) : (
                paginatedRecipients.map((recipient, index) => {
                  const selected = selectedRecipient === recipient.postId;
                  return (
                    <Box
                      component="tr"
                      key={`${recipient.postId}-${index}`}
                      className={`receipt-send-recipient-row ${selected ? "is-selected" : ""}`}
                      data-recipient-id={recipient.postId}
                      onClick={() => handleRecipientSelect(recipient)}
                      sx={styles.recipientRow(selected, index % 2 === 1)}
                    >
                      <TableData center>
                        <input
                          type="radio"
                          name="recipient"
                          aria-label={`Select ${recipient.userName}`}
                          checked={selected}
                          onChange={() => handleRecipientSelect(recipient)}
                        />
                      </TableData>
                      <TableData>{recipient.userName || "—"}</TableData>
                      <TableData>{recipient.postName || "—"}</TableData>
                      <TableData>{recipient.branch || recipient.department || "—"}</TableData>
                    </Box>
                  );
                })
              )}
            </Box>
          </Box>
        </Box>

        <Box className="receipt-send-recipient-pagination" data-component="recipient-pagination" sx={styles.paginationFooter}>
          <Box>
            Showing {filteredRecipients.length ? recipientStart + 1 : 0} to{" "}
            {Math.min(recipientStart + recipientRowsPerPage, filteredRecipients.length)} of{" "}
            {filteredRecipients.length} entries
          </Box>
          <Box sx={styles.spacer} />
          <Pagination
            currentPage={recipientPage}
            totalPages={recipientTotalPages}
            onPageChange={changeRecipientPage}
          />
        </Box>

        {/* 3. Sending Details */}
        <Box className="receipt-send-sending-details" data-section="sending-details" sx={{ mt: 1, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
          <SubSectionTitle title={t("ui.sending_details")} icon={<SendOutlinedIcon />} />
          <Box className="receipt-send-sending-form" data-component="sending-form" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }, gap: 1.5, p: 1.5 }}>
            <FormField name="to" label={t("efile.label.to")} required>
              <AppSelect
                name="to"
                value={to}
                disabled={isSubmitting}
                options={dedupedRecipientOptions}
                emptyLabel={HINTS.COMMON.DEFAULT_SELECT}
                showEmptyOption
                onChange={handleToChange}
              />
            </FormField>
            <FormField name="cc" label={t("ui.cc")}>
              <AppSelect
                name="cc"
                value={isSendBack ? "" : cc}
                disabled={isSendBack || isSubmitting}
                options={ccOptions}
                emptyLabel={isSendBack ? HINTS.RECEIPT.SEND_CC_DISABLED : HINTS.COMMON.DEFAULT_SELECT}
                showEmptyOption
                onChange={handleCcChange}
              />
            </FormField>
            <FormField name="action" label={t("efile.table.action")}>
              <AppSelect
                name="action"
                value={action}
                disabled={isSubmitting}
                options={actionOptions}
                emptyLabel={HINTS.COMMON.DEFAULT_SELECT}
                showEmptyOption
                onChange={handleActionChange}
              />
            </FormField>
            <FormField name="priority" label={t("efile.table.priority")}>
              <AppSelect
                name="priority"
                value={priority}
                disabled={isSubmitting}
                options={priorityOptions}
                emptyLabel={HINTS.RECEIPT.SEND_PRIORITY_DEFAULT}
                showEmptyOption
                onChange={handlePriorityChange}
              />
            </FormField>
            <FormField name="dueDate" label={t("efile.label.setduedate")}>
              <AppDatePicker
                name="dueDate"
                value={dueDate}
                min={todayYmd}
                disabled={isSubmitting}
                onChange={handleDueDateChange}
              />
            </FormField>
            <Box className="receipt-send-remarks-wrapper" data-field="remarks" sx={{ gridColumn: "1 / -1" }}>
              <FormField name="remarks" label={t("ui.remarks")}>
                <AppInput
                  name="remarks"
                  value={remarks}
                  disabled={isSubmitting}
                  onChange={handleRemarksChange}
                  multiline
                  rows={2}
                  placeholder={t("ui.enter_remarks_2")}
                />
              </FormField>
            </Box>
          </Box>
        </Box>

        {submitError ? (
          <Alert severity="error" onClose={clearSubmitError} sx={{ mx: 1.5, mb: 1 }}>
            {submitError}
          </Alert>
        ) : null}

        <Box className="receipt-send-actions" data-component="send-actions" sx={styles.sendFooter}>
          <AppButton
            type="button"
            size="small"
            variant="contained"
            color="success"
            disabled={isSubmitting}
            startIcon={
              isSubmitting ? <CircularProgress size={14} color="inherit" /> : <SendOutlinedIcon />
            }
            componentName="receipt-send-button"
            className="receipt-send-submit-button"
            onClick={handleFinalSend}
            sx={styles.sendButton}
          >
            {isSubmitting ? "Sending..." : isSendBack ? "Send Back" : "Send"}
          </AppButton>
        </Box>
      </Box>

      {/* Right panel */}
      <Box className="receipt-send-document-panel" data-component="document-details-panel" sx={styles.panel}>
        <SectionTitle title={t("efile.heading.documentdetails")} />
        <SubSectionTitle title={t("efile.heading.basicdetails")} icon={<InfoOutlinedIcon />} />
        <Box className="receipt-send-document-toolbar" data-component="document-toolbar" sx={styles.toolbar}>
          <Box
            component="select"
            className="receipt-send-page-size-select"
            data-component="document-page-size"
            value={documentRowsPerPage}
            onChange={(event) => changeDocumentRowsPerPage(Number(event.target.value))}
            sx={styles.nativeSelect}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </Box>
          <Typography sx={styles.toolbarText}>{t("ui.entries_per_page_2")}</Typography>
          <Box sx={styles.spacer} />
          <Typography sx={styles.toolbarText}>{t("efile.btn.search")}</Typography>
          <Box className="receipt-send-document-search" data-field="documentSearch" sx={styles.documentSearch}>
            <AppInput
              name="documentSearch"
              value={documentSearch}
              placeholder={t("ui.search_document")}
              onChange={handleDocumentSearchChange}
            />
          </Box>
        </Box>

        <Box className="receipt-send-document-table-wrapper" data-component="document-table" sx={styles.tableWrapper}>
          <Box component="table" sx={styles.table}>
            <Box component="thead">
              <Box component="tr">
                <TableHeader>{t("efile.table.compno")}</TableHeader>
                <TableHeader>{t("efile.label.filenoreceiptno")}</TableHeader>
                <TableHeader>{t("ui.subject")}</TableHeader>
              </Box>
            </Box>
            <Box component="tbody">
              {paginatedDocuments.length === 0 ? (
                <Box component="tr">
                  <Box component="td" colSpan={3} sx={styles.emptyTableCell}>
                    {HINTS.RECEIPT.SEND_NO_DOCUMENT}
                  </Box>
                </Box>
              ) : (
                paginatedDocuments.map((receipt) => (
                  <Box component="tr" key={receipt.id} className="receipt-send-document-row" data-receipt-id={receipt.id}>
                    <TableData>{receipt.compNo || "—"}</TableData>
                    <TableData>{receipt.documentNo || receipt.receiptNo || "—"}</TableData>
                    <TableData>{receipt.subject || "—"}</TableData>
                  </Box>
                ))
              )}
            </Box>
          </Box>
        </Box>

        <Box className="receipt-send-document-pagination" data-component="document-pagination" sx={styles.paginationFooter}>
          <Box>
            Showing {filteredDocuments.length ? documentStart + 1 : 0} to{" "}
            {Math.min(documentStart + documentRowsPerPage, filteredDocuments.length)} of{" "}
            {filteredDocuments.length} entries
          </Box>
          <Box sx={styles.spacer} />
          <Pagination
            currentPage={documentPage}
            totalPages={documentTotalPages}
            onPageChange={changeDocumentPage}
          />
        </Box>

        <Box className="receipt-send-history" data-section="history">
          <SubSectionTitle title={t("efile.label.history")} icon={<HistoryOutlinedIcon />} color="#ef7d32" />
          <Box className="receipt-send-history-body" data-component="history-content" sx={styles.historyBody}>
            {historyLoading ? (
              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
                <CircularProgress size={14} />
                <span>{t("ui.loading_history")}</span>
              </Box>
            ) : historyError ? (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" size="small" onClick={retryHistory}>
                    {t("efile.note.pagination.retry")}
                  </Button>
                }
              >
                {historyError}
              </Alert>
            ) : historyRows.length === 0 ? (
              HINTS.RECEIPT.SEND_NO_HISTORY
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1, textAlign: "left" }}>
                {historyRows.map((entry) => (
                  <Box
                    key={entry.id}
                    sx={{
                      p: 1,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 1,
                      bgcolor: "background.paper",
                      fontSize: "0.75rem",
                    }}
                  >
                    <Box sx={{ fontWeight: 600, color: "text.primary" }}>
                      {entry.sentBy || "—"} → {entry.sentTo || "—"}
                    </Box>
                    <Box sx={{ color: "text.secondary", fontSize: "0.7rem", mt: 0.25 }}>
                      {entry.sentOn || "—"}
                      {entry.action ? ` • ${entry.action}` : ""}
                      {entry.movementType ? ` • ${entry.movementType}` : ""}
                    </Box>
                    {entry.remarks ? (
                      <Box sx={{ color: "text.primary", mt: 0.4 }}>
                        Remarks: {entry.remarks}
                      </Box>
                    ) : null}
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  </Box>);
};

export default ReceiptSend;

const SectionTitle = ({ title }) => (<Box className="receipt-send-section-title" data-component="section-title" sx={styles.sectionTitle}>
  <Typography sx={styles.sectionTitleText}>{title}</Typography>
</Box>);

const SubSectionTitle = ({ title, icon, color = "#0878c9" }) => (<Box className="receipt-send-subsection-title" data-component="subsection-title" sx={styles.subSectionTitle(color)}>
  {icon && <Box sx={styles.subSectionIcon(color)}>{icon}</Box>}
  <Typography sx={styles.subSectionText}>{title}</Typography>
</Box>);

const TableHeader = ({ children, width }) => (<Box component="th" sx={styles.tableHeader(width)}>{children}</Box>);

const TableData = ({ children, center = false }) => (<Box component="td" sx={styles.tableData(center)}>{children}</Box>);

const Pagination = ({ currentPage, totalPages, onPageChange }) => (<Box className="receipt-send-pagination-control" data-component="pagination" sx={styles.pagination}>
  <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(1)}>«</PaginationButton>
  <PaginationButton disabled={currentPage === 1} onClick={() => onPageChange(Math.max(1, currentPage - 1))}>‹</PaginationButton>
  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (<PaginationButton key={page} active={page === currentPage} onClick={() => onPageChange(page)}>{page}</PaginationButton>))}
  <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}>›</PaginationButton>
  <PaginationButton disabled={currentPage === totalPages} onClick={() => onPageChange(totalPages)}>»</PaginationButton>
</Box>);

const PaginationButton = ({ children, onClick, disabled = false, active = false }) => (<Box component="button" type="button" disabled={disabled} onClick={onClick} sx={styles.paginationButton(active, disabled)}>{children}</Box>);