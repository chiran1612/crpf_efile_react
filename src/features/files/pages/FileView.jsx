import { useEffect } from "react";
import { ERRORS, HINTS } from "../../../constants/messages";
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, Button, TextField } from "@mui/material";
import DraftPdfViewer from "./DraftPdfViewer";
import OrderPdfViewer from "./OrderPdfViewer";
import { OrdinaryDraftWorkspace, OrdinaryDraftList } from "../components/draft/OrdinaryDraftController";
import FileToc, { demoTocReceipts } from "./FileToc";
import { AllMergedPdfs, DataFormList, LinkedFiles, PreparedList, ReferencesPanel, demoDraftOrders } from "./FileRightPanels";
import NoteEditorController from "../../../components/common/NoteEditorController/NoteEditorController";
import { FileViewHeader } from "./FileViewHeader";
import { FileViewModal } from "./FileViewModal";
import OrderDetailsPanel from "../components/OrderDetailsPanel";
import DataFormOrdersTable from "../components/DataFormOrdersTable";
import PreparedOrderTable from "../components/PreparedOrderTable";
import AttachReceiptsModal from "../components/AttachReceiptsModal";
import { FileDetailsSection, FileMovementSection, FileLinkDialog, FileParkDialog } from "./FileViewWorkflowPanels";
import { useFileView } from "../hooks/useFileView";
import {useDataFormDetails} from "../hooks/useDataFormDetails"
import { actionLabels, safeHtml } from "../services/fileViewService";
import CloseFileDialog from "../components/CloseFileDialog";
import ReopenFileDialog from "../components/ReopenFileDialog";
import "./css/FileView.css";
import "./css/FileViewResizable.css";
import "./css/FileViewNotes.css";
import "./css/FileViewVisual.css";
import "./css/FileToc.css";
import "./css/FileRightPanels.css";
import "./css/FileViewWorkflowPanels.css";

