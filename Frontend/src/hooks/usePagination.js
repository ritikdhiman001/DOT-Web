import { useMemo, useState } from "react";

const usePagination = (data = [], initialPageSize = 10) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = data.length;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;

    return data.slice(startIndex, startIndex + pageSize);
  }, [data, safePage, pageSize]);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  const changePage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const changePageSize = (size) => {
    setPageSize(Number(size));
    setCurrentPage(1);
  };

  return {
    paginatedData,
    currentPage: safePage,
    pageSize,
    totalItems,
    totalPages,
    startItem,
    endItem,
    changePage,
    changePageSize,
  };
};

export default usePagination;
