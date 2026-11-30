import { useMemo, useState } from "react";
import { emptyClosedReceiptFilters } from "../components/ReceiptClosedFilterDialog";
// Fields matched by "contains", case-insensitive.
const TEXT_FIELDS = ["compNo", "documentNo", "receiptNo", "subject", "closedBy", "closedReason"];
const containsIgnoreCase = (value, filter) =>
  String(value ?? "").toLowerCase().includes(filter.toLowerCase());
/** Holds the column filter dialog values and applies them to the rows already loaded for the current page. */
const useClosedReceiptFilters = (rows) => {
  const [filters, setFilters] = useState(emptyClosedReceiptFilters);

  const hasActiveFilters = Object.values(filters).some((value) => value !== "");

  const filteredRows = useMemo(() => {
    return rows.filter((item) => {
      const matchesText = TEXT_FIELDS.every(
        (field) => !filters[field] || containsIgnoreCase(item[field], filters[field])
      );
      const matchesPriority =
        !filters.priority ||
        String(item.priority ?? "").trim().toLowerCase() ===
          filters.priority.trim().toLowerCase();

      return matchesText && matchesPriority;
    });
  }, [rows, filters]);
  return {
    filters,
    applyFilters: (next) => setFilters(next),
    resetFilters: () => setFilters(emptyClosedReceiptFilters),
    hasActiveFilters,
    filteredRows,
  };
};
export default useClosedReceiptFilters;