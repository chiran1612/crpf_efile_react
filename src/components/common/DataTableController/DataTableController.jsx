import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
import { useMemo, useState } from "react";
import { Checkbox, IconButton, MenuItem, Radio, Select, TextField, Tooltip } from "@mui/material";
import { ArrowBackIosNewRounded, ArrowForwardIosRounded, GridViewRounded, ListRounded, SearchRounded } from "@mui/icons-material";
import "./DataTableController.css";
export default function DataTableController({ rows, columns, getRowId, selectionMode = "none", selectedIds, onSelectionChange, enableSearch = true, enableGridView = false, initialPageSize = 10, pageSizeOptions = [10, 20, 50], renderGridCard, emptyMessage = "No records found", className = "", server }) {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  const [internalSelected, setInternalSelected] = useState([]);
  const selection = selectedIds ?? internalSelected;
  const setSelection = (ids) => {
    if (selectedIds === undefined)
      setInternalSelected(ids); onSelectionChange?.(ids);
  };
  const [query, setQuery] = useState("");
  const [localSortId, setSortId] = useState(null);
  const [localDescending, setDescending] = useState(false);
  const [page, setPage] = useState(1);
  const [localPageSize, setPageSize] = useState(initialPageSize);
  const [view, setView] = useState("list");
  const sortId = server ? server.sort.id : localSortId;
  const descending = server ? server.sort.descending : localDescending;
  const pageSize = server?.pageSize ?? localPageSize;
  const filtered = useMemo(() => {
    if (server) return rows;
    const q = query.trim().toLowerCase();
    const result = rows.filter(row => !q || columns.some(col => String(col.searchValue?.(row) ?? col.sortValue?.(row) ?? "").toLowerCase().includes(q)));
    const col = columns.find(c => c.id === sortId);
    if (col?.sortValue)
      result.sort((a, b) => {
        const av = col.sortValue?.(a) ?? "", bv = col.sortValue?.(b) ?? "";
        const diff = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv), undefined, { numeric: true });
        return descending ? -diff : diff;
      });
    return result;
  }, [rows, columns, query, sortId, descending, server]);
  const total = server?.total ?? filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = server?.page ?? Math.min(page, totalPages);
  const visible = server ? rows : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const changePage = server?.onPageChange ?? setPage;
  const changePageSize = (size) => {
    if (server) {
      server.onPageSizeChange(size);
    } else {
      setPageSize(size);
      setPage(1);
    }
  };
  const allSelected = visible.length > 0 && visible.every(row => selection.includes(getRowId(row)));
  const someSelected = visible.some(row => selection.includes(getRowId(row)));
  const toggle = (id) => setSelection(selection.includes(id) ? selection.filter(x => x !== id) : selectionMode === "single" ? [id] : [...selection, id]);
  const togglePage = () => setSelection(allSelected ? selection.filter(id => !visible.some(row => getRowId(row) === id)) : Array.from(new Set([...selection, ...visible.map(getRowId)])));
  const sort = (id) => {
    if (server) {
      server.onSortChange({ id, descending: sortId === id && !descending });
      return;
    }
    if (sortId === id)
      setDescending(x => !x);
    else {
      setSortId(id);
      setDescending(false);
    } setPage(1);
  };
  return <section className={`data-table-controller ${className}`} data-component="DataTableController">
    <div className="data-table-controller-toolbar">
      <span>{total} record(s) found</span>
      <div className="data-table-controller-tools">
        {enableSearch && <TextField size="small" placeholder={t("ui.search_records")} value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} slotProps={{ input: { startAdornment: <SearchRounded fontSize="small" /> }, htmlInput: { "aria-label": "Search records" } }} />}
        {enableGridView && renderGridCard && <div className="data-table-controller-switch" role="group" aria-label={t("ui.view_mode")}>
          <Tooltip title={t("ui.list_view")}><IconButton size="small" color={view === "list" ? "primary" : "default"} onClick={() => setView("list")} aria-label={t("ui.list_view")}><ListRounded /></IconButton></Tooltip>
          <Tooltip title={t("ui.grid_view")}><IconButton size="small" color={view === "grid" ? "primary" : "default"} onClick={() => setView("grid")} aria-label={t("ui.grid_view")}><GridViewRounded /></IconButton></Tooltip>
        </div>}
      </div>
    </div>
    {view === "grid" && enableGridView && renderGridCard ? <div className="data-table-controller-grid">
      {selectionMode === "multiple" && <label className="data-table-controller-select-all"><Checkbox size="small" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={togglePage} /> {t("ui.select_visible")}</label>}
      <div className="data-table-controller-cards">{visible.map(row => {
        const id = getRowId(row);
        return <div key={id} className="data-table-controller-card">{renderGridCard(row, selection.includes(id), () => toggle(id))}</div>;
      })}</div>
    </div> : <div className="data-table-controller-scroll"><table><thead><tr>
      {selectionMode !== "none" && <th className="data-table-controller-select-col">{selectionMode === "multiple" && <Checkbox size="small" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={togglePage} slotProps={{ input: { "aria-label": "Select visible rows" } }} />}</th>}
      {columns.map(col => <th key={col.id} style={{ width: col.width }}>{col.sortValue ? <button type="button" onClick={() => sort(col.id)}>{tl(col.header)} {sortId === col.id ? (descending ? "↓" : "↑") : "↕"}</button> : col.header}</th>)}
    </tr></thead><tbody>{visible.map(row => {
      const id = getRowId(row);
      return <tr key={id} className={selection.includes(id) ? "is-selected" : ""}>
        {selectionMode !== "none" && <td className="data-table-controller-select-col">{selectionMode === "single" ?
          <Radio size="small" checked={selection.includes(id)} onChange={() => toggle(id)} slotProps={{ input: { "aria-label": `Select row ${id}` } }} /> :
          <Checkbox size="small" checked={selection.includes(id)} onChange={() => toggle(id)} slotProps={{ input: { "aria-label": `Select row ${id}` } }} />}</td>}
        {columns.map(col => <td key={col.id}>{col.render(row)}</td>)}
      </tr>;
    })}</tbody></table></div>}
    {!visible.length && <div className="data-table-controller-empty">{emptyMessage}</div>}
    <footer className="data-table-controller-footer"><span>Showing {visible.length ? (currentPage - 1) * pageSize + 1 : 0}–{visible.length ? (currentPage - 1) * pageSize + visible.length : 0} of {total}</span><div><span>{t("ui.rows_per_page")}</span><Select size="small" value={pageSize} onChange={e => changePageSize(Number(e.target.value))}>{pageSizeOptions.map(size => <MenuItem key={size} value={size}>{size}</MenuItem>)}</Select><strong>Page {currentPage} of {totalPages}</strong><IconButton size="small" disabled={currentPage <= 1} onClick={() => changePage(currentPage - 1)} aria-label={t("ui.previous_page")}><ArrowBackIosNewRounded fontSize="small" /></IconButton><IconButton size="small" disabled={currentPage >= totalPages} onClick={() => changePage(currentPage + 1)} aria-label={t("ui.next_page")}><ArrowForwardIosRounded fontSize="small" /></IconButton></div></footer>
  </section>;
}
