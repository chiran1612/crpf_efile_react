import { useRef, useState } from "react";
import { AlignLeft, ChevronLeft, ChevronRight, Download, FileText, Maximize2, Menu, Minus, MoreVertical, Plus, Printer, Search } from "lucide-react";
import "./css/DraftPdfViewer.css";
export default function DraftPdfViewer({ fileId, subject = "CEA / HOSTEL SUBSIDY", headerText, bodyText, footerText, onBodyChange, }) {
    const [zoom, setZoom] = useState(100);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [showOutline, setShowOutline] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const viewerRef = useRef(null);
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
    return (<div className="draft-pdf-viewer" data-component="draft-pdf-viewer" ref={viewerRef}>
      <div className="draft-pdf-toolbar" role="toolbar" aria-label="Draft preview toolbar">
        <div className="draft-pdf-toolbar-group">
          <button type="button" title="Toggle document outline" aria-label="Toggle document outline" onClick={() => setShowOutline((value) => !value)}>
            <Menu size={16}/>
          </button>

          <button type="button" title="Search document" aria-label="Search document" onClick={() => setSearchOpen((value) => !value)}>
            <Search size={16}/>
          </button>
        </div>

        <span className="draft-pdf-separator"/>

        <div className="draft-pdf-toolbar-group">
          <button type="button" title="Previous page" onClick={scrollToPage}>
            <ChevronLeft size={17}/>
          </button>

          <button type="button" title="Next page" onClick={scrollToPage}>
            <ChevronRight size={17}/>
          </button>

          <input className="draft-pdf-page-input" aria-label="Current page" value="1" readOnly/>

          <span className="draft-pdf-page-count">of 1</span>
        </div>

        <span className="draft-pdf-toolbar-spacer"/>

        <div className="draft-pdf-toolbar-group">
          <button type="button" title="Zoom out" onClick={zoomOut}>
            <Minus size={16}/>
          </button>

          <button type="button" title="Zoom in" onClick={zoomIn}>
            <Plus size={16}/>
          </button>

          <select aria-label="Zoom level" title="Zoom level" value={zoom} onChange={(event) => setZoom(Number(event.target.value))}>
            <option value={60}>60%</option>
            <option value={75}>75%</option>
            <option value={90}>90%</option>
            <option value={100}>Auto</option>
            <option value={110}>110%</option>
            <option value={125}>125%</option>
            <option value={150}>150%</option>
          </select>
        </div>

        <span className="draft-pdf-toolbar-spacer"/>

        <div className="draft-pdf-toolbar-group">
          <button type="button" title="Document view" onClick={scrollToPage}>
            <FileText size={16}/>
          </button>

          <button type="button" title="Fit to screen" onClick={() => setZoom(100)}>
            <AlignLeft size={16}/>
          </button>

          <button type="button" title="Fullscreen" onClick={fullscreen}>
            <Maximize2 size={16}/>
          </button>

          <button type="button" title="Print" onClick={printDraft}>
            <Printer size={16}/>
          </button>

          <button type="button" title="Save as PDF" onClick={printDraft}>
            <Download size={16}/>
          </button>

          <div className="draft-pdf-more-wrap">
            <button type="button" title="More options" aria-label="More options" onClick={() => setShowMore((value) => !value)}>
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
          <input autoFocus value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Find in document..." aria-label="Find in document"/>
          <button type="button" onClick={() => setSearchOpen(false)}>
            Close
          </button>
        </div>)}

      <div className="draft-pdf-content">
        {showOutline && (<aside className="draft-pdf-outline">
            <strong>Document</strong>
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
                  <h2>DIRECTORATE GENERAL, CRPF</h2>
                  <p>
                    BLOCK NO. 1, CGO COMPLEX, LODHI ROAD
                    NEW DELHI-110003
                  </p>
                </div>
              </header>

              <div className="draft-pdf-meta">
                <strong>Order No:</strong>
                <strong>
                  Order Date: {new Date().toLocaleDateString("en-GB")}
                </strong>
              </div>

              <p className="draft-pdf-uid">
                <strong>UID No:</strong>
              </p>

              <hr />

              <h3>{subject}</h3>

              <p className="draft-pdf-file-ref">
                File reference: {fileId}
              </p>

              <div className="draft-pdf-live-content">
                {headerText || "Header content will appear here..."}
              </div>

              <textarea className="draft-pdf-body-input" aria-label="Draft document body" value={bodyText} onChange={(event) => onBodyChange(event.target.value)} placeholder="Write draft content here..."/>

              <div className="draft-pdf-live-content draft-pdf-footer-content">
                {footerText || "Footer content will appear here..."}
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>);
}
