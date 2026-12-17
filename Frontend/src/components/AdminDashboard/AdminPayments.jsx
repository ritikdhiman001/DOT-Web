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

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
          All Payments
        </h1>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-hidden bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <Table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  User
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  Course
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  Course Id
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  Amount
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  Payment ID
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  Date
                </TableHead>
                <TableHead className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                  Payment Status
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {payments.map((p) => (
                <TableRow
                  key={p.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <TableCell className="px-6 py-4">
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {p.user.firstName} {p.user.lastName}
                    </div>
                    <div className="text-xs text-gray-500">{p.user.email}</div>
                  </TableCell>

                  <TableCell className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 max-w-50 truncate">
                    {p.course.title}
                  </TableCell>

                  <TableCell className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 max-w-50 truncate">
                    {p.course.id}
                  </TableCell>

                  <TableCell className="px-6 py-4 font-bold text-gray-900 dark:text-gray-100">
                    ${p.amount}
                  </TableCell>

                  <TableCell className="px-6 py-4 text-sm font-mono text-blue-600">
                    {p.paymentId || (
                      <span className="text-green-600 font-bold">FREE</span>
                    )}
                  </TableCell>

                  <TableCell className="px-6 py-4 text-sm text-gray-500">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="px-6 py-4 text-sm text-gray-500">
                    {p.status}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4">
          {payments.map((p) => (
            <div
              key={p.id}
              className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-100">
                    {p.user.firstName} {p.user.lastName}
                  </h3>
                  <p className="text-xs text-gray-500">{p.user.email}</p>
                </div>

                <span className="font-bold text-lg text-blue-600">
                  ${p.amount}
                </span>
              </div>

              <div className="space-y-2 text-sm border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Course:</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200 text-right ml-4">
                    ID: {p.course.id} {p.course.title}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Payment ID:</span>
                  <span className="font-mono text-blue-600">
                    {p.paymentId || "FREE"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Date:</span>
                  <span className="text-gray-800 dark:text-gray-200">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Payment Status:</span>
                  <span className="text-gray-800 dark:text-gray-200">
                    {p.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {payments.length === 0 && (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl mt-4 border-2 border-dashed border-gray-200 dark:border-gray-700">
            <p className="text-gray-400">No payment records found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPayments;
