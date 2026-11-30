import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Tooltip, Typography } from "@mui/material";
import { ArrowBackRounded, CheckCircleOutlineRounded, DeleteOutlineRounded, EditOutlined, FileUploadOutlined, SaveOutlined } from "@mui/icons-material";
import DataTableController from "../../../../components/common/DataTableController/DataTableController";
import DraftEditorController from "./DraftEditorController";
import { createDraftPdf } from "./DraftPdfDocument";
import { createDraftId, createDraftNumber, localDraftRepository } from "./types/draft.repository";
import "./style/OrdinaryDraftController.css";
const DEFAULTS = {
  natures: ["New/Fresh", "Reply"], replyTypes: ["Interim", "Final"],
  communicationModes: ["Email", "Letter", "Speed Post", "By Hand"],
  prefixes: ["Letter No.", "Office Order", "Memo", "Circular"],
  languages: ["English", "Hindi"]
};
const blankDetails = (props) => ({
  nature: "New/Fresh", receiptNo: "", replyType: "", communicationMode: "",
  prefix: "", language: "English", category: props.category ?? "",
  subCategory: props.subCategory ?? "", subject: ""
});
const active = (draft) => draft.versions.find(v => v.number === draft.activeVersion) ?? draft.versions[draft.versions.length - 1];
const formatDate = (iso) => new Date(iso).toLocaleString("en-IN");
const hasText = (html) => !!html.replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/gi, " ").trim();
function Choice({ label, value, options, onChange, required = false, disabled = false }) {
  const values = [...new Set([...(options ?? []), ...(value ? [value] : [])])];
  return <TextField fullWidth size="small" label={label} value={value} required={required} disabled={disabled} select={values.length > 0} onChange={e => onChange(e.target.value)}>
    {values.length > 0 ? [<MenuItem value="" key="empty">--Select--</MenuItem>, ...values.map(item => <MenuItem key={item} value={item}>{item}</MenuItem>)] : undefined}
  </TextField>;
}
function DraftDetailsForm({ value, onChange, options, disabled }) {
  const set = (name, next) => onChange({ ...value, [name]: next });
  const isReply = value.nature === "Reply";
  return <div className="ordinary-draft-form">
    <div className="ordinary-draft-form-title">✉ Diary Details</div>
    <div className="ordinary-draft-form-grid">
      <Choice label="Draft / Nature" required value={value.nature} options={options.natures} disabled={disabled} onChange={v => set("nature", v)} />
      <Choice label="Receipt No." required={isReply} value={value.receiptNo} options={options.receiptNumbers} disabled={disabled || !isReply} onChange={v => set("receiptNo", v)} />
      <Choice label="Reply Type" required={isReply} value={value.replyType} options={options.replyTypes} disabled={disabled || !isReply} onChange={v => set("replyType", v)} />
      <Choice label="Communication Mode" required value={value.communicationMode} options={options.communicationModes} disabled={disabled} onChange={v => set("communicationMode", v)} />
      <Choice label="Prefix" required value={value.prefix} options={options.prefixes} disabled={disabled} onChange={v => set("prefix", v)} />
      <Choice label="Language" required value={value.language} options={options.languages} disabled={disabled} onChange={v => set("language", v)} />
      <Choice label="Category" required value={value.category} options={options.categories} disabled={disabled} onChange={v => set("category", v)} />
      <Choice label="Sub Category" required value={value.subCategory} options={options.subCategories} disabled={disabled} onChange={v => set("subCategory", v)} />
      <TextField className="ordinary-draft-subject" size="small" multiline minRows={3} fullWidth required label="Subject" value={value.subject} disabled={disabled} onChange={e => set("subject", e.target.value)} />
    </div>
  </div>;
}
function validate(body, details) {
  if (!hasText(body))
    return "Draft editor mein content likhna zaroori hai.";
  const fields = [
    ["nature", "Draft / Nature"], ["communicationMode", "Communication Mode"],
    ["prefix", "Prefix"], ["language", "Language"], ["category", "Category"],
    ["subCategory", "Sub Category"], ["subject", "Subject"]
  ];
  if (details.nature === "Reply")
    fields.push(["receiptNo", "Receipt No."], ["replyType", "Reply Type"]);
  for (const [key, label] of fields)
    if (!details[key].trim())
      return `${label} is required.`;
  return "";
}
/**
 * Replace the Ordinary File's draft workspace with this component.
 * Parent FileView still owns Green/Yellow Notes, routing and Send flow.
 */
