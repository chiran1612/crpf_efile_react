import { useAppTranslation, useTableLabel } from "../../../hooks/useAppTranslation";
import { useEffect, useState } from "react";
import { postListApi } from "../../../api/commonApi";
import "./DynamicTable.css";

const PAGE_SIZES = [10, 20, 50, 100];
/* Finds the row array and total in a list response.
   Handles { data: { data: [...], recordsFiltered } }, { data: [...] }, and a bare array. */
const extractList = (res) => {
  const candidates = [res?.data?.data, res?.data?.aaData, res?.data, res];
  const rows = candidates.find(Array.isArray) ?? [];
  const total = Number(res?.data?.recordsFiltered ?? res?.data?.recordsTotal ?? rows.length);
  return { rows, total: Number.isFinite(total) ? total : rows.length };
};
export default function DynamicTable({
  apiUrl,
  columns,
  rowKey = "id",
  selectionMode = "none", // "none" | "single" | "multiple"
  extraParams = {},
  filterParams = {},      // extra filters, sent with every request
  refreshKey = 0,         // change this value to force a reload
  defaultOrderColumn = null,
  defaultOrderDir = "desc",
  defaultPageSize = 20,
  searchPlaceholder = "Search...",
  allowGrid = true,
  renderGridCard,         // (row, { selected, onToggle }) => ReactNode
  onSelectionChange,
}) {
  const { t } = useAppTranslation();
  const tl = useTableLabel();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [orderColumn, setOrderColumn] = useState(defaultOrderColumn);
  const [orderDir, setOrderDir] = useState(defaultOrderDir);
  const [viewMode, setViewMode] = useState("table");
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [reloadTick, setReloadTick] = useState(0);
  const [result, setResult] = useState({ loading: true, rows: [], total: 0, error: "" });

  // One stable key for both param sources, so inline objects don't refetch on every render
  const extraKey = JSON.stringify({ ...extraParams, ...filterParams });

  /* Debounce the search box */
  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timerId);
  }, [search]);

  /* Go back to page 1 when filters change */
  useEffect(() => {
    setPage(1);
  }, [extraKey]);

  /* Fetch the current page */
  useEffect(() => {
    let cancelled = false;
    setResult((prev) => ({ ...prev, loading: true, error: "" }));

    postListApi(apiUrl, {
      ...JSON.parse(extraKey),
      start: (page - 1) * pageSize,
      length: pageSize,
      search: debouncedSearch,
      orderColumn,
      orderDir,
    })
        .then((res) => {
    if (cancelled) return;
    const { rows, total } = extractList(res);
    setResult({ loading: false, rows, total, error: "" });
    })
      .catch((err) => {
        if (cancelled) return;
        setResult({
          loading: false,
          rows: [],
          total: 0,
          error: err.response?.data?.message || err.message || "Unable to load data.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [apiUrl, extraKey, page, pageSize, debouncedSearch, orderColumn, orderDir, refreshKey, reloadTick]);

  const { loading, rows, total, error } = result;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const colSpan = columns.length + (selectionMode === "none" ? 0 : 1);

  /* ---------- Sorting ---------- */
  const handleSort = (col) => {
    const sortKey = col.orderKey ?? col.key;
    if (sortKey === orderColumn) {
      setOrderDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setOrderColumn(sortKey);
      setOrderDir("asc");
    }
    setPage(1);
  };

  /* ---------- Selection ---------- */
  const updateSelection = (nextKeys) => {
    setSelectedKeys(nextKeys);
    onSelectionChange?.(rows.filter((row) => nextKeys.includes(row[rowKey])));
  };

  const toggleRow = (row) => {
    const key = row[rowKey];
    if (selectionMode === "single") {
      updateSelection(selectedKeys.includes(key) ? [] : [key]);
      return;
    }
    updateSelection(
      selectedKeys.includes(key)
        ? selectedKeys.filter((k) => k !== key)
        : [...selectedKeys, key]
    );
  };

  const pageKeys = rows.map((row) => row[rowKey]);
  const allOnPageSelected = pageKeys.length > 0 && pageKeys.every((k) => selectedKeys.includes(k));

  const toggleAllOnPage = () => {
    updateSelection(
      allOnPageSelected
        ? selectedKeys.filter((k) => !pageKeys.includes(k))
        : Array.from(new Set([...selectedKeys, ...pageKeys]))
    );
  };

  /* ---------- Rendering helpers ---------- */
  const renderCell = (col, row) => {
    const value = row[col.key];
    if (col.render) return col.render(value, row);
    return value ?? "";
  };

  const showingFrom = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, total);

  return (
    <div className="dt-wrapper">
      {/* Toolbar */}
      <div className="dt-toolbar">
        <input
          className="dt-search"
          type="search"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <span className="dt-count">
          {loading ? "Loading..." : `${total} record(s) found`}
          {selectedKeys.length > 0 && ` · ${selectedKeys.length} selected`}
        </span>
        <span className="dt-spacer" />
        {allowGrid && (
          <button
            type="button"
            className="dt-btn"
            onClick={() => setViewMode((m) => (m === "table" ? "grid" : "table"))}
          >
            {viewMode === "table" ? "Grid view" : "Table view"}
          </button>
        )}
      </div>

      {error && (
        <div className="dt-error">
          {error}
          <button type="button" className="dt-btn" onClick={() => setReloadTick((t) => t + 1)}>
            {t("efile.note.pagination.retry")}
          </button>
        </div>
      )}

      {/* Table view */}
      {viewMode === "table" && (
        <div className="dt-table-scroll">
          <table className="dt-table">
            <thead>
              <tr>
                {selectionMode === "multiple" && (
                  <th className="dt-check">
                    <input
                      type="checkbox"
                      aria-label={t("ui.select_all_on_this_page")}
                      checked={allOnPageSelected}
                      onChange={toggleAllOnPage}
                    />
                  </th>
                )}
                {selectionMode === "single" && <th className="dt-check" />}
                {columns.map((col) => {
                  const sortKey = col.orderKey ?? col.key;
                  const sortable = col.sortable !== false;
                  return (
                    <th key={col.key} style={{ width: col.width }}>
                      {sortable ? (
                        <button type="button" className="dt-sort" onClick={() => handleSort(col)}>
                          {tl(col.label)}
                          <span className="dt-sort-icon">
                            {orderColumn === sortKey ? (orderDir === "asc" ? "▲" : "▼") : "↕"}
                          </span>
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {loading && rows.length === 0 ? (
                <tr>
                  <td className="dt-empty" colSpan={colSpan}>
                    Loading...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td className="dt-empty" colSpan={colSpan}>
                    No data available in table
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const key = row[rowKey];
                  const selected = selectedKeys.includes(key);
                  return (
                    <tr key={key} className={selected ? "is-selected" : ""}>
                      {selectionMode !== "none" && (
                        <td className="dt-check">
                          <input
                            type={selectionMode === "single" ? "radio" : "checkbox"}
                            name={`dt-select-${apiUrl}`}
                            checked={selected}
                            onChange={() => toggleRow(row)}
                          />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td key={col.key}>{renderCell(col, row)}</td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Grid view */}
      {viewMode === "grid" && (
        <div className="dt-grid">
          {loading && rows.length === 0 && <div className="dt-empty">{t("ui.loading")}</div>}
          {!loading && rows.length === 0 && <div className="dt-empty">{t("ui.no_data_available")}</div>}
          {rows.map((row) => {
            const key = row[rowKey];
            const selected = selectedKeys.includes(key);
            const onToggle = () => toggleRow(row);
            return (
              <div key={key} className={`dt-card ${selected ? "is-selected" : ""}`}>
                {selectionMode !== "none" && (
                  <input
                    type={selectionMode === "single" ? "radio" : "checkbox"}
                    checked={selected}
                    onChange={onToggle}
                  />
                )}
                {renderGridCard ? (
                  renderGridCard(row, { selected, onToggle })
                ) : (
                  columns.map((col) => (
                    <div key={col.key} className="dt-card-field">
                      <span className="dt-card-label">{tl(col.label)}</span>
                      <span>{renderCell(col, row)}</span>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Footer and paging */}
      <div className="dt-footer">
        <span>
          Showing {showingFrom} to {showingTo} of {total} entries
        </span>
        <select
          className="dt-page-size"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <span className="dt-spacer" />
        <button type="button" className="dt-btn" disabled={safePage <= 1} onClick={() => setPage(1)}>
          «
        </button>
        <button type="button" className="dt-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
          ‹
        </button>
        <span className="dt-page-label">
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          className="dt-btn"
          disabled={safePage >= totalPages}
          onClick={() => setPage(safePage + 1)}
        >
          ›
        </button>
        <button
          type="button"
          className="dt-btn"
          disabled={safePage >= totalPages}
          onClick={() => setPage(totalPages)}
        >
          »
        </button>
      </div>
    </div>
  );
}