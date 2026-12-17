import { useState } from "react";
import { LoaderCircle, Pencil, Trash2, BookOpen } from "lucide-react";

import adminApi from "@/utils/adminAxios";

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
      <div className="flex justify-center items-center py-12">
        <LoaderCircle size={50} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border-2 border-dashed">
        <p className="text-gray-500">No courses found</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <Table className="w-full text-left border-collapse">
          <TableHeader>
            <TableRow className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
              <TableHead className="p-4 text-xs font-bold text-gray-500 uppercase">
                Sr No
              </TableHead>
              <TableHead className="p-4 text-xs font-bold text-gray-500 uppercase">
                Image
              </TableHead>
              <TableHead className="p-4 text-xs font-bold text-gray-500 uppercase">
                Title
              </TableHead>
              <TableHead className="p-4 text-xs font-bold text-gray-500 uppercase">
                Type
              </TableHead>
              <TableHead className="p-4 text-xs font-bold text-gray-500 uppercase">
                Price
              </TableHead>
              <TableHead className="p-4 text-xs font-bold text-gray-500 uppercase text-center">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-700">
            {courses.map((course, index) => (
              <TableRow
                key={course.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <TableCell className="p-4 text-sm text-gray-500">
                  {index + 1}
                </TableCell>

                <TableCell className="p-4">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="h-12 w-20 object-cover rounded-md shadow-sm border"
                    onError={(e) => {
                      e.currentTarget.src = "https://via.placeholder.com/150";
                    }}
                  />
                </TableCell>

                <TableCell
                  className="p-4 text-[14px] font-medium text-gray-900 dark:text-gray-100 hover:underline cursor-pointer"
                  onClick={() => fetchCourseUser(course.id)}
                >
                  {course.title}
                </TableCell>

                <TableCell className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      course.type === "Free" || course.type === "FREE"
                        ? "bg-green-100 text-green-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {course.type}
                  </span>
                </TableCell>

                <TableCell className="p-4 font-bold text-gray-900 dark:text-gray-100">
                  {course.type === "Free" || course.type === "FREE"
                    ? "Free"
                    : `$${course.price}`}
                </TableCell>

                <TableCell className="p-4">
                  <div className="flex justify-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onManage(course)}
                      title="Manage Modules & Lessons"
                      className="h-auto w-auto p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-950 rounded-lg cursor-pointer transition-all"
                    >
                      <BookOpen size={18} />
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(course)}
                      title="Edit Course"
                      className="h-auto w-auto p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg cursor-pointer transition-all"
                    >
                      <Pencil size={18} />
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(course.id)}
                      title="Delete Course"
                      className="h-auto w-auto p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg cursor-pointer transition-all"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden flex flex-col gap-4 p-2">
        {courses.map((course, index) => (
          <div
            key={course.id}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-4">
              <div className="flex gap-4">
                <div className="relative w-24 h-20 shrink-0">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover rounded-xl border border-gray-200 dark:border-gray-700"
                    onError={(e) => {
                      e.currentTarget.src = "https://via.placeholder.com/150";
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] text-gray-400 font-mono">
                      ID: {index + 1}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        course.type === "Free" || course.type === "FREE"
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {course.type}
                    </span>
                  </div>

                  <h3
                    className="font-bold text-gray-900 dark:text-gray-100 text-sm line-clamp-2 leading-snug cursor-pointer"
                    onClick={() => fetchCourseUser(course.id)}
                  >
                    {course.title}
                  </h3>

                  <p className="text-blue-600 font-extrabold text-base mt-1">
                    {course.type === "Free" || course.type === "FREE"
                      ? "Free"
                      : `$${course.price}`}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onManage(course)}
                  className="h-auto flex items-center justify-center gap-1 py-2.5 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 rounded-xl font-bold text-xs active:scale-95 transition-transform"
                >
                  <BookOpen size={15} />
                  Manage
                </Button>

                <Button
                  type="button"
                  onClick={() => onEdit(course)}
                  className="h-auto flex items-center justify-center gap-1 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs active:scale-95 transition-transform"
                >
                  <Pencil size={15} />
                  Edit
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onDelete(course.id)}
                  className="h-auto flex items-center justify-center gap-1 py-2.5 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 rounded-xl font-bold text-xs active:scale-95 transition-transform"
                >
                  <Trash2 size={15} />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Purchased Users Modal */}
      {openModel && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-xl max-h-[80vh] overflow-y-auto rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
              Users Who Purchased This Course
            </h3>

            {courseUser.length === 0 ? (
              <p className="text-gray-500">No purchases found.</p>
            ) : (
              courseUser.map((purchase, idx) => (
                <div
                  key={purchase.id || idx}
                  className="border-b border-gray-200 dark:border-gray-700 py-3"
                >
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                    {purchase.user.firstName} {purchase.user.lastName}
                  </h4>

                  <p className="text-sm text-gray-500">{purchase.user.email}</p>

                  <p className="text-xs text-gray-400">₹{purchase.amount}</p>
                </div>
              ))
            )}

            <div className="flex justify-center">
              <Button
                type="button"
                onClick={() => setOpenModel(false)}
                className="mt-4 px-4 py-2 h-auto bg-red-500 text-white rounded-xl cursor-pointer hover:bg-red-600"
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
