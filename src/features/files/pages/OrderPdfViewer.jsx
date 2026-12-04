import { useAppTranslation } from "../../../hooks/useAppTranslation";
import { HINTS } from "../../../constants/messages";
import { useRef, useState } from "react";
import { AlignLeft, ChevronLeft, ChevronRight, Download, FileText, Maximize2, Menu, Minus, MoreVertical, Plus, Printer, Search } from "lucide-react";
import "./css/OrderPdfViewer.css";
import "../components/dataform/TableLayout";
import {useDataFormDetails} from "../hooks/useDataFormDetails";
import { TableLayout } from "../components/dataform/TableLayout";
import { TableLayoutVertical } from "../components/dataform/TableLayoutVertical";
export default function OrderPdfViewer({ fileId, dataFormId, subject = "CEA / HOSTEL SUBSIDY", headerText, bodyText, footerText, onBodyChange, }) {
    const { t } = useAppTranslation();
    const [zoom, setZoom] = useState(100);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [showOutline, setShowOutline] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const viewerRef = useRef(null);
    // Fetches the form definition for this order type
  const { data: dataFormHeader, dataFormPdfFields, dataFormFields  } = useDataFormDetails({
    orderType: dataFormId,
    orderSubType: "F",
    pdfType: "N",
  });
  const pdfFields = dataFormPdfFields ?? [];
  const dataFormField = dataFormFields ?? [];
  //console.log("pdfFields",pdfFields);
  //console.log("dataFormField",dataFormField);
  //const pdfFields = dataFormHeader?.pdfFields ?? [];
  // Header labels from the PdfHeaderGrid section
  //const pdfHeaderFields =
    pdfFields.find((section) => section.component === "PdfHeaderGrid")?.children ?? [];
  // The draft preview maps PdfTable columns. Movement uses PdfMovementTable.
  const pdfTableColumns = (
    pdfFields.find((section) => section.component === "PdfTable")?.children ?? []
  ).map((col) => ({ key: col.fieldId, header: col.label }));
  // Display the column layout with placeholder cells until prepared order values are bound.
  const pdfTableRows = [
    {
      id: 1,
      ...Object.fromEntries(pdfTableColumns.map((col) => [col.key, "-"])),
    },
  ];
    const zoomIn = () => setZoom((value) => Math.min(150, value + 10));
    const zoomOut = () => setZoom((value) => Math.max(60, value - 10));
    const printDraft = () => {
        window.print();
    };
    const fullscreen = () => {
        const element = viewerRef.current;
        if (!element)
            return;
        if (document.fullscreenElement) {
            void document.exitFullscreen();
        }
        else {
            void element.requestFullscreen?.();
        }
    };
    const scrollToPage = () => {
        viewerRef.current
            ?.querySelector(".draft-pdf-paper")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    //for data form table-
    const testColumns = [
  { key: "srNo", header: "Sr. No.", width: 60, align: "center" },
  { key: "subject", header: "Subject" },
  { key: "date", header: "Date", width: 120 },
  {
    key: "status",
    header: "Status",
    render: (value) => <strong>{value}</strong>,
  },
];
const testRows = [
  { id: 1, srNo: 1, subject: "Leave application", date: "2026-11-01", status: "Pending" },
  { id: 2, srNo: 2, subject: "Budget approval", date: "2026-11-05", status: "Approved" },
  { id: 3, srNo: 3, subject: "Vehicle request", date: "2026-11-12", status: "Closed" },
];
const ltcColumns = [
  { key: "name", label: "Name" },
  { key: "sequenceNo", label: "Sequence No." },
  { key: "forceNo", label: "Force No." },
  { key: "rank", label: "Rank" },
  { key: "unit", label: "Unit" },
  { key: "payLevel", label: "Pay Level" },
  { key: "email", label: "Email" },
  { key: "mobileNo", label: "Mobile No." },
  { key: "postingPlace", label: "Posting Place" },
  { key: "branchName", label: "Branch Name" },
  { key: "fromStation", label: "From Station" },
  { key: "destination", label: "Destination" },
  { key: "fromDate", label: "From Date" },
  { key: "toDate", label: "To Date" },
  { key: "totalLeaveDays", label: "Total Leave Days" },
  { key: "modeOfTravel", label: "Mode of Travel" },
  { key: "purposeOfJourney", label: "Purpose of Journey" },
  { key: "typeOfLtc", label: "Type of LTC" },
  { key: "blockYear", label: "Block Year" },
  { key: "classOfTravel", label: "Class of Travel" },
];

const ltcRows = [
  {
    id: 1,
    name: "PANKAJ KUMAR MEENA",
    sequenceNo: "001000080719",
    forceNo: "940480011",
    rank: "HC COK-E",
    unit: "031-BN",
    payLevel: "06",
    email: "pankajkumarmeena18033@gmail.com",
    mobileNo: "9854621574",
    postingPlace: "PHASE-III, MAYUR VIHAR, NEW DELHI",
    branchName: "ADB KEKRI",
    fromStation: "Ahmedabad",
    destination: "Surat",
    fromDate: "17/10/2026",
    toDate: "31/10/2026",
    totalLeaveDays: "15",
    modeOfTravel: "Rail",
    purposeOfJourney: "Personal",
    typeOfLtc: "1 Year LTC",
    blockYear: "2026001",
    classOfTravel: "Sleeper",
  },
];

    return (<div className="draft-pdf-viewer" data-component="draft-pdf-viewer" ref={viewerRef}>
      <div className="draft-pdf-toolbar" role="toolbar" aria-label={t("ui.draft_preview_toolbar")}>
        <div className="draft-pdf-toolbar-group">
          <button type="button" title={t("ui.toggle_document_outline")} aria-label={t("ui.toggle_document_outline")} onClick={() => setShowOutline((value) => !value)}>
            <Menu size={16}/>
          </button>

          <button type="button" title={t("ui.search_document")} aria-label={t("ui.search_document")} onClick={() => setSearchOpen((value) => !value)}>
            <Search size={16}/>
          </button>
        </div>

        <span className="draft-pdf-separator"/>

        <div className="draft-pdf-toolbar-group">
          <button type="button" title={t("ui.previous_page")} onClick={scrollToPage}>
            <ChevronLeft size={17}/>
          </button>

          <button type="button" title={t("ui.next_page")} onClick={scrollToPage}>
            <ChevronRight size={17}/>
          </button>

          <input className="draft-pdf-page-input" aria-label={t("ui.current_page")} value="1" readOnly/>

          <span className="draft-pdf-page-count">{t("ui.of_1")}</span>
        </div>

        <span className="draft-pdf-toolbar-spacer"/>

        <div className="draft-pdf-toolbar-group">
          <button type="button" title={t("ui.zoom_out")} onClick={zoomOut}>
            <Minus size={16}/>
          </button>

          <button type="button" title={t("ui.zoom_in")} onClick={zoomIn}>
            <Plus size={16}/>
          </button>

          <select aria-label={t("ui.zoom_level")} title={t("ui.zoom_level")} value={zoom} onChange={(event) => setZoom(Number(event.target.value))}>
            <option value={60}>60%</option>
            <option value={75}>75%</option>
            <option value={90}>90%</option>
            <option value={100}>{t("ui.auto")}</option>
            <option value={110}>110%</option>
            <option value={125}>125%</option>
            <option value={150}>150%</option>
          </select>
        </div>

        <span className="draft-pdf-toolbar-spacer"/>

        <div className="draft-pdf-toolbar-group">
          <button type="button" title={t("ui.document_view")} onClick={scrollToPage}>
            <FileText size={16}/>
          </button>

          <button type="button" title={t("ui.fit_to_screen")} onClick={() => setZoom(100)}>
            <AlignLeft size={16}/>
          </button>

          <button type="button" title={t("ui.fullscreen")} onClick={fullscreen}>
            <Maximize2 size={16}/>
          </button>

          <button type="button" title={t("ui.print")} onClick={printDraft}>
            <Printer size={16}/>
          </button>

          <button type="button" title={t("ui.save_as_pdf")} onClick={printDraft}>
            <Download size={16}/>
          </button>

          <div className="draft-pdf-more-wrap">
            <button type="button" title={t("ui.more_options")} aria-label={t("ui.more_options")} onClick={() => setShowMore((value) => !value)}>
              <MoreVertical size={16}/>
            </button>

            {showMore && (<div className="draft-pdf-more-menu">
                <button type="button" onClick={() => {
                setZoom(100);
                setShowMore(false);
            }}>
                  Reset zoom
                </button>

                <button type="button" onClick={() => {
                printDraft();
                setShowMore(false);
            }}>
                  Print / Save PDF
                </button>
              </div>)}
          </div>
        </div>
      </div>

      {searchOpen && (<div className="draft-pdf-search">
          <Search size={15}/>
          <input autoFocus value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder={t("ui.find_in_document")} aria-label={t("ui.find_in_document_2")}/>
          <button type="button" onClick={() => setSearchOpen(false)}>
            Close
          </button>
        </div>)}

      <div className="draft-pdf-content">
        {showOutline && (<aside className="draft-pdf-outline">
            <strong>{t("ui.document")}</strong>
            <button type="button" onClick={scrollToPage}>
              Page 1
            </button>
          </aside>)}

        <div className="draft-pdf-scroll">
          <div className="draft-pdf-paper-scale" style={{ zoom: `${zoom}%` }}>
            <article className="draft-pdf-paper">
              <header className="draft-pdf-letterhead">
                <div className="draft-pdf-emblem">✦</div>

                <div>
                  <h2>{t("app.crpf.hq")}</h2>
                  <p>
                    BLOCK NO. 1, CGO COMPLEX, LODHI ROAD
                    NEW DELHI-110003
                  </p>
                </div>
              </header>

              <div className="draft-pdf-meta">
                <strong>{t("efile.label.orderno")}</strong>
                <strong>
                  Order Date: {new Date().toLocaleDateString("en-GB")}
                </strong>
              </div>

              <p className="draft-pdf-uid">
                <strong>{t("efile.label.uidno")}</strong>
              </p>

              <hr />

              <h3>{subject}</h3>
              <div className="draft-pdf-live-content">
                {headerText || HINTS.FILE_VIEW.DRAFT_HEADER_PREVIEW_PLACEHOLDER}
              </div>
              {/* <div><TableLayout columns={testColumns} rows={testRows}/></div> */}
              <div className="draft-pdf-live-content">
                <TableLayout columns={pdfTableColumns} rows={pdfTableRows} />
              </div>
              {/* <div className="draft-pdf-live-content">
                <TableLayoutVertical tableColumns={pdfTableColumns} tableRows={pdfTableRows} />
              </div> */}
              {/* <textarea className="draft-pdf-body-input" aria-label="Draft document body" value={bodyText} onChange={(event) => onBodyChange(event.target.value)} placeholder="Write draft content here..."/> */}

              <div className="draft-pdf-live-content draft-pdf-footer-content">
                {footerText || HINTS.FILE_VIEW.DRAFT_FOOTER_PREVIEW_PLACEHOLDER}
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>);
}