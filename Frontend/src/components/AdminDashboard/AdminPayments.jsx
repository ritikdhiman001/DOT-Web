import React, { useEffect, useState } from "react";
import adminApi from "@/utils/adminAxios";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import usePagination from "@/hooks/usePagination";
import TablePagination from "@/components/ui/TablePagination";

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);

  const fetchPayments = async () => {
    try {
      const res = await adminApi.get("/api/admin/payments");
      setPayments(res.data.data || []);
    } catch (error) {
      console.error("Error fetching payments:", error);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const {
    paginatedData: paginatedPayments,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    startItem,
    endItem,
    changePage,
    changePageSize,
  } = usePagination(payments);

  return (
    <div className="flex h-[calc(100dvh-100px)] min-h-[100px] w-full min-w-0 max-w-full flex-col">
      {/* Header */}
      <div className="mb-3 shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          All Payments
        </h3>
        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
          View and review course payment records.
        </p>
      </div>

      {/* Desktop Table */}
      <div className="hidden min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:flex">
        <div className="hide-scrollbar min-h-0 flex-1 overflow-auto">
          <Table className="w-full text-left">
            <TableHeader>
              <TableRow className="border-b border-gray-200 hover:bg-transparent dark:border-gray-800">
                {[
                  "User",
                  "Course",
                  "Course ID",
                  "Amount",
                  "Payment ID",
                  "Date",
                  "Payment Status",
                ].map((heading) => (
                  <TableHead
                    key={heading}
                    className="sticky top-0 z-20 h-9 bg-gray-50 px-3 py-2 text-[11px] font-semibold uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                  >
                    {heading}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedPayments.map((p) => (
                <TableRow
                  key={p.id}
                  className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                >
                  <TableCell className="px-3 py-2">
                    <div className="text-xs font-medium text-gray-900 dark:text-gray-100">
                      {p.user.firstName} {p.user.lastName}
                    </div>
                    <div className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                      {p.user.email}
                    </div>
                  </TableCell>

                  <TableCell className="max-w-48 truncate px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                    {p.course.title}
                  </TableCell>

                  <TableCell className="max-w-40 truncate px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                    {p.course.id}
                  </TableCell>

                  <TableCell className="whitespace-nowrap px-3 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100">
                    ${p.amount}
                  </TableCell>

                  <TableCell className="max-w-44 truncate px-3 py-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    {p.paymentId || (
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        FREE
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="whitespace-nowrap px-3 py-2 text-xs text-gray-500 dark:text-gray-400">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="px-3 py-2">
                    <span
                      className={`inline-block rounded-full px-2 py-1 text-[10px] font-semibold ${
                        p.status === "SUCCESS" || p.status === "COMPLETED"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400"
                      }`}
                    >
                      {p.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {payments.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                No payment records found.
              </p>
            </div>
          )}
        </div>

        {/* Desktop Pagination */}
        {payments.length > 0 && (
          <div className="shrink-0 border-t border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalItems={totalItems}
              startItem={startItem}
              endItem={endItem}
              onPageChange={changePage}
              onPageSizeChange={changePageSize}
            />
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:hidden">
        <div className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto">
          {paginatedPayments.map((p) => (
            <div
              key={p.id}
              className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-xs font-semibold text-gray-900 dark:text-gray-100">
                    {p.user.firstName} {p.user.lastName}
                  </h3>
                  <p className="mt-0.5 truncate text-[11px] text-gray-500 dark:text-gray-400">
                    {p.user.email}
                  </p>
                </div>

                <span className="shrink-0 text-sm font-semibold text-blue-600 dark:text-blue-400">
                  ${p.amount}
                </span>
              </div>

              <div className="space-y-2 border-t border-gray-100 pt-2 text-xs dark:border-gray-800">
                <div className="flex justify-between gap-3">
                  <span className="shrink-0 text-gray-500 dark:text-gray-400">
                    Course:
                  </span>
                  <span className="min-w-0 text-right font-medium text-gray-800 dark:text-gray-200">
                    {p.course.title}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="shrink-0 text-gray-500 dark:text-gray-400">
                    Course ID:
                  </span>
                  <span className="break-all text-right text-gray-800 dark:text-gray-200">
                    {p.course.id}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="shrink-0 text-gray-500 dark:text-gray-400">
                    Payment ID:
                  </span>
                  <span className="min-w-0 break-all text-right font-mono text-blue-600 dark:text-blue-400">
                    {p.paymentId || "FREE"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Date:
                  </span>
                  <span className="text-gray-800 dark:text-gray-200">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Payment Status:
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      p.status === "SUCCESS" || p.status === "COMPLETED"
                        ? "text-green-600 dark:text-green-400"
                        : "text-yellow-600 dark:text-yellow-400"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {payments.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                No payment records found.
              </p>
            </div>
          )}
        </div>

        {/* Mobile Pagination */}
        {payments.length > 0 && (
          <div className="shrink-0 border-t border-gray-200 bg-white px-1 py-2 dark:border-gray-800 dark:bg-gray-900">
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalItems={totalItems}
              startItem={startItem}
              endItem={endItem}
              onPageChange={changePage}
              onPageSizeChange={changePageSize}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPayments;
