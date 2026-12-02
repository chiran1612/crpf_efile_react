import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { HINTS } from "../../../constants/messages";
import DataTableController from "../../../components/common/DataTableController/DataTableController";
import "./css/FileRightPanels.css";
export const demoDraftOrders = [
  { id: "draft-514-2", orderNo: "2/2026/F00000000000000514", subject: "Test2222", status: "DFA", approvedBy: "—", updatedOn: "29/09/2026 11:04 am", body: "Education Qualification Detail" },
  { id: "draft-514-1", orderNo: "1/2026/F00000000000000514", subject: "Test", status: "DFA", approvedBy: "—", updatedOn: "29/09/2026 11:02 am", body: "Education Qualification Detail" }
];
export const demoLinkedFiles = [{ id: "link-520", nature: "D", compNo: "435", fileNo: "F00000000000000520", subject: "Nomination", linkedBy: "ANIL KUMAR KAMBOJ", linkedOn: "21/10/2026 12:04 pm", remarks: "Test" }];
const plain = (id, header) => ({ id, header, sortValue: row => String(row[id] ?? ""), searchValue: row => String(row[id] ?? ""), render: row => String(row[id] ?? "—") });
export function DataFormList({ rows, onOpen, onDelete }) {
  const { t } = useAppTranslation();
  const columns = [
    { id: "orderNo", header: "Draft Order No.", sortValue: r => r.orderNo, searchValue: r => r.orderNo, render: r => <button type="button" className="file-right-link" onClick={() => onOpen(r)}>{r.orderNo}</button> },
    plain("subject", "Subject"), plain("status", "Status"), plain("approvedBy", "Approved By"), plain("updatedOn", "Last Updated On"),
    { id: "action", header: "Action", render: r => <button type="button" className="file-right-delete" onClick={() => onDelete(r)}>{t("efile.btn.delete")}</button> }
  ];
  return <DataTableController rows={rows} columns={columns} getRowId={r => r.id} selectionMode="single" emptyMessage={HINTS.FILE_VIEW.DATA_FORM_LIST_EMPTY} />;
}
export function LinkedFiles({ rows, onOpen, onUnlink }) {
  const { t } = useAppTranslation();
  const columns = [plain("nature", "Nature"), plain("compNo", "Comp. No."), { id: "fileNo", header: "File No.", sortValue: r => r.fileNo, searchValue: r => r.fileNo, render: r => <button type="button" className="file-right-link" onClick={() => onOpen(r)}>{r.fileNo}</button> }, plain("subject", "Subject"), plain("linkedBy", "Linked By"), plain("linkedOn", "Linked On"), plain("remarks", "Remarks"), { id: "action", header: "Action", render: r => <button type="button" className="file-right-delete" onClick={() => onUnlink(r)}>{t("ui.unlink")}</button> }];
  return <DataTableController rows={rows} columns={columns} getRowId={r => r.id} selectionMode="single" emptyMessage={HINTS.FILE_VIEW.LINKED_FILES_EMPTY} />;
}
export function AllMergedPdfs({ pdfs, onOpen }) {
  const { t } = useAppTranslation();
  return <div className="file-right-pdf-list" data-component="all-merged-pdfs"><div className="file-right-section-intro">{t("ui.available_pdf_attachments")} <span>{pdfs.length} document(s)</span></div>{pdfs.map(pdf => <button key={pdf.id} type="button" onClick={() => onOpen(pdf)} title={`Open ${pdf.label}`}><span className="file-right-pdf-icon">{t("ui.pdf")}</span><span><strong>{pdf.label}</strong><small>{t("ui.view_document_in_the_right_side_pdf_viewer")}</small></span><span aria-hidden="true">↗</span></button>)}</div>;
}
export function ReferencesPanel({ rows, onOpen }) {
  const { t } = useAppTranslation();
  return <div className="file-right-reference-list" data-component="references-list">{rows.length ? rows.map((row, index) => <button key={row.id} type="button" onClick={() => onOpen(row)}><span className="file-right-ref-count">{index + 1}</span><span><strong>{row.label}</strong><small>{row.kind === "pdf" ? "PDF reference" : "Note reference"}</small></span><span>{t("ui.open")}</span></button>) : <div className="file-right-empty">{t("ui.no_references_attached_yet")}</div>}</div>;
}
export function PreparedList({ draft }) {
  const rows = draft ? [draft] : [];
  const columns = [plain("orderNo", "Draft Order No."), plain("subject", "Subject"), plain("status", "Status"), plain("body", "Content")];
  return <div className="file-prepared-list" data-component="prepared-list"><DataTableController rows={rows} columns={columns} getRowId={r => r.id} enableSearch={false} emptyMessage={HINTS.FILE_VIEW.PREPARED_LIST_EMPTY} /></div>;
}
export function TocPdfList({ rows, onOpen }) {
  return <AllMergedPdfs pdfs={rows.map(row => ({ id: row.id, label: row.receiptNo, url: row.pdfUrl }))} onOpen={pdf => {
    const row = rows.find(r => r.id === pdf.id); if (row)
      onOpen(row);
  }} />;
}
