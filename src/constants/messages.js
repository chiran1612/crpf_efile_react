/**
 * Centralized error messages and user-facing hints/helper texts for the React application.
 * Organized by domain/feature so all validation errors, API fallback errors,
 * confirmation prompts, empty-state hints, placeholders, and feedback notices live in one place.
 */

export const ERRORS = {
  COMMON: {
    GENERIC: "Something went wrong.",
    REQUEST_FAILED_RETRY: "Unable to complete the request. Please try again.",
    COMMUNICATION_ERROR: "Something went wrong while communicating with the server",
    HTTP_STATUS: (status) => `Request failed with status ${status}`,
    REQUIRED_FIELD: (label) => `${label} is required`,
    REQUIRED_FIELD_PERIOD: (label) => `${label} is required.`,
    INVALID_EMAIL: "Enter a valid email",
    FILL_REQUIRED_FIELDS: "Please fill all required fields.",
    REMARKS_REQUIRED: "Remarks are required.",
    ENTER_REMARKS: "Please enter remarks.",
    END_BEFORE_START: "End date cannot be before start date",
    END_NOT_BEFORE_START: "End date must not be before start date",
    ENCRYPTED_DOC_ID_NOT_FOUND: "Encrypted document ID not found.",
    ORIGINAL_DOC_ID_MISSING: "Original document ID is missing.",
  },

  NAVIGATION: {
    INVALID_RESPONSE: "Invalid navigation response",
    SIGN_IN_PAGE: "Sign in to open this page.",
    LOAD_FAILED: "Could not load navigation.",
    PAGE_NOT_FOUND: "Page not found.",
    SIGN_IN_MENU: "Sign in to load the menu.",
    MENU_LOAD_FAILED: "Could not load the menu.",
  },

  RECEIPT: {
    SELECT_AT_LEAST_ONE: "Please select at least one receipt.",
    SELECT_MAX_10: "Please select maximum 10 receipts.",
    UPLOAD_PDF_REQUIRED: "Please upload receipt PDF.",
    PDF_ONLY: "Please upload PDF file only.",
    PDF_MAX_SIZE_5MB: "PDF size must be 5 MB or less.",
    PDF_UPLOAD_NO_DOC_ID: "Upload succeeded without document ID.",
    PDF_UPLOAD_FAILED: "PDF upload failed",
    PDF_UPLOAD_NO_TEMP_ID: "PDF upload did not return a temporary document ID.",
    LETTER_DATE_GT_DIARY: "Letter Date cannot be greater than Diary Date.",
    LETTER_DATE_GT_DIARY_NO_DOT: "Letter Date cannot be greater than Diary Date",
    RECEIVED_DATE_LT_LETTER: "Received Date cannot be less than Letter Date.",
    RECEIVED_DATE_LT_LETTER_NO_DOT: "Received Date cannot be less than Letter Date",
    RECEIVED_DATE_GT_DIARY: "Received Date cannot be greater than Diary Date.",
    RECEIVED_DATE_GT_DIARY_NO_DOT: "Received Date cannot be greater than Diary Date",
    SELECT_DELIVERY_MODE: "Please select Delivery Mode.",
    SELECT_LANGUAGE: "Please select Language.",
    ENTER_SUBJECT: "Please enter Subject.",
    SELECT_MINISTRY: "Please select Ministry / Others.",
    SELECT_DEPARTMENT: "Please select Department.",
    SELECT_ORGANISATION: "Please select Organisation.",
    SELECT_MAIN_CATEGORY: "Please select Main Category.",
    SELECT_SUB_CATEGORY: "Please select Sub Category.",
    GENERATE_FAILED: "Failed to generate receipt.",
    LOAD_MASTER_FAILED: "Unable to load dropdown master data from server.",
    FETCH_INBOX_FAILED: "Failed to fetch inbox receipts.",
    FETCH_INBOX_SERVER_ERROR: "Unable to fetch inbox receipts from server.",
    FETCH_CREATED_FAILED: "Failed to fetch created receipts.",
    FETCH_CREATED_SERVER_ERROR: "Unable to fetch created receipts from server.",
    FETCH_SENT_FAILED: "Failed to fetch sent receipts.",
    FETCH_SENT_SERVER_ERROR: "Unable to fetch sent receipts from server.",
    FETCH_CLOSED_FAILED: "Failed to fetch closed receipts.",
    FETCH_CLOSED_SERVER_ERROR: "Unable to fetch closed receipts from server.",
    FETCH_VIEW_FAILED: "Something went wrong while fetching receipt",
    NOT_FOUND_IN_RESPONSE: "Receipt details not found in API response.",
    NOT_FOUND: "Receipt details not found.",
    LOAD_UNABLE_WITH_ID: (routeId) => `Unable to load receipt (${routeId}).`,
    PDF_UNAVAILABLE: "PDF not available.",
    CLOSE_FAILED: "Failed to close receipt.",
    CLOSE_SERVER_ERROR: "Unable to close receipt on server.",
    CLOSE_SELECTED_FAILED: "Failed to close selected receipt(s).",
    CLOSE_SELECTED_SERVER_ERROR: "Unable to close selected receipt(s) on server.",
    CLOSE_NO_VALID_ID: "No valid encrypted receipt documentId found to close.",
    CLOSE_REMARKS_REQUIRED: "Please enter closing remarks.",
    MOVEMENT_LOAD_FAILED: "Unable to load movement history.",
    MOVEMENT_FETCH_FAILED: "Unable to fetch movement history from server.",
    MOVEMENT_FETCH_SHORT_FAILED: "Unable to fetch movement history.",
    SEND_MASTER_LOAD_FAILED: "Unable to load organization/action/priority data.",
    RECIPIENTS_LOAD_FAILED: "Unable to load recipients from server.",
    NO_RECEIPTS_TO_SEND: "No receipts selected for sending.",
    RAW_ID_UNRESOLVED: "Unable to resolve raw Receipt ID (R...) for one or more selected receipts.",
    SELECT_TO_RECIPIENT: "Please select a recipient in To.",
    SEND_TO_SELF_FORBIDDEN: "Cannot send receipt to your own current post.",
    TO_AND_CC_SAME: "To and CC recipients cannot be the same.",
    DUE_DATE_PAST: "Due date cannot be in the past.",
    MOVEMENT_FAILED: "Document movement failed.",
    SEND_FAILED: "Unable to send selected receipt(s).",
    PUT_IN_FILE_MISSING_CATEGORY: "Category/sub-category is missing for the selected receipt.",
    PUT_IN_FILE_CATEGORY_MISMATCH:
      "Selected receipts with a reference number must have the same category and sub-category.",
    PUT_IN_FILE_LOAD_FILES_FAILED: "Unable to load available files from server.",
    PUT_IN_FILE_SELECT_FILE: "Please select a file.",
    PUT_IN_FILE_REMARKS_MAX_LEN: "Remarks must not exceed 2000 characters.",
    PUT_IN_FILE_MISSING_IDS: "Selected receipts are missing document identifiers.",
    PUT_IN_FILE_FAILED: "Failed to add receipt(s) to file.",
    PUT_IN_FILE_UNABLE: "Unable to add receipt(s) to selected file.",
  },

  FILE: {
    LOAD_LANGUAGES_FAILED: "Unable to load languages.",
    LOAD_CATEGORIES_FAILED: "Unable to load categories.",
    LOAD_SUB_CATEGORIES_FAILED: "Unable to load sub categories.",
    GENERATE_FAILED: "Failed to generate file.",
    LOAD_INBOX_FAILED: "Failed to load Inbox files.",
    SELECT_AT_LEAST_ONE: "Please select at least one file.",
    SELECT_ONE_FIRST: "Please select one file first.",
    LOAD_CREATED_FAILED: "Failed to load created files.",
    CLOSE_SELECTED_FAILED: "Unable to close selected files.",
    CHOOSE_FILE: "Please choose a file.",
    LOAD_SELECTED_FAILED: "Unable to load selected files.",
    NO_FILES_TO_SEND: "No files selected for sending.",
    INVALID_DOC_ID: "Unable to resolve valid File Document ID.",
    SELECT_VALID_RECIPIENT: "Please select a valid recipient.",
    MOVEMENT_FAILED: "File movement failed.",
    SEND_FAILED: "Unable to send selected file(s).",
    SEND_MASTER_FAILED: "Unable to load master data.",
    LOAD_RECIPIENTS_FAILED: "Unable to load recipients.",
    SELECT_SENT_FILE: "Please select at least one sent file.",
    OLD_MOVEMENT_PULLBACK: "This is an old movement history and cannot be pulled back.",
    PULLBACK_FAILED: "Unable to pull back file.",
    CANNOT_PULLBACK: "File cannot be pulled back.",
    FETCH_PARKED_FAILED: "Unable to fetch parked files.",
    UNPARK_SELECTED_FAILED: "Unable to unpark selected files.",
    LOAD_FILE_FAILED: (apiError) => `Could not load file: ${apiError}`,
    FILE_METADATA_MISSING_ERROR:"Could not load the target file details."
  },

  FILE_VIEW: {
    VIEW_FILE_FAILED: "ViewFile failed",
    REOPEN_FAILED: "Failed to reopen file.",
    PERSIST_NOTES_FAILED: "Unable to persist note changes in browser storage.",
    UNPARK_BEFORE_SEND: "Unpark this file before sending it.",
    SAVE_GREEN_BEFORE_SEND: "Save your Green Note changes before sending the file.",
    PENDING_GREEN_BEFORE_SEND:
      "A Green Note is pending. Choose With Green Note to finalize it on Send, or discard the note first.",
    NOT_AVAILABLE_FOR_SEND: "This file is not available for sending from this desk.",
    PARKED_ACTION_BLOCKED: "This file is parked. Unpark it before using this action.",
    ACTION_UNAVAILABLE: (label) =>
      `${label} is not available for this file at the current desk.`,
    UNPARK_BEFORE_SENDBACK_CLOSE: "Unpark this file before sending it back or closing it.",
    WORKFLOW_UPDATE_FAILED: "Unable to update file workflow.",
    NOTE_DESK_UNAVAILABLE:
      "This file is not at your desk for editing. Sent Green Notes are read-only.",
    GREEN_NOTE_READONLY: "This Green Note was sent and is read-only.",
    NOTE_DESK_EDIT_UNAVAILABLE: "This file is no longer available for editing at your desk.",
    GREEN_NOTE_PENDING_RESUME:
      "A Green Note is already pending or finalized. Resume the pending note instead.",
    EMPTY_NOTE: "Please write a note before saving.",
    SAVE_GREEN_NOTE_FAILED:
      "Unable to save the Green Note in browser storage. Please try again.",
    EMPTY_YELLOW_NOTE: "Please write a Yellow Note before confirming.",
    CONFIRM_YELLOW_FAILED:
      "Unable to confirm the Yellow Note. Your saved notes are unchanged.",
    SELECT_TEXT_FOR_REF: "Please select the text you want to attach a reference to.",
    SELECT_NOTE_OR_PDF: "Please select a note or PDF.",
    SELECTION_LOST: "Text selection was lost. Please select it again.",
    TOC_PDF_UNAVAILABLE: "PDF is unavailable for this correspondence.",
    TOC_PDF_LOAD_FAILED: "Unable to load PDF for this correspondence.",
    SAVE_ORDER_FAILED: "Unable to save Order Details in browser storage.",
    SAVE_DRAFT_FAILED: "Unable to save draft content in browser storage.",
    DELETE_ORDER_FAILED: "Unable to delete Order Details.",
    NOT_AVAILABLE_FOR_GREEN_NOTE: "This file is not available for creating a Green Note.",
    UNLINK_FAILED: "Unable to unlink file from browser storage.",
    MULTIPLE_PENDING_GREEN_NOTES: (fileId) =>
      `File ${fileId} has multiple pending Green Notes. Resolve them before sending.`,
    FILES_ALREADY_LINKED: "Selected files are already linked.",
    UNABLE_TO_LINK_FILES: "Unable to link files.",
    PARK_DUE_DATE_AND_REMARK_REQUIRED: "Due date and parking remark are required.",
    ALREADY_PARKED: "This file is already parked.",
    NOT_PARKED: "This file is not parked.",
    ENTER_LINK_REMARKS: "Please enter link remarks.",
    SENDBACK_REMARKS_REQUIRED: "Send Back remarks are required.",
    UNPARK_BEFORE_SENDBACK: "Unpark this file before sending it back.",
    INBOX_ONLY_SENDBACK: "Only a file currently in Inbox can be sent back.",
    ORIGINAL_SENDER_UNAVAILABLE: "Original sender is not available for this Inbox file.",
    CANNOT_SENDBACK_STATUS: (status) =>
      `This file is already ${status.toLowerCase()} and cannot be sent back.`,
    CLOSING_REMARKS_REQUIRED: "Closing remarks are required.",
    UNPARK_BEFORE_CLOSE: "Unpark this file before closing it.",
    NOT_IN_CREATED_OR_INBOX: "File not found in Created Files or Inbox.",
    CANNOT_CLOSE_STATUS: (status) =>
      `A ${status.toLowerCase()} file cannot be closed from this desk.`,
    PARKING_FUTURE_DATE_REQUIRED: "Please select today or a future parking due date.",
    PARKING_REMARK_REQUIRED: "Parking remark is required.",
    PARKING_UPDATE_FAILED: "Unable to update parking.",
    ATTACH_PREVIEW_FAILED: "Unable to preview the attached file.",
    ATTACH_INVALID_FILE_TYPE: "Only PDF, JPG and PNG files are allowed.",
    ATTACH_MAX_SIZE_8MB: "Each attachment must be 8 MB or smaller.",
    ATTACH_SELECT_FILE_FIRST: "Select at least one file first.",
    ATTACH_SELECT_RECEIPT_OR_FILE: "Select a receipt or attach a file first.",
    ATTACH_CANDIDATES_LOAD_FAILED: "Could not load eligible receipts.",
    TOC_LOAD_FAILED: "Could not load the file TOC.",
    ATTACH_SAVE_FAILED: "Could not save the attachments.",
  },

  DRAFT: {
    EMPTY_CONTENT: "Draft editor mein content likhna zaroori hai.",
    NOT_FOUND: "Draft not found.",
    PDF_PREVIEW_ERROR: (err) => `PDF preview error: ${err}`,
    UPDATE_FAILED: "Unable to update draft.",
    UPLOAD_PDF_FILE: "Please upload a PDF file.",
    PDF_MAX_SIZE_15MB: "Maximum PDF size is 15 MB.",
    STORAGE_OPEN_FAILED: "Cannot open draft PDF storage",
    STORAGE_ERROR: "Draft PDF storage error",
    STORAGE_TX_ERROR: "Draft PDF transaction error",
  },

  ORDER: {
    DATA_FORM_PDF_FAILED: "Data form PDF request failed",
    DATA_FORM_REQUEST_FAILED: "Data form request failed",
    RESTORE_DEPENDENT_FAILED: "Unable to restore dependent records.",
    LOAD_MASTER_OPTIONS_FAILED: "Master options could not be loaded.",
    ORDER_SEARCH_API_NOT_CONFIGURED:
      "Order search API is not configured. Connect configureOrderDetailsApi first.",
    ORDER_SEARCH_FAILED: "Order search failed.",
    PERSONNEL_API_NOT_CONFIGURED:
      "Personnel API is not configured. Connect configureOrderDetailsApi first.",
    PERSONNEL_SEARCH_FAILED: "Personnel search failed.",
    LOAD_DEPENDENT_FAILED: "Unable to load dependent records.",
    COMPLETE_FIELD: (label) => `Please complete ${label} in Order Details.`,
    SAVE_RETRY: "Could not save Order Details. Please retry.",
    MASTER_OPTIONS_UNAVAILABLE: (label) =>
      `${label}: master options are unavailable. Connect getFormOptions before saving.`,
    DELETE_RECORD_RETRY: "Could not delete this record. Please retry.",
  },

  SEARCH: {
    FILE_AT_LEAST_ONE_CRITERION:
      "Please enter at least one search criterion: Comp. No., File No., or Subject.",
    RECEIPT_AT_LEAST_ONE_CRITERION:
      "Please enter at least one search criterion: Comp. No., Receipt No., or Subject.",
    FILE_SEARCH_FAILED: "Failed to search files.",
    RECEIPT_SEARCH_FAILED: "Failed to search receipts.",
    FILE_SEARCH_SERVER_ERROR: "Unable to search files from server.",
    RECEIPT_SEARCH_SERVER_ERROR: "Unable to search receipts from server.",
    SELECT_FILE_TO_PULL_UP: "Please select a file to Pull Up.",
    SELECTED_FILE_UNAVAILABLE: "Selected file is not available.",
    VALIDATE_PULL_UP_FAILED: "Unable to validate file pull up.",
    UNABLE_TO_PULL_FILE: "Unable to pull file.",
    CANNOT_PULL_UP: "File cannot be pulled up.",
    SELECT_FILE_TO_PULL_BACK: "Please select a file to Pull Back.",
    VALIDATE_PULL_BACK_FAILED: "Unable to validate file pull back.",
  },

  STORAGE: {
    NOT_SUPPORTED: "File storage is not supported in this browser.",
    OPEN_FAILED: "Unable to open file storage.",
    FAILED: "File storage failed.",
    ABORTED: "File storage aborted.",
  },
};

