import { useState, useEffect } from "react";
import axios from "axios";
import CourseTable from "./CourseTable";
import AddCourseModel from "./AddCourseModel";
import EditCourse from "./EditCourse";
import CourseContentManagement from "../Courses/CourseContentManagement";
import { Plus, RefreshCcw } from "lucide-react";
import { toast } from "react-toastify";
import { apiBaseUrl } from "@/utils/common";
import adminApi from "@/utils/adminAxios";

import { Button } from "@/components/ui/button";
import SearchBar from "@/components/ui/SearchBar";

const CourseManagement = () => {
  const [open, setOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [contentCourse, setContentCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Fetch Courses
  const fetchCourses = async () => {
    setLoading(true);

    try {
      const res = await axios.get(`${apiBaseUrl}/api/courses`);
      setCourses(res.data.data || []);
    } catch (error) {
      console.error(
        "Failed to fetch courses:",
        error.response?.data || error.message,
      );
      toast.error("Could not load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleEdit = (course) => {
    setSelectedCourse(course);
  };

  const closeModal = () => {
    setSelectedCourse(null);
  };

  // Filter Courses
  const filteredCourses = courses.filter((course) => {
    const searchTerm = search.toLowerCase().trim();

    return (
      course.title?.toLowerCase().includes(searchTerm) ||
      course.description?.toLowerCase().includes(searchTerm)
    );
  });

  // Delete Course
  const deleteCourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      await adminApi.delete(`/api/admin/deleteCourse/${id}`);

      setCourses((prev) => prev.filter((course) => course.id !== id));

      toast.success("Course deleted successfully");
    } catch (error) {
      console.error(
        "Delete Course Error:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to delete course");
    }
  };

  return (
    <div className="w-full min-w-0 max-w-full space-y-3">
      <section className="w-full min-w-0">
        {/* Section Heading and Actions */}
        <div className="mb-3 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              All Courses
            </h3>

            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              View, edit and organize your learning programs.
            </p>
          </div>

          <div className="flex w-full shrink-0 gap-2 sm:w-auto">
            <div className="mb-3 w-full sm:max-w-xs">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search courses..."
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={fetchCourses}
              disabled={loading}
              className="h-8 w-8 shrink-0 border-gray-200 dark:border-gray-700"
              title="Refresh Courses"
            >
              <RefreshCcw size={14} className={loading ? "animate-spin" : ""} />
            </Button>

            <Button
              type="button"
              onClick={() => setOpen(true)}
              className="h-8 flex-1 gap-1.5 bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 sm:flex-none"
            >
              <Plus size={15} />
              Add New Course
            </Button>
          </div>
        </div>

        {/* Search Bar */}

        {/* Course Table */}
        <div className="w-full min-w-0">
          <CourseTable
            courses={filteredCourses}
            onDelete={deleteCourse}
            onEdit={handleEdit}
            onManage={setContentCourse}
            loading={loading}
          />
        </div>
      </section>

      {/* Add Course Modal */}
      {open && (
        <AddCourseModel close={() => setOpen(false)} refresh={fetchCourses} />
      )}

      {/* Edit Course Modal */}
      {selectedCourse && (
        <EditCourse
          course={selectedCourse}
          close={closeModal}
          refresh={fetchCourses}
          setCourses={setCourses}
        />
      )}

      {/* Course Content Management */}
      {contentCourse && (
        <CourseContentManagement
          course={contentCourse}
          close={() => setContentCourse(null)}
        />
      )}
    </div>
  );
};

export default CourseManagement;
