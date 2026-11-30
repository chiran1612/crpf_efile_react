import { useState } from "react";
/* Tracks selected row IDs across pages. "Select all" works on the rows currently visible.*/
const useRowSelection = (pageRows) => {
  const [selectedIds, setSelectedIds] = useState([]);

  const allSelected =
    pageRows.length > 0 && pageRows.every((row) => selectedIds.includes(row.id));

  const toggleRow = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((currentId) => currentId !== id)
        : current.concat([id])
    );
  };
  const toggleAllOnPage = () => {
    const pageIds = pageRows.map((row) => row.id);

    if (allSelected) {
      setSelectedIds((current) => current.filter((id) => !pageIds.includes(id)));
      return;
    }
    setSelectedIds((current) => Array.from(new Set(current.concat(pageIds))));
  };

  const clearSelection = () => setSelectedIds([]);

  return { selectedIds, allSelected, toggleRow, toggleAllOnPage, clearSelection };
};
export default useRowSelection;