export const HINTS = {
  COMMON: {
    DEFAULT_SELECT: "--Select--",
    PLEASE_WAIT: "Please wait...",
    RETRY: "Retry",
    PROCESSING: "Processing...",
    NO_RECORDS_FOUND: "No Records Found",
    NO_DATA_IN_TABLE: "No data available in table",
    NO_DATA: "No data available",
    CHARS_LEFT: (count) => `${count} characters left`,
    FILE_UPLOAD_NOT_CONNECTED: "File upload API is not connected",
    SELECTED_FILE_MOCK: (name) => `Selected: ${name} (filename only in mock)`,
    WELCOME: "Welcome to eFile System",
    LOADING_MENU: "Loading menu…",
    NO_MENU_ITEMS: "No menu items available.",
    ERROR_BOUNDARY_TITLE: "कुछ गलत हो गया / Something went wrong",
    ERROR_BOUNDARY_BODY:
      "यह पेज अभी नहीं खुल सका। पुनः प्रयास करें। / This page could not load. Please try again.",
    ERROR_BOUNDARY_RETRY: "पुनः प्रयास करें / Try again",
  },

  RECEIPT: {
    UPLOAD_RETAINED_RETRY: "PDF ready to re-upload on retry",
    PDF_RETAINED_COPY: "PDF retained locally for next copy.",
    GENERATED_COPY_SUCCESS: (receiptNo) =>
      `Receipt ${receiptNo} generated successfully. Form data has been retained for copy.`,
    UPLOADING_PDF: "Uploading PDF...",
    ADDRESS_ENTER: "Enter Address",
    ADDRESS_ENABLE_EXTERNAL: "Enable External Address to enter address",
    UPLOAD_HEADER_LIMIT: "Upload Receipt - Max Size 5 MB",
    SEND_EMPTY_WARNING:
      "No receipts selected for sending. Select one or more receipts from Created, Inbox, or View Receipt.",
    SEND_LOADING_ORGS: "Loading organizations...",
    SEND_RAW_ID_REQUIRED: (tab) => `Raw Receipt ID is required for ${tab} recipients.`,
    SEND_NO_RECIPIENTS: "No recipients found",
    SEND_CC_DISABLED: "Not allowed for Send Back",
    SEND_PRIORITY_DEFAULT: "Normal (Default)",
    SEND_NO_DOCUMENT: "No document selected",
    SEND_NO_HISTORY: "No history available.",
    CLOSE_CONFIRM_SINGLE: "Do you want to close the following receipt?",
    CLOSE_CONFIRM_MULTIPLE: "Do you want to close the following receipts?",
    PUT_IN_FILE_NO_FILES: "No created files available.",
    ADDED_TO_FILE_SUCCESS: (count, fileNo) =>
      fileNo
        ? `${count} receipt(s) added to file ${fileNo} successfully.`
        : `${count} receipt(s) added to file successfully.`,
    MOVEMENT_NO_HISTORY: "No movement history available.",
    CLOSED_EMPTY: "No closed receipts found.",
    INBOX_CARD_TOTAL: "In your inbox",
    INBOX_CARD_UNREAD: "Awaiting review",
    INBOX_CARD_READ: "Already opened",
    INBOX_CARD_ATTENTION: "High priority or overdue",
  },

  FILE: {
    CREATE_FILE_NO_PLACEHOLDER: "Enter file number...",
    CREATE_ORDER_SCHEMA: (schemaId) => `Order Details schema: ${schemaId}`,
    CREATE_ORDER_NO_SCHEMA:
      "This Sub Category does not yet have a supplied Order Details schema. File can still be created.",
    CREATE_SUCCESS: (fileId) => `File generated successfully. File ID: ${fileId}`,
    INBOX_CARD_ATTENTION: "Due soon or overdue",
    CREATED_EMPTY_FILTERED: "No created files match your search or filters.",
    CREATED_EMPTY: "No files created yet. Generate a new eFile to see it here.",
    CREATED_SEND_INTRO: (count) =>
      `${count} file(s) selected. Choose whether to include the saved Green Note, then select a recipient on the Send screen.`,
    CLOSED_EMPTY_FILTERED: "No closed files match your search or filters.",
    CLOSED_EMPTY: "No closed files yet. Close a file from Created Files to see it here.",
    SENT_EMPTY_FILTERED: "No sent files match your search or filters.",
    SENT_EMPTY: "No sent files yet. Send a file from Created Files to see it here.",
    PULLBACK_DESCRIPTION: (count) =>
      `Pull back ${count} selected file(s) to Created Files. A movement history entry will be saved.`,
    PULLBACK_SUCCESS: "File pulled back successfully.",
    PARK_EMPTY_FILTERED: "No parked files match your search or filters.",
    PARK_EMPTY: "No parked files yet. Use Park from File View to add a file.",
    UNPARK_CONFIRM_SINGLE: "Do you want to unpark the following file?",
    UNPARK_CONFIRM_MULTIPLE: "Do you want to unpark the following files?",
    UNPARK_SUCCESS: (completed) => `${completed} file(s) unparked successfully.`,
    SEND_SELECT_FILES_FIRST: (isInbox) =>
      `Select one or more files in ${isInbox ? "Inbox" : "Created Files"}, then click Send.`,
    SEND_TO_PLACEHOLDER: "Select a receiver from the table",
    SEND_NO_RECIPIENTS: "No recipients found.",
    SEND_DSC_TOOLTIP:
      "Digital Signature Certificate integration is not configured yet. No signature will be simulated.",
    SEND_NO_DOCUMENTS: "No documents selected",
    SEND_WITH_NOTE_HINT: "Include saved Green Note when sending",
    SEND_WITHOUT_NOTE_HINT: "File will be sent without attaching a note",
    SEND_NO_GREEN_NOTE:
      "No saved Green Note is available for this file. Save a Green Note in File View, or go back and choose Without Note.",
    CLOSE_CONFIRM_SINGLE: "Do you want to close the following file?",
    CLOSE_CONFIRM_MULTIPLE: "Do you want to close the following files?",
    PART_CREATED_SUCCESS: "Part file created successfully.",
    VOLUME_CREATED_SUCCESS: "Volume file created successfully.",
  },

  FILE_VIEW: {
    REOPEN_SUCCESS: "File reopened successfully.",
    RESUMED_PENDING_GREEN:
      "Continue the pending Green Note. A new Green Note is available only after Send.",
    GREEN_NOTE_SAVED:
      "Green Note saved · Not Sent. It stays in the editor until the file is sent.",
    YELLOW_NOTE_SAVED: "Yellow note saved.",
    YELLOW_CONFIRMED_UPDATED:
      "Yellow Note confirmed. Pending Green Note text updated; previous Green versions are preserved. Send is still pending.",
    YELLOW_CONFIRMED_NEW:
      "Yellow Note confirmed as a pending Green Note. Send the file to finalize it.",
    DISCARD_NOTE_CONFIRM: "Discard this note? This will remove its saved versions.",
    NOTE_DISCARDED: "Note discarded.",
    REF_ATTACHED: "Reference attached to selected text.",
    SENDBACK_SUCCESS: (fileNo, recipient) =>
      `${fileNo} sent back to ${recipient}. The file is now in Sent Files.`,
    DRAFT_OPENED_MOCK: (orderNo) => `Opened ${orderNo} (mock draft).`,
    ORDER_SAVED: (orderNo) => `${orderNo} saved successfully.`,
    DRAFT_SAVED_BROWSER:
      "Draft content saved in this browser. Order records are saved using Add Record.",
    DELETE_ORDER_CONFIRM: (orderNo) => `Delete ${orderNo}?`,
    ORDER_DELETED: "Order deleted from local mock storage.",
    PENDING_GREEN_BEFORE_COPY:
      "A Green Note is pending. Send or discard it before copying another draft to a new note.",
    DRAFT_COPIED_TO_NOTE: "Draft copied into a new Green Note. Click Save to retain it.",
    UNLINK_FILE_CONFIRM: (fileNo) => `Unlink ${fileNo} from this file?`,
    FILE_UNLINKED: (fileNo) => `${fileNo} unlinked successfully.`,
    UNSAVED_CHANGES_CONFIRM:
      "You have unsaved changes. Leave editor without saving those changes? Previously saved notes will remain safe.",
    PENDING_GREEN_BACK_NOTICE:
      "Your pending Green Note is saved safely. You can view older notes, work on a Yellow Draft or check drafts. Select Continue Green Note to resume.",
    REMOVE_MOCK_DRAFT_CONFIRM: (orderNo) => `Remove ${orderNo} from this mock list?`,
    DRAFT_REMOVED_MOCK: "Draft removed from the current mock session only.",
    ACTION_DISABLED_TOOLTIP: (label) =>
      `${label} is not available for this file at the current desk`,
    DRAFT_EDITOR_READY: "Draft editor is ready. Changes update the left preview.",
    GREEN_NOTE_PENDING_EMPTY:
      "Your Green Note is saved in the editor and will appear here only after a successful Send.",
    NO_MATCHING_GREEN_NOTES: "No sent Green Notes match your filters.",
    GREEN_NOTE_SAVED_BANNER:
      "Saved · Not Sent — You can go Back and resume this Green Note later. It appears in the main list only after Send.",
    YELLOW_NOTE_PENDING_GREEN_BANNER:
      "A Green Note is pending. You may save this Yellow Draft separately. Confirm will replace the pending Green Note text with this Yellow Note, preserving the Green Note's previous versions.",
    COPY_TO_PENDING_HINT:
      "Use Copy To Note above to insert the selected draft into a new Green Note. Recipient API integration is pending.",
    SEND_BACK_DESCRIPTION:
      "The file will be returned to its original sender and appear in Sent Files.",
    SEND_BACK_REMARKS_PLACEHOLDER: "Reason for sending back...",
    SEND_FILE_WORKFLOW_HINT: (fileNo) =>
      `Send ${fileNo} using the shared recipient and diary workflow.`,
    SEND_PENDING_GREEN_HINT:
      "Your pending Green Note will move to the read-only main list only after Send succeeds.",
    LINK_FILES_SUCCESS: (count) => `${count} file(s) linked successfully.`,
    ATTACHMENTS_LINKED_SUCCESS: (count) =>
      `${count} receipt / file attachment(s) linked successfully.`,
    NO_MOVEMENT_RECORDS: "No movement records available.",
    NO_AVAILABLE_FILES: "No available files found.",
    PARK_CONFIRM: "Do you want to park the following file?",
    PARK_SUCCESS: "File parked successfully.",
    UNPARK_FILE_SUCCESS: "File unparked successfully.",
    TOC_EMPTY: "No correspondence records found.",
    DATA_FORM_LIST_EMPTY: "No draft orders available.",
    LINKED_FILES_EMPTY: "No linked files available.",
    PREPARED_LIST_EMPTY: "Choose a Draft Order No. from Data Form List.",
    ATTACH_REMARKS_PLACEHOLDER: "Enter attachment remarks...",
    ATTACH_SELECT_RECEIPTS_HINT: "Select receipt(s) to link with your file",
    ATTACH_EMPTY_RECEIPTS:
      "No receipts available for this year. Connect the Receipt API or attach a local file.",
    ATTACH_UPLOADED_SUBTITLE: "Uploaded and previously linked documents",
    ATTACH_LOADING_RECEIPTS: "Loading eligible receipts...",
    ATTACH_AVAILABLE_COUNT: count => `Available: ${count}`,
    ATTACH_SELECTED_COUNT: count => `Selected: ${count}`,
    ATTACH_SELECTED_SUMMARY: count => `${count} receipt(s) selected`,
    ATTACH_SELECTED_RECEIPTS: "Selected receipts",
    ATTACH_PREVIEW_TITLE: "Receipt Preview",
    ATTACH_RECEIPT_PDF_TITLE: receiptNo => `Receipt ${receiptNo}`,
    ATTACH_IN_PROGRESS: "Attaching...",
    ATTACH_PREVIEW_SUBTITLE: "View the selected receipt",
    DRAFT_HEADER_PREVIEW_PLACEHOLDER: "Header content will appear here...",
    DRAFT_FOOTER_PREVIEW_PLACEHOLDER: "Footer content will appear here...",
    REFERENCED_NOTE_UNAVAILABLE: "Referenced note is no longer available.",
    PDF_UNAVAILABLE: "PDF is unavailable.",
    DRAFT_HEADER_PLACEHOLDER: "Type header content...",
    DRAFT_FOOTER_PLACEHOLDER: "Type footer content...",
    DRAFT_PREVIEW_CHANGES_HINT: "Changes appear in the draft preview.",
    PREVIOUS_GREEN_NOTES_EMPTY: "No previous Green Notes available.",
    NO_RECORDS_AVAILABLE: "No records available.",
    SELECT_REFERENCE_HINT: "Select one note or PDF for the reference.",
    SAVE_ANOTHER_NOTE_REF_HINT: "Save another note first to reference it.",
    SEND_FILE_WITH_NOTE_PROMPT: "Do you want to send the file with note?",
    SEND_NO_GREEN_NOTE_HINT:
      "No saved Green Note is available. You can send without a note.",
    ACTION_NOT_CONNECTED_HINT:
      "This action is not yet connected to a backend. No status change has been made.",
  },

  DRAFT: {
    DISCARD_CONFIRM: (draftNo) =>
      `Discard draft ${draftNo}? This deletes its versions too.`,
    SIGNED_PDF_SAVED:
      "Signed PDF saved successfully. (Ink-sign upload; cryptographic signature not verified.)",
    LIST_EMPTY: "No Ordinary File drafts yet.",
    VERSIONS_EMPTY: "No versions",
    HASHTAG_PROMPT: "Enter hashtag name (without #):",
  },

  ORDER: {
    SEARCH_LINK_ORDER_PLACEHOLDER: "Search Link Order",
    SEARCH_PERSONNEL_PLACEHOLDER: "Search Personnel",
    AUTO_FILLED_FORCE_PLACEHOLDER: "Auto-filled from Force No.",
    CHANGE_FORCE_NO_CONFIRM:
      "Changing Force No. will separate the current saved records from this selection. Continue?",
    SCHEMA_NOT_CONFIGURED: (subCategory) =>
      `Add Record schema for ${subCategory} is not configured yet. Default Order Details can still be filled.`,
    SCHEMA_UNCONFIRMED_NOTICE: (subCategory) =>
      `Additional Add Record schema for ${subCategory} is not confirmed. The default Order Details form remains available; Save Order stores the common header only.`,
    DROPDOWN_MASTER_NOTICE:
      "Some dropdown master options are not configured. Connect getFormOptions to enable those fields.",
    SAVED_HEADER_HINT: "Order Details saved. You can find it in Prepared List.",
    RECORD_ADDED: "Record added to Order Details.",
    RECORD_UPDATED: "Record updated.",
    DELETE_RECORD_CONFIRM: "Delete this record?",
    DEPENDENT_EMPTY: "No records found for this Force No. Click Add Records to create one.",
    SEARCH_ORDERS_EMPTY:
      "Search to load orders. Blank search passes both filters empty to the API.",
    SEARCH_PERSONNEL_EMPTY:
      "Click Search to load personnel. Empty filters request all personnel from the API.",
    SAVED_ORDERS_EMPTY:
      "No saved Order Details yet. Open Draft → Order Details and save the first record.",
    PREPARED_ORDERS_EMPTY: "No saved orders. Add a record in Order Details first.",
    PREPARED_RECORDS_EMPTY: "No records saved for this order.",
    MASTER_DATA_PENDING_PLACEHOLDER: "Master data/API pending",
    LOOKUP_PENDING_PLACEHOLDER: "Enter lookup value (API pending)",
  },

  SEARCH: {
    FILE_PROMPT: "Enter Comp. No., File No., or Subject and click Search",
    RECEIPT_PROMPT: "Enter Comp. No., Receipt No., or Subject and click Search Receipt",
    NO_RECORDS: "No records found",
    RECEIPT_ID_UNAVAILABLE: "Receipt ID unavailable",
    PULL_UP_SUCCESS: "File pulled successfully.",
  },
};

export const MESSAGES = {
  errors: ERRORS,
  hints: HINTS,
};

export default MESSAGES;