export function OrdinaryDraftWorkspace(props) {
  const repository = props.repository ?? localDraftRepository;
  const options = { ...DEFAULTS, ...props.options };
  const [draft, setDraft] = useState(null);
  const [mode, setMode] = useState(props.draftId ? "preview" : "edit");
  const [body, setBody] = useState("");
  const [details, setDetails] = useState(() => blankDetails(props));
  const [versionNumber, setVersionNumber] = useState(1);
  const [pdfUrl, setPdfUrl] = useState("");
  const [upload, setUpload] = useState(null);
  const [uploadUrl, setUploadUrl] = useState("");
  const [compareOpen, setCompareOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const version = useMemo(() => draft?.versions.find(item => item.number === versionNumber) ?? (draft ? active(draft) : null), [draft, versionNumber]);
  const load = useCallback(async () => {
    if (!props.draftId) {
      setDraft(null);
      setMode("edit");
      setBody("");
      setDetails(blankDetails(props));
      setVersionNumber(1);
      return;
    }
    const record = (await repository.list(props.fileId)).find(item => item.id === props.draftId);
    if (!record) {
      setError("Draft not found.");
      return;
    }
    setDraft(record);
    setVersionNumber(record.activeVersion);
    setMode("preview");
    setDetails(active(record).details);
    setBody(active(record).bodyHtml);
  }, [props.draftId, props.fileId, repository]);
  useEffect(() => { void load().catch(e => setError(String(e))); }, [load]);
  // The viewer always uses an actual PDF Blob (not HTML rendered as PDF).
  useEffect(() => {
    if (mode !== "preview" || !version) {
      setPdfUrl("");
      return;
    }
    let cancelled = false;
    let url = "";
    const render = async () => {
      const signed = version.signedPdfKey ? await repository.getSignedPdf(version.signedPdfKey) : null;
      const blob = signed ?? await createDraftPdf(version);
      url = URL.createObjectURL(blob);
      if (cancelled)
        URL.revokeObjectURL(url);
      else
        setPdfUrl(url);
    };
    void render().catch(e => {
      if (!cancelled)
        setError(`PDF preview error: ${String(e)}`);
    });
    return () => {
      cancelled = true; if (url)
        URL.revokeObjectURL(url);
    };
  }, [mode, version, repository]);
  useEffect(() => {
    if (!upload) {
      setUploadUrl("");
      return;
    }
    const url = URL.createObjectURL(upload);
    setUploadUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [upload]);
  const execute = async (fn) => {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await fn();
    }
    catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update draft.");
    }
    finally {
      setBusy(false);
    }
  };
  const save = () => execute(async () => {
    const invalid = validate(body, details);
    if (invalid) {
      setError(invalid);
      return;
    }
    const now = new Date().toISOString();
    const nextVersion = {
      number: draft ? Math.max(...draft.versions.map(v => v.number)) + 1 : 1,
      bodyHtml: body, details: { ...details }, status: "draft", createdBy: props.currentUser ?? "Current Desk", createdAt: now
    };
    const record = draft ? {
      ...draft, updatedAt: now, activeVersion: nextVersion.number, versions: [...draft.versions, nextVersion]
    } : {
      id: createDraftId(), fileId: props.fileId, fileNo: props.fileNo,
      draftNo: createDraftNumber(), createdBy: props.currentUser ?? "Current Desk",
      createdAt: now, updatedAt: now, activeVersion: 1, versions: [nextVersion]
    };
    await repository.save(record);
    props.onChanged?.();
    props.onBack();
  });
  const updateVersion = (modify) => execute(async () => {
    if (!draft || !version)
      return;
    const now = new Date().toISOString();
    const record = { ...draft, updatedAt: now, versions: draft.versions.map(v => v.number === version.number ? modify(v) : v) };
    await repository.save(record);
    setDraft(record);
    props.onChanged?.();
  });
  const remove = () => execute(async () => {
    if (!draft || !window.confirm(`Discard draft ${draft.draftNo}? This deletes its versions too.`))
      return;
    await repository.remove(props.fileId, draft.id);
    props.onChanged?.();
    props.onBack();
  });
  const edit = () => {
    if (!version)
      return;
    setBody(version.bodyHtml);
    setDetails({ ...version.details });
    setMode("edit");
    setMessage("");
  };
  const approve = () => updateVersion(v => ({ ...v, status: "approved" }));
  const choosePdf = (file) => {
    if (!file)
      return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Maximum PDF size is 15 MB.");
      return;
    }
    setError("");
    setUpload(file);
    setCompareOpen(true);
  };
  const confirmSignedPdf = () => execute(async () => {
    if (!draft || !version || !upload || version.status !== "approved")
      return;
    const key = `signed:${draft.id}:v${version.number}`;
    await repository.putSignedPdf(key, upload);
    const now = new Date().toISOString();
    const record = {
      ...draft, updatedAt: now, versions: draft.versions.map(v => v.number === version.number ? {
        ...v, status: "signed", signedPdfKey: key, signedAt: now, signedBy: props.currentUser ?? "Current Desk"
      } : v)
    };
    try {
      await repository.save(record);
    }
    catch (e) {
      await repository.removeSignedPdf(key);
      throw e;
    }
    setDraft(record);
    setCompareOpen(false);
    setUpload(null);
    props.onChanged?.();
    setMessage("Signed PDF saved successfully. (Ink-sign upload; cryptographic signature not verified.)");
  });
  const originalPdf = useMemo(() => version && version.status === "approved" ? version : null, [version]);
  const [originalUrl, setOriginalUrl] = useState("");
  useEffect(() => {
    if (!compareOpen || !originalPdf)
      return;
    let url = "";
    let cancelled = false;
    void createDraftPdf(originalPdf).then(blob => {
      url = URL.createObjectURL(blob);
      if (cancelled)
        URL.revokeObjectURL(url);
      else
        setOriginalUrl(url);
    }).catch(e => setError(String(e)));
    return () => {
      cancelled = true; if (url)
        URL.revokeObjectURL(url);
    };
  }, [compareOpen, originalPdf]);
  return <section className="ordinary-draft-workspace" data-component="OrdinaryDraftWorkspace">
    <header className="ordinary-draft-header">
      <div className="ordinary-draft-heading-left"><Button className="ordinary-draft-btn ordinary-draft-btn-back" startIcon={<ArrowBackRounded />} size="small" onClick={props.onBack}>Back</Button>
        <strong>Subject: {draft ? version?.details.subject : props.fileSubject || "New Ordinary Draft"}</strong>
        {draft && <Chip size="small" variant="outlined" label={draft.draftNo} />}
      </div>
      <Stack className="ordinary-draft-heading-actions" direction="row" spacing={0.8} style={{ alignItems: "center" }}>
        {mode === "edit" ? <>
          <Button className="ordinary-draft-btn ordinary-draft-btn-save" size="small" variant="contained" color="success" startIcon={<SaveOutlined />} disabled={busy} onClick={() => void save()}>Save</Button>
        </> : <>
          <TextField select size="small" label="Version" value={version?.number ?? ""} sx={{ minWidth: 105 }} onChange={e => setVersionNumber(Number(e.target.value))}>
            {draft?.versions.map(v => <MenuItem key={v.number} value={v.number}>Version {v.number}</MenuItem>)}
          </TextField>
          <Button className="ordinary-draft-btn ordinary-draft-btn-edit" size="small" variant="contained" startIcon={<EditOutlined />} onClick={edit}>Edit</Button>
          <Button className="ordinary-draft-btn ordinary-draft-btn-discard" size="small" color="error" variant="outlined" startIcon={<DeleteOutlineRounded />} disabled={busy} onClick={() => void remove()}>Discard</Button>
          {version?.status === "draft" && <Button className="ordinary-draft-btn ordinary-draft-btn-approve" size="small" color="warning" variant="contained" startIcon={<CheckCircleOutlineRounded />} disabled={busy} onClick={() => void approve()}>Approve</Button>}
          {version?.status === "approved" && <>
            <Tooltip title="DSC needs the organization's certificate/signing API; not simulated locally."><span><Button className="ordinary-draft-btn" size="small" disabled variant="contained">DSC Sign</Button></span></Tooltip>
            <Button className="ordinary-draft-btn ordinary-draft-btn-ink" size="small" variant="contained" startIcon={<FileUploadOutlined />} onClick={() => inputRef.current?.click()}>Ink Sign</Button>
          </>}
          {version?.status === "signed" && <Chip color="success" label="SIGNED" size="small" />}
        </>}
      </Stack>
    </header>
    {(error || message) && <div className="ordinary-draft-notice">{error ? <Alert severity="error" onClose={() => setError("")}>{error}</Alert> : <Alert severity="success" onClose={() => setMessage("")}>{message}</Alert>}</div>}
    <div className="ordinary-draft-columns">
      <div className="ordinary-draft-left">
        {mode === "edit" ? <DraftEditorController value={body} onChange={setBody} disabled={busy} />
          : pdfUrl ? <iframe title="Draft PDF" src={pdfUrl} className="ordinary-draft-pdf" />
            : <Typography style={{ padding: 24 }}>Preparing PDF preview...</Typography>}
      </div>
      <div className="ordinary-draft-right"><h3>Draft Details</h3>
        <DraftDetailsForm value={mode === "preview" && version ? version.details : details} onChange={setDetails} options={options} disabled={mode === "preview" || busy} />
      </div>
    </div>
    <input hidden ref={inputRef} type="file" accept=".pdf,application/pdf" onChange={e => { choosePdf(e.target.files?.[0]); e.currentTarget.value = ""; }} />
    <Dialog open={compareOpen} onClose={() => { setCompareOpen(false); setUpload(null); }} maxWidth="xl" fullWidth className="ordinary-draft-compare">
      <DialogTitle>Preview – Existing vs Uploaded Draft PDF</DialogTitle>
      <DialogContent dividers><div className="ordinary-draft-compare-grid">
        <div><h4>Existing Document (Before Sign)</h4>{originalUrl && <iframe title="Before signature" src={originalUrl} />}</div>
        <div><h4>Newly Uploaded Document (After Sign)</h4>{uploadUrl && <iframe title="After signature" src={uploadUrl} />}</div>
      </div></DialogContent>
      <DialogActions><Button color="error" variant="outlined" onClick={() => { setCompareOpen(false); setUpload(null); }}>Discard</Button>
        <Button color="success" variant="contained" disabled={busy || !upload} onClick={() => void confirmSignedPdf()}>Confirm</Button></DialogActions>
    </Dialog>
  </section>;
}
/** Put this in the existing TOC dropdown's "Draft List" branch. */
export function OrdinaryDraftList({ fileId, onOpen, repository = localDraftRepository }) {
  const [records, setRecords] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [error, setError] = useState("");
  const refresh = useCallback(() => { void repository.list(fileId).then(setRecords).catch(e => setError(String(e))); }, [fileId, repository]);
  useEffect(() => {
    refresh();
    const handler = (event) => {
      if (event.detail?.fileId === fileId)
        refresh();
    };
    window.addEventListener("selo-ordinary-drafts-updated", handler);
    return () => window.removeEventListener("selo-ordinary-drafts-updated", handler);
  }, [fileId, refresh]);
  const columns = [
    { id: "draftNo", header: "Draft No.", render: row => <Button size="small" onClick={() => onOpen(row.id)}>{row.draftNo}</Button>, sortValue: row => row.draftNo },
    { id: "nature", header: "Draft Nature", render: row => active(row).details.nature, searchValue: row => active(row).details.nature },
    { id: "subject", header: "Subject", render: row => active(row).details.subject, sortValue: row => active(row).details.subject },
    {
      id: "status", header: "Status", render: row => <Chip size="small" label={active(row).status.toUpperCase()} color={active(row).status === "signed" ? "success" : active(row).status === "approved" ? "info" : "default"} />,
      searchValue: row => active(row).status
    },
    { id: "createdBy", header: "Created By", render: row => row.createdBy, sortValue: row => row.createdBy },
    { id: "createdOn", header: "Created On", render: row => formatDate(row.createdAt), sortValue: row => row.createdAt },
    { id: "action", header: "Action", render: row => <Button size="small" variant="outlined" onClick={() => setExpanded(current => current === row.id ? null : row.id)}>{expanded === row.id ? "Hide" : "Versions"}</Button> }
  ];
  const selected = records.find(row => row.id === expanded);
  const versionColumns = [
    { id: "draftNo", header: "Draft No.", render: () => selected?.draftNo ?? "—" },
    { id: "version", header: "Version", render: row => `Version ${row.number}`, sortValue: row => row.number },
    { id: "createdBy", header: "Created By", render: row => row.createdBy },
    { id: "createdOn", header: "Created On", render: row => formatDate(row.createdAt), sortValue: row => row.createdAt },
    { id: "status", header: "Status", render: row => <Chip size="small" label={row.status.toUpperCase()} color={row.status === "signed" ? "success" : "default"} /> }
  ];
  return <div className="ordinary-draft-list">
    <div className="ordinary-draft-list-title"><strong>Draft List</strong><span>{records.length} draft(s)</span></div>
    {error && <Alert severity="error">{error}</Alert>}
    <DataTableController rows={records} columns={columns} getRowId={row => row.id} enableGridView={false} initialPageSize={10} emptyMessage="No Ordinary File drafts yet." />
    {selected && <Box style={{ marginTop: 16 }}><Typography variant="subtitle2" style={{ marginBottom: 8 }}>Version List — {selected.draftNo}</Typography>
      <DataTableController rows={selected.versions} columns={versionColumns} getRowId={row => row.number} enableGridView={false} enableSearch={false} initialPageSize={10} emptyMessage="No versions" />
    </Box>}
  </div>;
}
