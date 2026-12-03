import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { useCallback, useMemo, useState, useEffect } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, Chip, IconButton, MenuItem, TextField, Tooltip, Box, CircularProgress } from "@mui/material";
import { ArrowBackRounded, AssignmentTurnedInOutlined, BusinessOutlined, DescriptionOutlined, EditNoteOutlined, LockOutlined, RefreshRounded, SearchRounded, SendRounded, VerifiedUserOutlined } from "@mui/icons-material";
import FormController from "../../../components/common/FormController/FormController";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { readCreatedFiles } from "../store/createdFilesStorage";
import { readInboxFiles, toSendDocument } from "../store/inboxSendBridge";
import { commitWorkflow, readWorkflowSnapshot } from "../store/fileWorkflow";
import "./css/FilesSend.css";
import AppButton from "../../../components/common/AppButton";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { fetchCreatedFiles } from "../services/fileCreatedService";
import { moveDocumentApi, getMovementOrganisationsApi, getMovementActionsApi, getMovementPrioritiesApi, getMovementUsersApi, } from "../../receipts/api/receiptApi";
import { getUserContext } from "../../../api/httpClient";
import { getDraftNoteApi } from "../api/filesApi";



const TABS = ["All", "Recent", "In Channel", "Subordinates", "Send Back", "Reporting Officer"];
const TAB_CONTEXTS = {
  All: "ALL_USERS",
  Recent: "RECENT_RECEIVERS",
  "In Channel": "IN_CHANNEL_USERS",
  Subordinates: "SUBORDINATES",
  "Send Back": "SEND_BACK",
  "Reporting Officer": "REPORTING_OFFICER",
};

