import { useState } from "react";
import { LoaderCircle, Pencil, Trash2, BookOpen } from "lucide-react";

import adminApi from "@/utils/adminAxios";

import usePagination from "@/hooks/usePagination";
import TablePagination from "@/components/ui/TablePagination";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";

const CourseTable = ({ courses, onDelete, onEdit, onManage, loading }) => {
  const [courseUser, setCourseUser] = useState([]);
  const [openModel, setOpenModel] = useState(false);

  // Pagination
  const {
    paginatedData: paginatedCourses,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    startItem,
    endItem,
    changePage,
    changePageSize,
  } = usePagination(courses || []);

  const paginationProps = {
    currentPage,
    totalPages,
    pageSize,
    totalItems,
    startItem,
    endItem,
    onPageChange: changePage,
    onPageSizeChange: changePageSize,
  };

  const fetchCourseUser = async (courseId) => {
    try {
      const res = await adminApi.get(
        `/api/admin/getCoursePurchases/${courseId}`,
      );

      setCourseUser(res.data.data || []);
      setOpenModel(true);
    } catch (error) {
      console.error("Failed to fetch course users", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoaderCircle size={28} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          No courses found
        </p>
      </div>
    );
  }

  const stickyHeaderClass =
    "sticky top-0 z-20 h-9 bg-gray-50 px-3 py-2 text-[11px] font-semibold uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400";

  return (
    <div className="w-full min-w-0">
      {/* Desktop Table Container */}
      <div className="hidden h-[calc(100dvh-150px)] min-h-[100px] w-full min-w-0 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 md:flex">
        {/* Scrollable Table Data */}
        <div className="hide-scrollbar min-h-0 w-full min-w-0 flex-1 overflow-auto">
          <Table className="w-full text-left ">
            <TableHeader>
              <TableRow className="border-b border-gray-200 bg-gray-50 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800/70 dark:hover:bg-gray-800/70">
                {["Sr No", "Image", "Title", "Type", "Price", "Actions"].map(
                  (heading) => (
                    <TableHead key={heading} className={stickyHeaderClass}>
                      {heading}
                    </TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedCourses.map((course, index) => (
                <TableRow
                  key={course.id}
                  className="border-b border-gray-100 transition-colors hover:bg-gray-50/80 last:border-0 dark:border-gray-800 dark:hover:bg-gray-800/50"
                >
                  <TableCell className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">
                    {(currentPage - 1) * pageSize + index + 1}
                  </TableCell>

                  <TableCell className="px-3 py-2">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-9 w-14 rounded-md border border-gray-200 object-cover dark:border-gray-700"
                      onError={(e) => {
                        e.currentTarget.src = "https://via.placeholder.com/150";
                      }}
                    />
                  </TableCell>

                  <TableCell
                    className="max-w-52 cursor-pointer truncate px-3 py-2 text-xs font-medium text-gray-900 hover:text-blue-600 dark:text-gray-100"
                    onClick={() => fetchCourseUser(course.id)}
                  >
                    {course.title}
                  </TableCell>

                  <TableCell className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                        course.type === "Free" || course.type === "FREE"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400"
                      }`}
                    >
                      {course.type}
                    </span>
                  </TableCell>

                  <TableCell className="px-3 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100">
                    {course.type === "Free" || course.type === "FREE"
                      ? "Free"
                      : `$${course.price}`}
                  </TableCell>

                  <TableCell className="px-3 py-2">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onManage(course)}
                        title="Manage Modules & Lessons"
                        className="h-7 w-7 rounded-md p-0 text-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                      >
                        <BookOpen size={15} />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(course)}
                        title="Edit Course"
                        className="h-7 w-7 rounded-md p-0 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                      >
                        <Pencil size={15} />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(course.id)}
                        title="Delete Course"
                        className="h-7 w-7 rounded-md p-0 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Desktop Pagination */}
        <div className="shrink-0 border-t border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
          <TablePagination {...paginationProps} />
        </div>
      </div>

      {/* Mobile Cards Container */}
      <div className="flex h-[calc(100dvh-200px)] min-h-[300px] flex-col overflow-hidden md:hidden">
        {/* Scrollable Mobile Data */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pb-2">
          {paginatedCourses.map((course, index) => (
            <div
              key={course.id}
              className="overflow-hidden rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex min-w-0 gap-3">
                <img
                  src={course.image}
                  alt={course.title}
                  className="h-16 w-20 shrink-0 rounded-md border border-gray-200 object-cover dark:border-gray-700"
                  onError={(e) => {
                    e.currentTarget.src = "https://via.placeholder.com/150";
                  }}
                />

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-gray-400">
                      ID: {(currentPage - 1) * pageSize + index + 1}
                    </span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        course.type === "Free" || course.type === "FREE"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400"
                      }`}
                    >
                      {course.type}
                    </span>
                  </div>

                  <h3
                    className="line-clamp-2 cursor-pointer text-xs font-semibold leading-5 text-gray-900 dark:text-gray-100"
                    onClick={() => fetchCourseUser(course.id)}
                  >
                    {course.title}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-blue-600">
                    {course.type === "Free" || course.type === "FREE"
                      ? "Free"
                      : `$${course.price}`}
                  </p>
                </div>
              </div>

              {/* Mobile Actions */}
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-gray-100 pt-2 dark:border-gray-800">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onManage(course)}
                  className="h-8 gap-1 rounded-md bg-green-50 px-2 text-[11px] font-medium text-green-700 hover:bg-green-100 dark:bg-green-950 dark:text-green-400 dark:hover:bg-green-900"
                >
                  <BookOpen size={13} />
                  Manage
                </Button>

                <Button
                  type="button"
                  onClick={() => onEdit(course)}
                  className="h-8 gap-1 rounded-md px-2 text-[11px] font-medium"
                >
                  <Pencil size={13} />
                  Edit
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onDelete(course.id)}
                  className="h-8 gap-1 rounded-md bg-red-50 px-2 text-[11px] font-medium text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-400 dark:hover:bg-red-900"
                >
                  <Trash2 size={13} />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Pagination */}
        <div className="shrink-0 border-t border-gray-200 bg-white px-2 py-2 dark:border-gray-800 dark:bg-gray-900">
          <TablePagination {...paginationProps} />
        </div>
      </div>

      {/* Purchased Users Modal */}
      {openModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
          <div className="max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Users Who Purchased This Course
            </h3>

            {courseUser.length === 0 ? (
              <p className="py-4 text-xs text-gray-500 dark:text-gray-400">
                No purchases found.
              </p>
            ) : (
              courseUser.map((purchase, idx) => (
                <div
                  key={purchase.id || idx}
                  className="border-b border-gray-100 py-2.5 last:border-0 dark:border-gray-800"
                >
                  <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    {purchase.user.firstName} {purchase.user.lastName}
                  </h4>

                  <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    {purchase.user.email}
                  </p>

                  <p className="mt-0.5 text-[11px] text-gray-400">
                    ₹{purchase.amount}
                  </p>
                </div>
              ))
            )}

            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                onClick={() => setOpenModel(false)}
                className="h-8 rounded-md px-4 text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseTable;