export default function FileView() {
  const {
    section,
    fileId,
    resolved,
    closeSection,
    apiData,
    apiFile,
    apiSubject,
    apiDetails,
    apiFileInfo,
    apiError,
    createdFile,
    isOrdinaryFile,
    fileMovements,
    fileViewEvents,
    linkedFiles,
    parkedFile,
    isClosed,
    isParked,
    canPutInReceipt,
    receiptTargetId,
    disabledActions,
    setFileReload,
    reopenDialogOpen,
    setReopenDialogOpen,
    reopenRemarks,
    setReopenRemarks,
    reopening,
    handleReopen,
    handleConfirmReopen,
    splitRef,
    editorRef,
    leftWidth,
    setLeftWidth,
    swapped,
    setSwapped,
    resizing,
    beginResize,
    resizeWithPointer,
    endResize,
    resizeWithKeyboard,
    workspace,
    setWorkspace,
    ordinaryDraftId,
    setOrdinaryDraftId,
    ordinaryDraftRevision,
    setOrdinaryDraftRevision,
    editingId,
    noteText,
    setNoteText,
    versionIndex,
    setVersionIndex,
    dateFilter,
    setDateFilter,
    numberFilter,
    setNumberFilter,
    confirmedFromYellow,
    current,
    greenNotes,
    pendingGreen,
    visibleNotes,
    isDirty,
    latestYellow,
    greenNumber,
    startNote,
    persist,
    confirm,
    discard,
    handleBackFromWorkspace,
    references,
    referenceOpen,
    setReferenceOpen,
    referenceKind,
    setReferenceKind,
    referenceTarget,
    setReferenceTarget,
    selectedText,
    openReference,
    attachReference,
    showReference,
    preview,
    setPreview,
    previewNote,
    previewPdf,
    pdfs,
    tocCategory,
    setTocCategory,
    activeTocRows,
    recentReceipts,
    handleOpenTocPdf,
    handleTocCategoryChange,
    draftTab,
    setDraftTab,
    draftText,
    setDraftText,
    liveOrderPreview,
    setLiveOrderPreview,
    updateLiveOrderPreview,
    headerText,
    setHeaderText,
    footerText,
    setFooterText,
    selectedDraft,
    draftOrders,
    savedOrders,
    selectedOrder,
    setSelectedOrder,
    openDraftOrder,
    saveOrder,
    openSavedOrder,
    editSavedOrder,
    saveDraftContent,
    deleteSavedOrder,
    copyDraftToNote,
    removeMockDraftOrder,
    unlinkFile,
    openLinkedFile,
    activeAction,
    setActiveAction,
    workflowRemarks,
    setWorkflowRemarks,
    workflowError,
    setWorkflowError,
    workflowSubmitting,
    message,
    setMessage,
    handleFileAction,
    submitWorkflowDecision,
    openSendScreen,
  } = useFileView({ demoTocReceipts, demoDraftOrders });
    const { data: dataFormHeader } = useDataFormDetails({
    orderType: "DTYPE00150",
    orderSubType: "F",
    pdfType: "N",
  });
  useEffect(() => {
    if (dataFormHeader?.footerDesc) setFooterText(dataFormHeader.footerDesc);
  }, [dataFormHeader, setFooterText]);
  if (section === "details") {
    return (
      <div className="file-view-page" data-page="file-view-details">
        <FileDetailsSection
          file={apiDetails ?? createdFile ?? resolved.file}
          fileId={fileId}
          onBack={closeSection}
        />
      </div>
    );
  }

  if (section === "movement") {
    return (
      <div className="file-view-page" data-page="file-view-movement">
        <FileMovementSection
          fileNo={createdFile?.fileNo || resolved.file?.fileNo || fileId}
          sentBy={resolved.file?.sentBy}
          movements={fileMovements}
          events={fileViewEvents}
          onBack={closeSection}
        />
      </div>
    );
  }

  return (
    <div className="file-view-page" data-page="file-view">
      <div className="file-view-header-shell">
        {/* 18112026 START */}
        <FileViewHeader
          fileId={apiFileInfo?.fileNo || createdFile?.fileNo || resolved.file?.fileNo || fileId}
          subject={apiFileInfo?.subject || createdFile?.subject || resolved.file?.subject || ""}
          parked={isParked}
          disabledActions={disabledActions}
          fileState={apiData?.file?.state}
          isClosed={isClosed}
          canPutInReceipt={canPutInReceipt}
          onAction={handleFileAction}
        />
        {isClosed && (
          <Button
            type="button"
            onClick={handleReopen}
            className="file-view-action file-view-action-send"
            disabled={reopening}
          >
            <span className="file-view-action-icon" aria-hidden="true">
              ↶
            </span>
            <span>Reopen</span>
          </Button>
        )}
        <button
          type="button"
          className="file-view-swap-btn"
          title="Swap left and right panels"
          aria-label="Swap left and right panels"
          onClick={() => setSwapped((value) => !value)}
        >
          <span aria-hidden="true">⇄</span> Swap
        </button>
      </div>

      {apiError && (
        <Alert severity="error" sx={{ m: 1 }}>
          {ERRORS.FILE.LOAD_FILE_FAILED(apiError)}
        </Alert>
      )}

      <main
        ref={splitRef}
        className={`file-view-split file-view-resizable${swapped ? " is-swapped" : ""}${
          resizing ? " is-resizing" : ""
        }`}
        style={{ "--file-left-width": `${leftWidth}%` }}
      >
        {workspace === "draft" && isOrdinaryFile ? (
          <div className="file-view-ordinary-draft-host">
            <OrdinaryDraftWorkspace
              key={`${fileId}:${ordinaryDraftId ?? "new"}`}
              fileId={fileId}
              fileNo={createdFile?.fileNo || resolved.file?.fileNo || fileId}
              fileSubject={createdFile?.subject || resolved.file?.subject || ""}
              category={createdFile?.mainCategory}
              subCategory={createdFile?.subCategory}
              draftId={ordinaryDraftId}
              currentUser="Current Desk"
              onBack={() => {
                setWorkspace("notes");
                setOrdinaryDraftId(undefined);
                setTocCategory("Draft List");
              }}
              onChanged={() => setOrdinaryDraftRevision((value) => value + 1)}
            />
          </div>
        ) : (
          <>
            <section
              className="file-view-pane file-view-primary-pane"
              aria-label="Notes and draft workspace"
            >
              <div className="file-view-pane-heading file-note-heading">
                <div className="file-view-toolbar file-note-actions">
                  {workspace === "notes" ? (
                    <>
                      <label className="file-note-filter-field" title="Filter Green Notes by date">
                        <span>Date</span>
                        <input
                          type="date"
                          aria-label="Filter by date"
                          value={dateFilter}
                          onChange={(e) => setDateFilter(e.target.value)}
                        />
                      </label>
                      <label
                        className="file-note-filter-field file-note-number-filter"
                        title="Filter Green Notes by note number"
                      >
                        <span>Note No.</span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          aria-label="Filter by note number"
                          placeholder="All"
                          value={numberFilter}
                          onChange={(e) => setNumberFilter(e.target.value)}
                        />
                      </label>
                      {(dateFilter || numberFilter) && (
                        <button
                          type="button"
                          title="Clear filters"
                          onClick={() => {
                            setDateFilter("");
                            setNumberFilter("");
                          }}
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        className="file-view-green-btn"
                        onClick={() => startNote("green", pendingGreen ?? undefined)}
                      >
                        {pendingGreen ? "✎ Continue Green Note" : "＋ Green Note"}
                      </button>
                      <button
                        type="button"
                        className="file-view-yellow-btn"
                        onClick={() => startNote("yellow", latestYellow)}
                        title={
                          latestYellow ? "Resume saved Yellow Note draft" : "Create Yellow Note"
                        }
                      >
                        {latestYellow ? "✎ Yellow Draft" : "＋ Yellow Note"}
                      </button>
                      <button
                        type="button"
                        className="file-view-dark-btn"
                        onClick={() => {
                          //if (isOrdinaryFile) setOrdinaryDraftId(undefined);
                          if (apiData?.file?.fileType === "D")
                          {
                            setWorkspace("order");
                          }
                          else{
                            setWorkspace("draft");
                          }
                        }}
                      >
                        ＋ Draft
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        title="Back to Green Notes"
                        onClick={handleBackFromWorkspace}
                      >
                        ← Back
                      </button>
                      {workspace === "draft" ? (
                        <>
                          {selectedDraft && (
                            <span className="file-draft-context-actions">
                              <button
                                type="button"
                                title="Copy draft content to a new Green Note"
                                onClick={copyDraftToNote}
                              >
                                ✓ Copy To Note
                              </button>
                              <button
                                type="button"
                                title="Edit draft header, body and footer"
                                onClick={() => {
                                  setDraftTab("content");
                                  setMessage(
                                    HINTS.FILE_VIEW.DRAFT_EDITOR_READY
                                  );
                                }}
                              >
                                ✎ Edit
                              </button>
                            </span>
                          )}
                          <button
                            type="button"
                            className="file-view-save-btn"
                            onClick={saveDraftContent}
                          >
                            ▣ Save
                          </button>
                        </>
                      ) : (
                        <>
                          {workspace === "yellow" && current && (
                            <select
                              title="Saved versions"
                              aria-label="Saved versions"
                              value={versionIndex}
                              onChange={(e) => {
                                const i = Number(e.target.value);
                                setVersionIndex(i);
                                setNoteText(current.versions[i] ?? "");
                              }}
                            >
                              {current.versions.map((_, i) => (
                                <option value={i} key={i}>
                                  Version {i + 1}
                                </option>
                              ))}
                            </select>
                          )}
                          {current && workspace === "yellow" && (
                            <button
                              type="button"
                              className="file-note-confirm"
                              title="Confirm Yellow Note and open Green Editor"
                              onClick={confirm}
                            >
                              ✓ Confirm
                            </button>
                          )}
                          {current && (
                            <button
                              type="button"
                              className="file-view-green-btn"
                              title="Attach reference to selected text"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={openReference}
                            >
                              ↗ Reference
                            </button>
                          )}
                          {(!current ||
                            isDirty ||
                            (workspace === "green" && confirmedFromYellow)) && (
                            <button
                              type="button"
                              className="file-view-save-btn"
                              title="Save current note"
                              onClick={() => persist(workspace)}
                            >
                              ▣ Save
                            </button>
                          )}
                          {current && (
                            <button
                              type="button"
                              className="file-note-discard"
                              title="Discard note"
                              onClick={discard}
                            >
                              ✕ Discard
                            </button>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>

              {message && (
                <div className="file-note-message" role="status">
                  {message}
                  <button
                    type="button"
                    aria-label="Dismiss message"
                    onClick={() => setMessage("")}
                  >
                    ×
                  </button>
                </div>
              )}

              <div
                className={`file-view-scroll ${
                  workspace === "draft" ? "file-view-scroll-draft" : ""
                }`}
              >
                {workspace === "notes" && (
                  <div className="file-view-note-list">
                    {visibleNotes.length ? (
                      visibleNotes.map((note) => (
                        <article className="file-view-note file-view-note-green" key={note.id}>
                          <div className="file-note-card-top">
                            <b>Green Note {greenNumber(note)}</b>
                            <span>
                              Version {note.versions.length} ·{" "}
                              {note.legacyFinalized ? "Legacy · Read only" : "Sent · Read only"}
                            </span>
                          </div>
                          <div
                            className="file-view-saved-note-content"
                            onClick={showReference}
                            dangerouslySetInnerHTML={{ __html: safeHtml(note.content) }}
                          />
                          <div className="file-note-card-bottom">
                            <small>
                              {note.sentAt
                                ? `Sent: ${new Date(note.sentAt).toLocaleString()}`
                                : `Updated: ${note.updatedAt}`}
                            </small>
                            <span style={{ fontSize: 12, fontWeight: 600, color: "#55758b" }}>
                              🔒 Finalized
                            </span>
                          </div>
                        </article>
                      ))
                    ) : (
                      <div className="file-view-empty">
                        {pendingGreen
                          ? HINTS.FILE_VIEW.GREEN_NOTE_PENDING_EMPTY
                          : HINTS.FILE_VIEW.NO_MATCHING_GREEN_NOTES}
                      </div>
                    )}
                  </div>
                )}

                {workspace === "green" && current && !current.sent && (
                  <div
                    role="status"
                    style={{
                      padding: "9px 12px",
                      background: "#fff5da",
                      color: "#815600",
                      borderBottom: "1px solid #f3d999",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {HINTS.FILE_VIEW.GREEN_NOTE_SAVED_BANNER}
                  </div>
                )}

                {workspace === "yellow" && pendingGreen && (
                  <div
                    role="status"
                    style={{
                      padding: "9px 12px",
                      background: "#fff5da",
                      color: "#815600",
                      borderBottom: "1px solid #f3d999",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {HINTS.FILE_VIEW.YELLOW_NOTE_PENDING_GREEN_BANNER}
                  </div>
                )}

                {(workspace === "green" || workspace === "yellow") && (
                  <div
                    className={`file-view-editor file-view-editor-${workspace}`}
                    data-component={`${workspace}-note-editor`}
                  >
                    <NoteEditorController
                      key={`${editingId ?? "new"}-${workspace}-${versionIndex}`}
                      ref={editorRef}
                      variant={workspace}
                      value={noteText}
                      onChange={setNoteText}
                      height="calc(100dvh - 295px)"
                    />
                  </div>
                )}
                  {workspace === "draft" && apiData?.file?.fileType === "E" && (
                  <DraftPdfViewer
                    fileId={fileId}
                    subject={createdFile?.subject ?? selectedDraft?.subject ?? "Draft"}
                    headerText={[liveOrderPreview, headerText].filter(Boolean).join("\n\n")}
                    bodyText={draftText}
                    footerText={footerText}
                    onBodyChange={setDraftText}
                  />
                )}
                {workspace === "order" && apiData?.file?.fileType === "D" && (
                  <OrderPdfViewer
                    fileId={fileId}
                    subject={dataFormHeader?.orderDesc ?? "Order"}
                    headerText={[dataFormHeader?.headerDesc, headerText].filter(Boolean).join("\n\n")}
                    bodyText={draftText}
                    footerText={dataFormHeader?.footerDesc}
                    onBodyChange={setDraftText}
                  />
                )}
              </div>
            </section>

            <div
              className="file-view-resize-handle"
              role="separator"
              aria-label="Resize left and right panels"
              aria-orientation="vertical"
              aria-valuemin={25}
              aria-valuemax={75}
              aria-valuenow={Math.round(leftWidth)}
              tabIndex={0}
              title="Drag to resize · Double-click to reset · Arrow keys to adjust"
              onPointerDown={beginResize}
              onPointerMove={resizeWithPointer}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              onDoubleClick={() => setLeftWidth(50)}
              onKeyDown={resizeWithKeyboard}
            >
              <span className="file-view-grip" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>

            <section
              className="file-view-pane file-view-secondary-pane"
              aria-label="Correspondence and draft details"
            >
              <div className="file-view-pane-heading file-note-right-heading">
                <strong>
                  {workspace === "draft" ? "Draft Details" : "Table of Correspondences (TOC)"}
                </strong>
                {preview ? (
                  <button
                    type="button"
                    title="Return to selected correspondence view"
                    onClick={() => setPreview(null)}
                  >
                    ← Back to {tocCategory === "All" ? "All Merged PDFs" : tocCategory}
                  </button>
                ) : workspace !== "draft" ? (
                  <select
                    className="file-note-toc-select"
                    aria-label="Correspondence category"
                    title="Choose correspondence view"
                    value={tocCategory}
                    onChange={(e) => handleTocCategoryChange(e.target.value)}
                  >
                    <option value="TOC">TOC</option>
                    <option value="Recent">Recent</option>
                    <option value="All">All</option>
                    <option value="Previous Notes">Previous Notes</option>
                    {isOrdinaryFile ? (
                      <option value="Draft List">Draft List</option>
                    ) : (
                      <option value="Data Form List">Data Form List</option>
                    )}
                    <option value="References">References</option>
                    <option value="Linked Files">Linked Files</option>
                  </select>
                ) : null}
              </div>

              <div className="file-view-scroll">
                {preview?.kind === "note" ? (
                  previewNote ? (
                    <div className={`file-note-preview file-note-preview-${previewNote.type}`}>
                      <b>
                        {previewNote.type === "green"
                          ? `Green Note ${greenNumber(previewNote)}`
                          : "Yellow Draft"}{" "}
                        · Version {previewNote.versions.length}
                      </b>
                      <div
                        onClick={showReference}
                        dangerouslySetInnerHTML={{ __html: safeHtml(previewNote.content) }}
                      />
                      <small>{previewNote.updatedAt}</small>
                    </div>
                  ) : (
                    <div className="file-view-empty">{HINTS.FILE_VIEW.REFERENCED_NOTE_UNAVAILABLE}</div>
                  )
                ) : preview?.kind === "pdf" ? (
                  previewPdf ? (
                    <div className="file-toc-pdf-view">
                      <div className="file-toc-pdf-toolbar">
                        <strong>{previewPdf.label}</strong>
                        <a
                          href={previewPdf.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open PDF in new tab"
                        >
                          ↗ Open PDF
                        </a>
                      </div>
                      <iframe
                        className="file-toc-pdf-frame"
                        title={previewPdf.label}
                        src={`${previewPdf.url}#toolbar=1&navpanes=1`}
                      />
                    </div>
                  ) : (
                    <div className="file-view-empty">{HINTS.FILE_VIEW.PDF_UNAVAILABLE}</div>
                  )
                ) : workspace === "order" ? (
                  <div className="file-view-draft-details">
                    <div className="file-view-tabs" role="tablist" aria-label="Draft details">
                      {[
                        ["order", "Order Details"],
                        ["prepared", "Prepared List"],
                        ["content", "A Content"],
                        ["copy", "Copy To"],
                      ].map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          role="tab"
                          aria-selected={draftTab === value}
                          className={draftTab === value ? "active" : ""}
                          onClick={() => setDraftTab(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {draftTab === "order" && (
                      <OrderDetailsPanel
                        file={apiData?.file}
                        orders={savedOrders}
                        editingOrder={selectedOrder}
                        onSave={saveOrder}
                        onPreviewChange={updateLiveOrderPreview}
                        onCancelEdit={() => {
                          setSelectedOrder(null);
                          setLiveOrderPreview("");
                        }}
                      />
                    )}
                    {draftTab === "prepared" &&
                      (createdFile ? (
                        <PreparedOrderTable
                          orders={savedOrders}
                          order={selectedOrder}
                          onOpen={openSavedOrder}
                          onEdit={editSavedOrder}
                        />
                      ) : (
                        <PreparedList draft={selectedDraft} />
                      ))}
                    {draftTab === "content" && (
                      <div className="file-view-content-editors">
                        <label htmlFor="draft-header">A Header Content</label>
                        <textarea
                          id="draft-header"
                          value={headerText}
                          onChange={(e) => setHeaderText(e.target.value)}
                          placeholder={HINTS.FILE_VIEW.DRAFT_HEADER_PLACEHOLDER}
                        />
                        <label htmlFor="draft-footer">A Footer Content</label>
                        <textarea
                          id="draft-footer"
                          value={footerText}
                          onChange={(e) => setFooterText(e.target.value)}
                          placeholder={HINTS.FILE_VIEW.DRAFT_FOOTER_PLACEHOLDER}
                        />
                        <p>{HINTS.FILE_VIEW.DRAFT_PREVIEW_CHANGES_HINT}</p>
                      </div>
                    )}
                    {draftTab === "copy" && (
                      <div className="file-view-placeholder">
                        <h3>Copy To</h3>
                        <p>
                          {HINTS.FILE_VIEW.COPY_TO_PENDING_HINT}
                        </p>
                      </div>
                    )}
                  </div>
                ) : //for Dataform
                workspace === "order" ? (
                  <div className="file-view-draft-details">
                    <div className="file-view-tabs" role="tablist" aria-label="Draft details">
                      {[
                        ["order", "Order Details"],
                        ["prepared", "Prepared List"],
                        ["content", "A Content"],
                        ["copy", "Copy To"],
                      ].map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          role="tab"
                          aria-selected={draftTab === value}
                          className={draftTab === value ? "active" : ""}
                          onClick={() => setDraftTab(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {draftTab === "order" && (
                      <OrderDetailsPanel
                        file={createdFile}
                        orders={savedOrders}
                        editingOrder={selectedOrder}
                        onSave={saveOrder}
                        onPreviewChange={updateLiveOrderPreview}
                        onCancelEdit={() => {
                          setSelectedOrder(null);
                          setLiveOrderPreview("");
                        }}
                      />
                    )}
                    {draftTab === "prepared" &&
                      (createdFile ? (
                        <PreparedOrderTable
                          orders={savedOrders}
                          order={selectedOrder}
                          onOpen={openSavedOrder}
                          onEdit={editSavedOrder}
                        />
                      ) : (
                        <PreparedList draft={selectedDraft} />
                      ))}
                    {draftTab === "content" && (
                      <div className="file-view-content-editors">
                        <label htmlFor="draft-header">A Header Content</label>
                        <textarea
                          id="draft-header"
                          value={headerText}
                          onChange={(e) => setHeaderText(e.target.value)}
                          placeholder={HINTS.FILE_VIEW.DRAFT_HEADER_PLACEHOLDER}
                        />
                        <label htmlFor="draft-footer">A Footer Content</label>
                        <textarea
                          id="draft-footer"
                          value={footerText}
                          onChange={(e) => setFooterText(e.target.value)}
                          placeholder={HINTS.FILE_VIEW.DRAFT_FOOTER_PLACEHOLDER}
                        />
                        <p>{HINTS.FILE_VIEW.DRAFT_PREVIEW_CHANGES_HINT}</p>
                      </div>
                    )}
                    {draftTab === "copy" && (
                      <div className="file-view-placeholder">
                        <h3>Copy To</h3>
                        <p>
                          {HINTS.FILE_VIEW.COPY_TO_PENDING_HINT}
                        </p>
                      </div>
                    )}
                  </div>
                ) :
                /* 18112026 START */
                tocCategory === "TOC" ? (
                  <FileToc rows={activeTocRows} onOpenPdf={handleOpenTocPdf} />
                ) : tocCategory === "Recent" ? (
                  <FileToc rows={recentReceipts} onOpenPdf={handleOpenTocPdf} />
                ) : /* 18112026 END */
                tocCategory === "All" ? (
                  <AllMergedPdfs
                    pdfs={pdfs}
                    onOpen={(pdf) => setPreview({ kind: "pdf", target: pdf.id })}
                  />
                ) : tocCategory === "Previous Notes" ? (
                  <div className="file-note-previous-list">
                    {greenNotes.length ? (
                      greenNotes.map((note) => (
                        <article
                          key={note.id}
                          className="file-note-preview file-note-preview-green"
                        >
                          <b>
                            Green Note {greenNumber(note)} · Version {note.versions.length}
                          </b>
                          <div
                            onClick={showReference}
                            dangerouslySetInnerHTML={{ __html: safeHtml(note.content) }}
                          />
                          <small>Updated: {note.updatedAt}</small>
                        </article>
                      ))
                    ) : (
                      <div className="file-view-empty">{HINTS.FILE_VIEW.PREVIOUS_GREEN_NOTES_EMPTY}</div>
                    )}
                  </div>
                ) : tocCategory === "Draft List" && isOrdinaryFile ? (
                  <OrdinaryDraftList
                    key={`${fileId}:${ordinaryDraftRevision}`}
                    fileId={fileId}
                    onOpen={(draftId) => {
                      setOrdinaryDraftId(draftId);
                      setPreview(null);
                      setWorkspace("draft");
                    }}
                  />
                ) : tocCategory === "Data Form List" ? (
                  createdFile ? (
                    <DataFormOrdersTable
                      rows={savedOrders}
                      onOpen={openSavedOrder}
                      onEdit={editSavedOrder}
                      onDelete={deleteSavedOrder}
                    />
                  ) : (
                    <DataFormList
                      rows={draftOrders}
                      onOpen={openDraftOrder}
                      onDelete={removeMockDraftOrder}
                    />
                  )
                ) : tocCategory === "References" ? (
                  <ReferencesPanel
                    rows={references}
                    onOpen={(row) => setPreview({ kind: row.kind, target: row.target })}
                  />
                ) : tocCategory === "Linked Files" ? (
                  <LinkedFiles
                    rows={linkedFiles}
                    onOpen={openLinkedFile}
                    onUnlink={unlinkFile}
                  />
                ) : (
                  <div className="file-view-empty">{HINTS.FILE_VIEW.NO_RECORDS_AVAILABLE}</div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <ReopenFileDialog open={reopenDialogOpen}
        selectedFile={{
          computerNumber: apiFile?.computerNumber,
          fileNumber: apiFile?.fileNumber,
          subject: apiSubject
        }}
  onClose={() => setReopenDialogOpen(false)}
  onConfirm={handleConfirmReopen}
  isSubmitting={reopening}
/>

      <Dialog
        open={referenceOpen}
        onClose={() => setReferenceOpen(false)}
        fullWidth
        maxWidth="sm"
        className="file-reference-dialog"
      >
        <DialogTitle>
          Select Reference{" "}
          {selectedText && (
            <small>
              “{selectedText.slice(0, 65)}
              {selectedText.length > 65 ? "…" : ""}”
            </small>
          )}
        </DialogTitle>
        <DialogContent dividers>
          <p>{HINTS.FILE_VIEW.SELECT_REFERENCE_HINT}</p>
          <div className="file-reference-radio">
            <label>
              <input
                type="radio"
                name="reference-kind"
                checked={referenceKind === "note"}
                onChange={() => {
                  setReferenceKind("note");
                  setReferenceTarget("");
                }}
              />{" "}
              Note
            </label>
            <label>
              <input
                type="radio"
                name="reference-kind"
                checked={referenceKind === "pdf"}
                onChange={() => {
                  setReferenceKind("pdf");
                  setReferenceTarget("");
                }}
              />{" "}
              PDF
            </label>
          </div>
          <label className="file-reference-select-label" htmlFor="reference-target">
            Select {referenceKind === "note" ? "Note" : "PDF"}
          </label>
          <select
            id="reference-target"
            className="file-reference-select"
            value={referenceTarget}
            onChange={(e) => setReferenceTarget(e.target.value)}
          >
            <option value="">--Select {referenceKind === "note" ? "Note" : "PDF"}--</option>
            {referenceKind === "note"
              ? greenNotes
                  .filter((note) => note.id !== editingId)
                  .map((note) => (
                    <option key={note.id} value={note.id}>
                      Green Note {greenNumber(note)} · Version {note.versions.length}
                    </option>
                  ))
              : pdfs.map((pdf) => (
                  <option key={pdf.id} value={pdf.id}>
                    {pdf.label}
                  </option>
                ))}
          </select>
          {referenceKind === "note" && !greenNotes.some((note) => note.id !== editingId) && (
            <p className="file-reference-hint">{HINTS.FILE_VIEW.SAVE_ANOTHER_NOTE_REF_HINT}</p>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReferenceOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!referenceTarget}
            onMouseDown={(e) => e.preventDefault()}
            onClick={attachReference}
          >
            Attach Reference
          </Button>
        </DialogActions>
      </Dialog>

      {/* File View already has a target. Pass its encrypted route ID and display number to the same dialog used by the lists. */}
      <AttachReceiptsModal
        open={canPutInReceipt && activeAction === "putInReceipt"}
        targetFile={{
          encryptedDocumentId: receiptTargetId,
          fileNo: apiFile?.fileNumber || apiFileInfo?.fileNo || createdFile?.fileNo || resolved.file?.fileNo,
        }}
        onClose={() => setActiveAction(null)}
        onAttached={(count) => {
          setActiveAction(null);
          setMessage(HINTS.FILE_VIEW.ATTACHMENTS_LINKED_SUCCESS(count));
        }}
      />

      <FileLinkDialog
        open={activeAction === "linkFile"}
        fileId={fileId}
        onClose={() => setActiveAction(null)}
        onLinked={(count) => {
          setActiveAction(null);
          setTocCategory("Linked Files");
          setMessage(HINTS.FILE_VIEW.LINK_FILES_SUCCESS(count));
        }}
      />

      <FileParkDialog
        open={activeAction === "park"}
        documentId={apiFile?.fileId}
        encryptedDocumentId={fileId}
        fileNo={createdFile?.fileNo || apiFile?.fileNumber || fileId}
        subject={createdFile?.subject || apiSubject || resolved.file?.subject || "—"}
        compNo={resolved.file?.compNo ?? apiFile?.computerNumber}
        parked={isParked ? parkedFile ?? { dueDate: "—", remarks: "—" } : null}
        onClose={() => setActiveAction(null)}
        onChanged={(notice) => {
          setActiveAction(null);
          setMessage(notice);
          setFileReload((v) => v + 1);
        }}
      />


{/* SEND BACK DIALOG ONLY */}
<Dialog
  open={activeAction === "sendBack"}
  onClose={() => {
    if (!workflowSubmitting) {
      setActiveAction(null);
    }
  }}
  fullWidth
  maxWidth="sm"
  aria-labelledby="file-workflow-decision-title"
>
  <DialogTitle
    id="file-workflow-decision-title"
    sx={{
      background: "#0877c9",
      color: "white",
      fontWeight: 700,
      fontSize: 16,
    }}
  >
    Send Back File
  </DialogTitle>

  <DialogContent dividers sx={{ pt: "18px !important" }}>
    <p style={{ margin: "0 0 14px", fontSize: 13 }}>
      {HINTS.FILE_VIEW.SEND_BACK_DESCRIPTION}
    </p>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
        gap: 12,
        padding: 13,
        borderRadius: 7,
        border: "1px solid #d7e3ef",
        background: "#f5f9fe",
        marginBottom: 16,
        color: "#213d5c",
      }}
    >
      <div>
        <small style={{ color: "#6883a1" }}>File No.</small>
        <div style={{ fontSize: 13, fontWeight: 650 }}>
          {createdFile?.fileNo || resolved.file?.fileNo || fileId}
        </div>
      </div>

      <div>
        <small style={{ color: "#6883a1" }}>Send Back To</small>
        <div style={{ fontSize: 13, fontWeight: 650 }}>
          {resolved.inbox?.sentBy || "—"}
        </div>
      </div>
    </div>

    <TextField
      label="Remarks"
      required
      multiline
      minRows={3}
      fullWidth
      value={workflowRemarks}
      onChange={(event) => {
        setWorkflowRemarks(event.target.value.slice(0, 1000));
        setWorkflowError("");
      }}
      placeholder={HINTS.FILE_VIEW.SEND_BACK_REMARKS_PLACEHOLDER}
      helperText={HINTS.COMMON.CHARS_LEFT(1000 - workflowRemarks.length)}
    />

    {workflowError && (
      <Alert severity="error" sx={{ mt: 1.5 }}>
        {workflowError}
      </Alert>
    )}
  </DialogContent>

  <DialogActions sx={{ px: 2, py: 1.5, gap: 1 }}>
    <Button
      variant="outlined"
      disabled={workflowSubmitting}
      onClick={() => setActiveAction(null)}
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      color="primary"
      disabled={workflowSubmitting || !workflowRemarks.trim()}
      onClick={submitWorkflowDecision}
    >
      {workflowSubmitting ? "Saving..." : "Confirm Send Back"}
    </Button>
  </DialogActions>
</Dialog>

{/* GLOBAL CLOSE FILE DIALOG */}
<CloseFileDialog
  open={activeAction === "close"}
  selectedFiles={[
    {
      id: fileId,
      encryptedDocumentId: fileId,
      documentId: fileId,

      computerNumber:
        apiFile?.computerNumber ||
        resolved.file?.compNo ||
        "—",

      fileNo:
        apiFileInfo?.fileNo ||
        createdFile?.fileNo ||
        resolved.file?.fileNo ||
        fileId,

      subject:
        apiFileInfo?.subject ||
        apiSubject ||
        createdFile?.subject ||
        resolved.file?.subject ||
        "—",
    },
  ]}
  onClose={() => {
    if (!workflowSubmitting) {
      setActiveAction(null);
      setWorkflowError("");
    }
  }}
  onConfirm={submitWorkflowDecision}
  isSubmitting={workflowSubmitting}
  errorMessage={workflowError}
/>


      <FileViewModal
        open={
          activeAction !== null &&
          !["putInReceipt", "linkFile", "park", "details", "movement", "sendBack", "close"].includes(
            activeAction
          )
        }
        title={activeAction ? actionLabels[activeAction] : ""}
        onClose={() => setActiveAction(null)}
      >
        {activeAction === "send" ? (
          <>
            <p>
              {HINTS.FILE_VIEW.SEND_FILE_WORKFLOW_HINT(createdFile?.fileNo || fileId)}
            </p>
            <p>{HINTS.FILE_VIEW.SEND_FILE_WITH_NOTE_PROMPT}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "flex-end" }}>
              <Button onClick={() => setActiveAction(null)}>Cancel</Button>
              <Button
                variant="outlined"
                disabled={!!pendingGreen}
                onClick={() => openSendScreen(false)}
              >
                Without Note
              </Button>
              <Button
                variant="contained"
                color="success"
                disabled={!pendingGreen && !greenNotes.length}
                onClick={() => openSendScreen(true)}
              >
                With Green Note
              </Button>
            </div>
            {pendingGreen && (
              <p>
                {HINTS.FILE_VIEW.SEND_PENDING_GREEN_HINT}
              </p>
            )}
            {!pendingGreen && !greenNotes.length && (
              <p>{HINTS.FILE_VIEW.SEND_NO_GREEN_NOTE_HINT}</p>
            )}
          </>
        ) : (
          <p>{HINTS.FILE_VIEW.ACTION_NOT_CONNECTED_HINT}</p>
        )}
      </FileViewModal>
    </div>
  );
}