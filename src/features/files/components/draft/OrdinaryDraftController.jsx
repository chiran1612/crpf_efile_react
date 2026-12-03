import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useAppTranslation } from "../../../../hooks/useAppTranslation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ERRORS, HINTS } from "../../../../constants/messages";
import { createDraftPdf } from "./DraftPdfDocument";
import { createDraftId, createDraftNumber, localDraftRepository } from "./types/draft.repository";
import {
  ArrowBackRounded,
  DeleteOutlineRounded,
  CheckCircleOutlineRounded,
  EditOutlined,
  FileUploadOutlined,
  SaveOutlined,
} from "@mui/icons-material";
import DataTableController from "../../../../components/common/DataTableController/DataTableController";
import DraftEditorController from "./DraftEditorController";
import {
  useOrdinaryDraftList,
  useOrdinaryDraftWorkspace,
} from "../../hooks/useOrdinaryDraft";
import {
  formatDraftDate,
  getActiveVersion,
  getStatusColor,
  normalizeDraftStatus,
} from "../../services/draftService";
import "./style/OrdinaryDraftController.css";

function Choice({
  label,
  value,
  options,
  onChange,
  required = false,
  disabled = false,
}) {
  const values = (options ?? []).map((item) =>
    typeof item === "object"
      ? item
      : { value: String(item), label: String(item) },
  );

  return (
    <TextField
      fullWidth
      size="small"
      label={label}
      value={value ?? ""}
      required={required}
      disabled={disabled}
      select
      onChange={(e) => onChange(e.target.value)}
    >
      <MenuItem value="">--Select--</MenuItem>

      {values.map((item) => (
        <MenuItem key={item.value} value={String(item.value)}>
          {item.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

function DraftDetailsForm({ value, onChange, options, disabled }) {
  const { t } = useAppTranslation();
  const set = (name, next) => onChange({ ...value, [name]: next });
  const isReply = value.nature === "Reply" || value.nature === "Remainder";
  return (
    <div className="ordinary-draft-form">
      <div className="ordinary-draft-form-title">✉ Diary Details</div>
      <div className="ordinary-draft-form-grid">
        <Choice
          label="Draft / Nature"
          required
          value={value.nature}
          options={options.natures}
          disabled={disabled}
          onChange={(v) => set("nature", v)}
        />
        <Choice
          label="Receipt No."
          required={isReply}
          value={value.receiptNo}
          options={options.receiptNumbers}
          disabled={disabled || !isReply}
          onChange={(v) => set("receiptNo", v)}
        />
        <Choice
          label="Reply Type"
          required={isReply}
          value={value.replyType}
          options={options.replyTypes}
          disabled={disabled || !isReply}
          onChange={(v) => set("replyType", v)}
        />
        <Choice
          label="Communication Mode"
          required
          value={value.communicationMode}
          options={options.communicationModes}
          disabled={disabled}
          onChange={(v) =>
            onChange({
              ...value,
              communicationMode: v,
              prefix: "",
            })
          }
        />
        <Choice
          label="Prefix"
          required
          value={value.prefix}
          options={options.prefixes}
          disabled={disabled}
          onChange={(v) => set("prefix", v)}
        />
        <Choice
          label="Language"
          required
          value={value.language}
          options={options.languages}
          disabled={disabled}
          onChange={(v) => set("language", v)}
        />
        <Choice
          label="Category"
          required
          value={value.category}
          options={options.categories}
          disabled={disabled}
          onChange={(v) =>
            onChange({
              ...value,
              category: v,
              subCategory: "",
            })
          }
        />
        <Choice
          label="Sub Category"
          required
          value={value.subCategory}
          options={options.subCategories}
          disabled={disabled || !value.category}
          onChange={(v) => set("subCategory", v)}
        />
        <TextField
          className="ordinary-draft-subject"
          size="small"
          multiline
          minRows={3}
          fullWidth
          required
          label="Subject"
          value={value.subject}
          disabled={disabled}
          onChange={(e) => set("subject", e.target.value)}
        />
      </div>
    </div>
  );
}

/**
 * Replace the Ordinary File's draft workspace with this component.
 * Parent FileView still owns Green/Yellow Notes, routing and Send flow.
 */
export function OrdinaryDraftWorkspace(props) {
  const {
    draft,
    version,
    mode,
    body,
    displayedDetails,
    options,
    draftStatus,
    busy,
    message,
    error,
    pdfUrl,
    originalUrl,
    uploadUrl,
    hasUpload,
    compareOpen,
    inputRef,
    setBody,
    setDetails,
    setVersionNumber,
    setMessage,
    setError,
    save,
    remove,
    edit,
    approve,
    openPdfPicker,
    handleFileInput,
    discardUpload,
    confirmSignedPdf,
  } = useOrdinaryDraftWorkspace(props);

  return (
    <section
      className="ordinary-draft-workspace"
      data-component="OrdinaryDraftWorkspace"
    >
      <header className="ordinary-draft-header">
        <div className="ordinary-draft-heading-left">
          <Button
            className="ordinary-draft-btn ordinary-draft-btn-back"
            startIcon={<ArrowBackRounded />}
            size="small"
            onClick={props.onBack}
          >
            Back
          </Button>
          <strong>
            Subject:{" "}
            {draft
              ? version?.details.subject
              : props.fileSubject || "New Ordinary Draft"}
          </strong>
          {draft && (
            <Chip size="small" variant="outlined" label={draft.draftNo} />
          )}
        </div>
        <Stack
          className="ordinary-draft-heading-actions"
          direction="row"
          spacing={1}
          useFlexGap
          flexWrap="wrap"
          style={{
            alignItems: "center",
            justifyContent: "flex-end",
            rowGap: "8px",
          }}
        >
          {mode === "edit" ? (
            <Button
              className="ordinary-draft-btn ordinary-draft-btn-save"
              size="small"
              variant="contained"
              color="success"
              startIcon={<SaveOutlined />}
              disabled={busy}
              onClick={() => void save()}
            >
              Save
            </Button>
          ) : (
            <>
              <TextField
                select
                size="small"
                label="Version"
                value={version?.number ?? ""}
                sx={{ minWidth: 105 }}
                onChange={(e) => setVersionNumber(Number(e.target.value))}
              >
                {draft?.versions.map((v) => (
                  <MenuItem key={v.number} value={v.number}>
                    Version {v.number}
                  </MenuItem>
                ))}
              </TextField>

              {/* Draft is not yet approved */}
              {draftStatus !== "APPROVED" && draftStatus !== "SIGNED" && (
                <>
                  <Button
                    className="ordinary-draft-btn ordinary-draft-btn-edit"
                    size="large"
                    variant="outlined"
                    startIcon={<EditOutlined />}
                    onClick={edit}
                  >
                    Edit
                  </Button>
                  <Button
                    className="ordinary-draft-btn ordinary-draft-btn-approve"
                    size="large"
                    variant="outlined"
                    startIcon={<CheckCircleOutlineRounded />}
                    disabled={busy}
                    onClick={() => void approve()}
                  >
                    Approve
                  </Button>
                  <Button
                    className="ordinary-draft-btn ordinary-draft-btn-discard"
                    size="large"
                    variant="outlined"
                    startIcon={<DeleteOutlineRounded />}
                    disabled={busy}
                    onClick={() => void remove()}
                  >
                    Discard
                  </Button>
                </>
              )}

              {/* Approved draft */}
              {draftStatus === "APPROVED" && (
                <>
                  <Tooltip title="DSC signing requires the organization's certificate/signing API.">
                    <span>
                      <Button
                        className="ordinary-draft-btn ordinary-draft-btn-dsc"
                        size="large"
                        variant="outlined"
                        disabled
                      >
                        DSC Sign
                      </Button>
                    </span>
                  </Tooltip>
                  <Button
                    className="ordinary-draft-btn ordinary-draft-btn-ink"
                    size="large"
                    variant="outlined"
                    startIcon={<FileUploadOutlined />}
                    disabled={busy}
                    onClick={openPdfPicker}
                  >
                    Ink Sign
                  </Button>
                </>
              )}
            </>
          )}
        </Stack>
      </header>

      {(error || message) && (
        <div className="ordinary-draft-notice">
          {error ? (
            <Alert severity="error" onClose={() => setError("")}>
              {error}
            </Alert>
          ) : (
            <Alert severity="success" onClose={() => setMessage("")}>
              {message}
            </Alert>
          )}
        </div>
      )}

      <div className="ordinary-draft-columns">
        <div className="ordinary-draft-left">
          {mode === "edit" ? (
            <DraftEditorController
              value={body}
              onChange={setBody}
              disabled={busy}
            />
          ) : pdfUrl ? (
            <iframe
              title="Draft PDF"
              src={pdfUrl}
              className="ordinary-draft-pdf"
            />
          ) : (
            <Typography style={{ padding: 24 }}>
              Preparing PDF preview...
            </Typography>
          )}
        </div>
        <div className="ordinary-draft-right">
          <h3>Draft Details</h3>
          <DraftDetailsForm
            value={displayedDetails}
            onChange={setDetails}
            options={options}
            disabled={mode === "preview" || busy}
          />
        </div>
      </div>

      <input
        hidden
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileInput}
      />

      <Dialog
        open={compareOpen}
        onClose={discardUpload}
        maxWidth="xl"
        fullWidth
        className="ordinary-draft-compare"
      >
        <DialogTitle>Preview – Existing vs Uploaded Draft PDF</DialogTitle>
        <DialogContent dividers>
          <div className="ordinary-draft-compare-grid">
            <div>
              <h4>Existing Document (Before Sign)</h4>
              {originalUrl && (
                <iframe title="Before signature" src={originalUrl} />
              )}
            </div>
            <div>
              <h4>Newly Uploaded Document (After Sign)</h4>
              {uploadUrl && <iframe title="After signature" src={uploadUrl} />}
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <Button color="error" variant="outlined" onClick={discardUpload}>
            Discard
          </Button>
          <Button
            color="success"
            variant="contained"
            disabled={busy || !hasUpload}
            onClick={() => void confirmSignedPdf()}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
}

/** Put this in the existing TOC dropdown's "Draft List" branch. */
export function OrdinaryDraftList({ fileId, onOpen }) {
  const { records, selected, expanded, error, toggleExpanded } =
    useOrdinaryDraftList({ fileId });

  const columns = [
    {
      id: "draftNo",
      header: "Draft No.",
      render: (row) => (
        <Button size="small" onClick={() => onOpen(row.id)}>
          {row.draftNo}
        </Button>
      ),
      sortValue: (row) => row.draftNo,
    },
    {
      id: "nature",
      header: "Draft Nature",
      render: (row) => getActiveVersion(row).details.nature,
      searchValue: (row) => getActiveVersion(row).details.nature,
    },
    {
      id: "subject",
      header: "Subject",
      render: (row) => getActiveVersion(row).details.subject,
      sortValue: (row) => getActiveVersion(row).details.subject,
    },
    {
      id: "status",
      header: "Status",
      render: (row) => {
        const status = normalizeDraftStatus(row);
        return (
          <Chip size="small" label={status} color={getStatusColor(status)} />
        );
      },
      searchValue: (row) => normalizeDraftStatus(row),
    },
    {
      id: "createdBy",
      header: "Created By",
      render: (row) => row.createdBy,
      sortValue: (row) => row.createdBy,
    },
    {
      id: "createdOn",
      header: "Created On",
      render: (row) => formatDraftDate(row.createdAt),
      sortValue: (row) => row.createdAt,
    },
    {
      id: "action",
      header: "Action",
      render: (row) => (
        <Button
          size="small"
          variant="outlined"
          onClick={() => toggleExpanded(row.id)}
        >
          {expanded === row.id ? "Hide" : "Versions"}
        </Button>
      ),
    },
  ];

  const versionColumns = [
    {
      id: "draftNo",
      header: "Draft No.",
      render: () => selected?.draftNo ?? "—",
    },
    {
      id: "version",
      header: "Version",
      render: (row) => `Version ${row.number}`,
      sortValue: (row) => row.number,
    },
    { id: "createdBy", header: "Created By", render: (row) => row.createdBy },
    {
      id: "createdOn",
      header: "Created On",
      render: (row) => formatDraftDate(row.createdAt),
      sortValue: (row) => row.createdAt,
    },
    {
      id: "status",
      header: "Status",
      render: (row) => (
        <Chip
          size="small"
          label={row.status.toUpperCase()}
          color={row.status === "signed" ? "success" : "default"}
        />
      ),
    },
  ];

  return (
    <div className="ordinary-draft-list">
      <div className="ordinary-draft-list-title">
        <strong>Draft List</strong>
        <span>{records.length} draft(s)</span>
      </div>
      {error && <Alert severity="error">{error}</Alert>}
      <DataTableController
        rows={records}
        columns={columns}
        getRowId={(row) => row.id}
        enableGridView={false}
        initialPageSize={10}
        emptyMessage={HINTS.DRAFT.LIST_EMPTY}
      />
      {selected && (
        <Box style={{ marginTop: 16 }}>
          <Typography variant="subtitle2" style={{ marginBottom: 8 }}>
            Version List — {selected.draftNo}
          </Typography>
          <DataTableController
            rows={selected.versions}
            columns={versionColumns}
            getRowId={(row) => row.number}
            enableGridView={false}
            enableSearch={false}
            initialPageSize={10}
            emptyMessage={HINTS.DRAFT.LIST_EMPTY}
          />
        </Box>
      )}
    </div>
  );
}