const human = (key) => key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\b\w/g, m => m.toUpperCase());
const asText = (value) => value == null || value === "" ? "—" : String(value);
const stripHtml = (value) => {
  // Render note content as plain text; no HTML is injected into the Send screen.
  if (typeof DOMParser === "undefined")
    return value.replace(/<[^>]*>/g, " ");
  return new DOMParser().parseFromString(value, "text/html").body.textContent ?? "";
};
function readGreenNote(fileId) {
  try {
    const value = JSON.parse(localStorage.getItem(`selo-file-notes-v2:${fileId}`) || "null");
    if (!value || typeof value !== "object")
      return null;
    const notes = value.notes;
    return Array.isArray(notes) ? [...notes].filter(note => note.type === "green").sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? "")))[0] ?? null : null;
  }
  catch {
    return null;
  }
}
function readLatestOrder(fileId) {
  try {
    const value = JSON.parse(localStorage.getItem(`selo-data-form-orders:${fileId}`) || "[]");
    return Array.isArray(value) ? value[value.length - 1] ?? null : null;
  }
  catch {
    return null;
  }
}
function previewOrderRows(order) {
  if (!order)
    return [];
  if (Array.isArray(order.records) && order.records.length)
    return order.records.map(row => row.values ?? {});
  return order.values && Object.keys(order.values).length ? [order.values] : [];
}
function initialIds(search, state) {
  const params = new URLSearchParams(search);
  const fromUrl = params.getAll("id").filter(Boolean);
  if (fromUrl.length)
    return fromUrl;
  const candidate = state && typeof state === "object" ? state.fileIds : null;
  return Array.isArray(candidate) ? candidate.filter((id) => typeof id === "string") : [];
}
export default function FilesSend() {
  const { t } = useAppTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [fileIds] = useState(() => initialIds(location.search, location.state));
  const [isInboxSource] = useState(() => new URLSearchParams(location.search).get("source") === "inbox");
  const [includeNote] = useState(() => new URLSearchParams(location.search).get("note") === "1" || (location.state && typeof location.state === "object" && location.state.includeNote === true));
  //const [files, setFiles] = useState(readCreatedFiles);
  const [files, setFiles] = useState([]);
  const [inboxFiles, setInboxFiles] = useState(readInboxFiles);
  const [completedInboxDocuments, setCompletedInboxDocuments] = useState([]);
  const [tab, setTab] = useState("All");
  //const [organisation, setOrganisation] = useState("DIRECTORATE GENERAL");
  const [organisation, setOrganisation] = useState("");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [selectedRecipientIds, setSelectedRecipientIds] = useState([]);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [selectedDocumentId, setSelectedDocumentId] = useState(fileIds[0] ?? "");
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [sending, setSending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [draftNote, setDraftNote] = useState(null);
  const [draftNoteLoading, setDraftNoteLoading] = useState(false);
  const reload = useCallback(() => { setFiles(readCreatedFiles()); setInboxFiles(readInboxFiles()); }, []);

  const documents = useMemo(() => isInboxSource
    ? (completed ? completedInboxDocuments : inboxFiles.filter(file => fileIds.includes(file.id)).map(toSendDocument))
    : files.filter(file => fileIds.includes(file.id)), [isInboxSource, completed, completedInboxDocuments, inboxFiles, files, fileIds]);
  //const pending = useMemo(() => isInboxSource ? documents : documents.filter(file => file.status === "Created"), [isInboxSource, documents]);
  const pending = useMemo(
    () => documents,
    [documents]
  );

  // const selectedRecipient = DEMO_RECIPIENTS.find(person => person.id === selectedRecipientIds[0]) ?? null;
  const selectedRecipient = users.find(
    person => String(person.postId) === String(selectedRecipientIds[0])
  ) ?? null;
  const activeDocument = documents.find(file => file.id === selectedDocumentId) ?? documents[0] ?? null;
  useEffect(() => {
    const loadDraftNote = async () => {

      //const documentId = activeDocument?.documentId;
      const documentId =
        activeDocument?.encryptedDocumentId ||
        activeDocument?.documentId ||
        activeDocument?.id;

      if (!documentId) {
        setDraftNote(null);
        return;
      }

      try {
        setDraftNoteLoading(true);


        const response = await getDraftNoteApi(documentId);



        const noteData =
          response?.data?.data ??
          response?.data ??
          response;



        setDraftNote(noteData);
      } catch (error) {
        console.error("GetDraftNote API error:", error);
        setDraftNote(null);
      } finally {
        setDraftNoteLoading(false);
      }
    };

    loadDraftNote();
  }, [activeDocument?.documentId]);
  const note = activeDocument ? readGreenNote(activeDocument.id) : null;
  const order = activeDocument ? readLatestOrder(activeDocument.id) : null;
  const orderRows = previewOrderRows(order);
  const orderColumns = orderRows.length ? Object.keys(orderRows[0]).filter(key => orderRows.some(row => row[key] !== "" && row[key] !== null && row[key] !== undefined)).slice(0, 9) : [];

  const filteredRecipients = users;

  const recipientColumns = [
    {
      id: "name",
      header: "Receiver Name",
      render: row => <strong>{row.userName}</strong>,
      sortValue: row => row.userName,
    },
    {
      id: "post",
      header: "Post Name",
      render: row => row.postName,
      sortValue: row => row.postName,
    },
    {
      id: "organisation",
      header: "Organisation",
      render: row => row.branch,
      sortValue: row => row.branch,
    },
  ];
  const documentColumns = [
    { id: "comp", header: "Comp. No.", render: row => row.compNo ?? "—", sortValue: row => row.compNo ?? "" },
    { id: "file", header: "File No.", render: row => <button className="file-send-document-link" type="button" onClick={() => setSelectedDocumentId(row.id)}>{row.fileNo}</button>, sortValue: row => row.fileNo },
    { id: "subject", header: "Subject", render: row => row.subject || row.subCategory || "—", sortValue: row => row.subject }
  ];

  useEffect(() => {
    const loadCreatedFiles = async () => {
      try {
        const records = await fetchCreatedFiles();

        setFiles(Array.isArray(records) ? records : []);
      } catch (error) {
        console.error("Error loading Created Files:", error);
        setSubmitError(ERRORS.FILE.LOAD_SELECTED_FAILED);
      }
    };

    if (!isInboxSource) {
      loadCreatedFiles();
    }
  }, [isInboxSource]);

  const handleFinalSend = async (values) => {

    if (sending) return;

    if (!pending.length) {
      setSubmitError(ERRORS.FILE.NO_FILES_TO_SEND);
      return;
    }

    const documentIds = pending.map(file =>
      String(file.documentId || file.id || "").trim()
    );

    if (documentIds.some(id => !/^F/i.test(id))) {
      setSubmitError(ERRORS.FILE.INVALID_DOC_ID);
      return;
    }

    // Get actual selected recipient's numeric post ID
    const recipientPostId = Number(selectedRecipient?.postId);
    // const recipientPostId = 1000000538;
    if (!recipientPostId) {
      setSubmitError(ERRORS.FILE.SELECT_VALID_RECIPIENT);
      return;
    }

    const payload = {
      to: recipientPostId,
      cc: [],
      remarks: values.remarks?.trim() || "N/A",
      dueDate: values.dueDate || "",
      action: Number(values.action || 0),
      priority: Number(values.priority || 0),
      documentIds,
    };

    setSending(true);
    setSubmitError("");

    try {
      const response = await moveDocumentApi(payload);


      if (response?.success === false || response?.data !== true) {
        setSubmitError(response?.message || ERRORS.FILE.MOVEMENT_FAILED);
        return;
      }

      navigate("/files/sent");

    } catch (error) {
      console.error("File movement error:", error);
      setSubmitError(
        error?.response?.data?.message ||
        error?.message ||
        ERRORS.FILE.SEND_FAILED
      );
    } finally {
      setSending(false);
    }
  };
  const [masterState, setMasterState] = useState({
    organisations: [],
    actions: [],
    priorities: [],
    loading: true,
    error: "",
  });

  const branchOptions = useMemo(
    () => masterState.organisations,
    [masterState.organisations]
  );
  const actionOptions = masterState.actions;
  const priorityOptions = masterState.priorities;
  const diaryFields = useMemo(() => [
    {
      name: "to",
      label: "To",
      type: "text",
      required: true,
      readOnly: true,
      placeholder: HINTS.FILE.SEND_TO_PLACEHOLDER,
    },
    {
      name: "action",
      label: "Action",
      type: "select",
      options: [
        { label: HINTS.COMMON.DEFAULT_SELECT, value: "" },
        ...actionOptions,
      ],
    },
    {
      name: "priority",
      label: "Priority",
      type: "select",
      options: [
        { label: HINTS.COMMON.DEFAULT_SELECT, value: "" },
        ...priorityOptions,
      ],
    },
    {
      name: "dueDate",
      label: "Set Due Date",
      type: "date",
    },
    {
      name: "remarks",
      label: "Remarks",
      type: "textarea",
      minRows: 2,
      placeholder: "Enter Remarks",
    },
  ], [actionOptions, priorityOptions]);

  useEffect(() => {
    let cancelled = false;

    const loadMasterData = async () => {
      try {
        const [organisations, actions, priorities] = await Promise.all([
          getMovementOrganisationsApi(),
          getMovementActionsApi(),
          getMovementPrioritiesApi(),
        ]);

        if (cancelled) return;
        const userContext = getUserContext();

        const userUnitId = String(userContext?.unitId || "").replace(/^0+/, "");

        const matchedOrganisation = (organisations || []).find(
          item => String(item.value).replace(/^0+/, "") === userUnitId
        ) || organisations?.[0];

        if (matchedOrganisation?.value) {
          setOrganisation(String(matchedOrganisation.value));
        }

        setMasterState({
          organisations: organisations || [],
          actions: actions || [],
          priorities: priorities || [],
          loading: false,
          error: "",
        });


      } catch (error) {
        if (cancelled) return;

        console.error("File Send master data error:", error);

        setMasterState({
          organisations: [],
          actions: [],
          priorities: [],
          loading: false,
          error: error?.response?.data?.message ||
            error?.message ||
            ERRORS.FILE.SEND_MASTER_FAILED,
        });
      }
    };

    loadMasterData();

    return () => {
      cancelled = true;
    };
  }, []);
  const activeContext = TAB_CONTEXTS[tab] || "ALL_USERS";

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        setUsersLoading(true);
        setUsersError("");

        const userContext = getUserContext();

        const departmentId =
          activeContext === "ALL_USERS"
            ? organisation || userContext?.unitId || "0"
            : userContext?.unitId || "0";

        const firstDocumentId =
          pending[0]?.documentId || pending[0]?.id || "ALL";

        const needsDocumentId =
          activeContext === "IN_CHANNEL_USERS" ||
          activeContext === "SEND_BACK";

        const rows = await getMovementUsersApi({
          context: activeContext,
          departmentId,
          documentId: needsDocumentId ? firstDocumentId : "ALL",
          filter: recipientSearch.trim(),
        });

        if (cancelled) return;

        setUsers(rows);



        if (tab === "Send Back" && rows.length > 0) {
          setSelectedRecipientIds([String(rows[0].postId)]);
        } else if (
          tab === "Subordinates" ||
          tab === "Reporting Officer"
        ) {
          const primary = rows.find(
            item => item.assignedType === "P"
          );

          if (primary) {
            setSelectedRecipientIds([String(primary.postId)]);
          }
        }
      } catch (error) {
        if (cancelled) return;

        console.error("File Send Users API error:", error);
        setUsers([]);
        setUsersError(
          error?.response?.data?.message ||
          error?.message ||
          ERRORS.FILE.LOAD_RECIPIENTS_FAILED
        );
      } finally {
        if (!cancelled) {
          setUsersLoading(false);
        }
      }
    };

    if (activeContext === "ALL_USERS" && !organisation) {
      setUsers([]);
      return () => {
        cancelled = true;
      };
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [
    activeContext,
    organisation,
    recipientSearch,
    pending,
    tab,
  ]);
  return <main className="file-send-page" data-page="files-send">
    <header className="file-send-header">
      <div className="file-send-header-title"><span className="file-send-title-icon"><SendRounded /></span><div><div className="file-send-breadcrumb">{t("efile.breadcrumb.efile")} <span>/</span> <strong>{t("ui.send")}</strong></div><h1>{t("ui.send_efile")}</h1><p>{t("ui.choose_a_recipient_and_complete_diary_details")}</p></div></div>
      <div className="file-send-header-actions"><Chip size="small" label={`${documents.length} file(s)`} variant="outlined" color="primary" /><Chip size="small" label={includeNote ? "With Green Note" : "Without Note"} color={includeNote ? "success" : "default"} variant="outlined" /><Tooltip title={t("ui.reload_files")}><IconButton onClick={reload} aria-label={t("ui.reload_files")}><RefreshRounded /></IconButton></Tooltip><Button size="small" startIcon={<ArrowBackRounded />} onClick={() => navigate(isInboxSource ? "/files/inbox" : "/files/created")}>Back to {isInboxSource ? "Inbox" : "Created"}</Button></div>
    </header>
    {message && <Alert className="file-send-notice" severity={completed ? "success" : "warning"} onClose={() => setMessage("")}>{message}</Alert>}
    {!documents.length ? <section className="file-send-no-files"><DescriptionOutlined fontSize="large" /><h2>{t("ui.no_files_selected_for_sending")}</h2><p>{HINTS.FILE.SEND_SELECT_FILES_FIRST(isInboxSource)}</p><Button variant="contained" onClick={() => navigate(isInboxSource ? "/files/inbox" : "/files/created")}>Open {isInboxSource ? "Inbox" : "Created Files"}</Button></section> : <div className="file-send-layout">
      <section className="file-send-panel file-send-recipient-panel" aria-label={t("ui.recipient_details")}>
        <div className="file-send-panel-title"><BusinessOutlined fontSize="small" /><strong>{t("efile.heading.recipientdetails")}</strong>
          {/* <span className="file-send-demo-tag">{t("ui.demo_directory")}</span> */}
        </div>
        <div className="file-send-tabs" role="tablist" aria-label={t("ui.recipient_categories")}>{TABS.map(item => <button key={item} type="button" role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} onClick={() => { setTab(item); setSelectedRecipientIds([]); }}>{item}</button>)}</div>
        <div className="file-send-recipient-filters">
          <TextField
            className="file-send-org"
            select
            size="small"
            label={t("ui.organisation")}
            value={organisation}
            onChange={event => {
              setOrganisation(event.target.value);
              setSelectedRecipientIds([]);
            }}
          >
            {branchOptions.map(item => (
              <MenuItem key={item.value} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField className="file-send-search" size="small" label={t("ui.search_recipient")} placeholder={t("ui.name_or_post")} value={recipientSearch} onChange={event => setRecipientSearch(event.target.value)} slotProps={{ input: { startAdornment: <SearchRounded fontSize="small" color="action" /> } }} />
        </div>
        {/* <DataTableController className="file-send-recipient-table" rows={filteredRecipients} columns={recipientColumns} getRowId={row => row.id} selectionMode="single" selectedIds={selectedRecipientIds} onSelectionChange={setSelectedRecipientIds} enableSearch={false} initialPageSize={5} pageSizeOptions={[5, 10, 20]} emptyMessage="No recipients match this organisation or tab." /> */}
        {usersLoading && <CircularProgress size={22} />}

        {usersError && (
          <Alert severity="error">{usersError}</Alert>
        )}

        <DataTableController
          className="file-send-recipient-table"
          rows={filteredRecipients}
          columns={recipientColumns}
          getRowId={row => String(row.postId)}
          selectionMode="single"
          selectedIds={selectedRecipientIds}
          onSelectionChange={setSelectedRecipientIds}
          enableSearch={false}
          initialPageSize={5}
          pageSizeOptions={[5, 10, 20]}
          emptyMessage={HINTS.FILE.SEND_NO_RECIPIENTS}
        />
        <div className="file-send-diary-heading"><EditNoteOutlined fontSize="small" /><strong>{t("receipt.heading.diarydetails")}</strong></div>
        <div className="file-send-diary">
          {/* <FormController key={`diary:${selectedRecipient?.id ?? "none"}`} className="file-send-diary-form" fields={diaryFields} initialValues={{ to: selectedRecipient?.name ?? "", action: "", priority: "", dueDate: "", remarks: "" }} onSubmit={submitSend} submitLabel={sending ? "Sending..." : "Send"} resetLabel="Reset" loading={sending || completed} /> */}
          <FormController
            key={`diary:${selectedRecipient?.postId ?? "none"}`}
            className="file-send-diary-form"
            fields={diaryFields}
            initialValues={{
              to: selectedRecipient?.userName ?? "",
              action: "",
              priority: "",
              dueDate: "",
              remarks: ""
            }}
            onSubmit={handleFinalSend}
            resetLabel="Reset"
            loading={sending || completed}
            hideActions
          />
          <Box className="file-send-actions">
            <AppButton
              type="button"
              size="small"
              variant="contained"
              color="success"
              disabled={sending || completed}
              startIcon={
                sending
                  ? <CircularProgress size={14} color="inherit" />
                  : <SendOutlinedIcon />
              }
              componentName="file-send-button"
              className="file-send-submit-button"
              onClick={() => {
                document
                  .querySelector(".file-send-diary-form")
                  ?.requestSubmit();
              }}
            >
              {sending ? "Sending..." : "Send"}
            </AppButton>
          </Box>
          <Tooltip title={HINTS.FILE.SEND_DSC_TOOLTIP}><span className="file-send-dsc-wrap"><Button size="small" disabled variant="contained" startIcon={<VerifiedUserOutlined />}>{t("efile.checkbox.sendwithdsc")}</Button></span></Tooltip>
        </div>
      </section>
      <section className="file-send-panel file-send-documents-panel" aria-label={t("efile.heading.documentdetails")}>
        <div className="file-send-panel-title"><DescriptionOutlined fontSize="small" /><strong>{t("efile.heading.documentdetails")}</strong></div>
        <div className="file-send-section-heading"><AssignmentTurnedInOutlined fontSize="small" /><strong>{t("efile.heading.basicdetails")}</strong></div>
        <DataTableController className="file-send-document-table" rows={documents} columns={documentColumns} getRowId={row => row.id} enableSearch={documents.length > 1} initialPageSize={10} pageSizeOptions={[10, 20]} emptyMessage={HINTS.FILE.SEND_NO_DOCUMENTS} />
        <div className="file-send-section-heading file-send-current-heading"><EditNoteOutlined fontSize="small" /><strong>{t("efile.label.currentnote")}</strong><span>{activeDocument?.subject || activeDocument?.subCategory || ""}</span></div>
        <div className="file-send-note-preview">
          {activeDocument && (
            <div className="file-send-preview-meta">
              <strong>{activeDocument.fileNo}</strong>
              <span>
                {includeNote
                  ? "Include saved Green Note when sending"
                  : "File will be sent without attaching a note"}
              </span>
            </div>
          )}

          {draftNoteLoading && (
            <div className="file-send-empty-preview">
              <CircularProgress size={22} />
              <p>Loading draft note...</p>
            </div>
          )}

          {!draftNoteLoading && draftNote?.noteContent && (
            <article className="file-send-green-note">
              <h3>Draft Note</h3>

              <div className="file-send-note-text">
                {stripHtml(draftNote.noteContent)}
              </div>

              {/* {draftNote.noteByName && (
            <small>
                By: {draftNote.noteByName}
            </small>
        )}

        {draftNote.noteDate && (
            <small>
                Date: {draftNote.noteDate}
            </small>
        )} */}
            </article>
          )}

          {note && (
            <article className="file-send-green-note">
              <h3>{t("ui.latest_green_note")}</h3>
              <div className="file-send-note-text">
                {stripHtml(note.content)}
              </div>
              {includeNote && (
                <Chip label={t("ui.included")} color="success" size="small" />
              )}
            </article>
          )}

          {orderRows.length > 0 && (
            <div className="file-send-order-preview">
              <h3>{t("ui.order_record_details")}</h3>
              <div className="file-send-preview-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>{t("ui.sl_no")}</th>
                      {orderColumns.map(key => (
                        <th key={key}>{human(key)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orderRows.map((row, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        {orderColumns.map(key => (
                          <td key={key}>{asText(row[key])}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!note && !draftNote?.noteContent && !draftNoteLoading && !orderRows.length && (
            <div className="file-send-empty-preview">
              <EditNoteOutlined fontSize="large" />
              <p>{t("ui.no_saved_green_note_or_order_records_found_for_t")}</p>
              <small>{t("ui.notes_and_saved_records_from_file_view_will_appe")}</small>
            </div>
          )}

          {includeNote && !note && !draftNote?.noteContent && !draftNoteLoading && (
            <Alert severity="info" sx={{ mt: 1 }}>
              No saved Green Note is available for this file.
              Save a Green Note in File View, or go back and choose Without Note.
            </Alert>
          )}

        </div>

        {completed && <div className="file-send-completed"><LockOutlined fontSize="small" /> {t("ui.local_send_completed")} <Button size="small" onClick={() => navigate(isInboxSource ? "/files/inbox" : "/files/created")}>Back to {isInboxSource ? "Inbox" : "Created"}</Button></div>}
      </section>
    </div>}
  </main>;
}
