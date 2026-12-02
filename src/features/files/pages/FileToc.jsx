import DataTableController from "../../../components/common/DataTableController/DataTableController";
import { HINTS } from "../../../constants/messages";
import "./css/FileToc.css";
export const demoTocReceipts = [{ id: "toc-receipt-332", receiptNo: "R00000000000000332", subject: "123333", marked: "208/2026/DTE-GEN", attachedBy: "ANIL KUMAR KAMBOJ", attachedOn: "21/10/2026 12:03 pm", issuedOn: "21/10/2026 12:03 pm", pages: 1, remarks: "Test", pdfUrl: "/documents/sample-receipt.pdf" }];
// 1826 START
export default function FileToc({ rows, onOpenPdf }) {
  const columns = [
    { id: "receiptNo", header: "No.", sortValue: r => r.receiptNo, searchValue: r => r.receiptNo, render: r => <button type="button" className="file-toc-receipt-link" title={`Open PDF for ${r.receiptNo}`} onClick={() => onOpenPdf(r)}>{r.receiptNo}</button> },
    ...["subject", "marked", "attachedBy", "attachedOn", "issuedOn", "pages", "remarks"].map(key => ({ id: key, header: ({ subject: "Subject", marked: "Marked", attachedBy: "Attached By", attachedOn: "Attached On", issuedOn: "Issued On", pages: "Pages", remarks: "Remarks" })[key], sortValue: (r) => r[key], searchValue: (r) => r[key], render: (r) => r[key] }))
  ];
  return <div className="file-toc" data-component="file-toc"><DataTableController rows={rows} columns={columns} getRowId={r => r.id} enableSearch initialPageSize={10} emptyMessage={HINTS.FILE_VIEW.TOC_EMPTY} /></div>;
}
// 1826 END
