import { useState } from "react";
/**Holds page and page-size state. Changing the page size returns to page 1.*/
const useClosedReceiptPaging = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const changeRowsPerPage = (value) => {
    setRowsPerPage(value);
    setCurrentPage(1);
  };

  return { currentPage, setCurrentPage, rowsPerPage, changeRowsPerPage };
};

export const buildPageView = ({
  filteredRows,
  hasActiveFilters,
  usesServerPaging,
  serverTotal,
  currentPage,
  rowsPerPage,
}) => {
  const totalRecords = usesServerPaging ? serverTotal : filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;

  const paginatedData = !hasActiveFilters
    ? filteredRows
    : filteredRows.slice(startIndex, startIndex + rowsPerPage);

  const showingFrom = totalRecords === 0 ? 0 : startIndex + 1;
  const showingTo = !hasActiveFilters
    ? Math.min(startIndex + paginatedData.length, totalRecords)
    : Math.min(startIndex + rowsPerPage, totalRecords);

  return { totalRecords, totalPages, safePage, paginatedData, showingFrom, showingTo };
};
export default useClosedReceiptPaging;