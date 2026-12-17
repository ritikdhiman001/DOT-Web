import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  LoaderCircle,
  BookOpen,
  GraduationCap,
  Award,
  Download,
  CheckCircle2,
} from "lucide-react";

import { apiBaseUrl } from "@/utils/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

const PurchasesCourse = () => {
  const { purchasedCourses, loading } = useAuth();

  const courses =
    purchasedCourses?.map((order) => order.course).filter(Boolean) || [];

  const [courseStatuses, setCourseStatuses] = useState({});
  const [checkingProgress, setCheckingProgress] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  // CHECK COURSE COMPLETION
  useEffect(() => {
    const checkCoursesProgress = async () => {
      if (!purchasedCourses?.length) {
        setCheckingProgress(false);
        return;
      }

      const token = localStorage.getItem("token");

      if (!token) {
        setCheckingProgress(false);
        return;
      }

      setCheckingProgress(true);

      try {
        const results = await Promise.all(
          purchasedCourses
            .map((order) => order.course)
            .filter(Boolean)
            .map(async (course) => {
              try {
                const response = await axios.get(
                  `${apiBaseUrl}/api/course/${course.id}/learning`,
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  },
                );

                const modules = response.data.data.modules || [];

                const lessons = modules.flatMap(
                  (module) => module.lessons || [],
                );

                const completedCount = lessons.filter(
                  (lesson) => lesson.isCompleted,
                ).length;

                return {
                  courseId: course.id,
                  isCompleted:
                    lessons.length > 0 && completedCount === lessons.length,
                  totalLessons: lessons.length,
                  completedLessons: completedCount,
                };
              } catch (error) {
                console.error(
                  `Progress check failed for course ${course.id}:`,
                  error,
                );

                return {
                  courseId: course.id,
                  isCompleted: false,
                  totalLessons: 0,
                  completedLessons: 0,
                };
              }
            }),
        );

        const statusMap = {};

        results.forEach((result) => {
          statusMap[result.courseId] = result;
        });

        setCourseStatuses(statusMap);
      } finally {
        setCheckingProgress(false);
      }
    };

    if (!loading) {
      checkCoursesProgress();
    }
  }, [purchasedCourses, loading]);

  // DOWNLOAD CERTIFICATE
  const handleDownloadCertificate = async (courseId) => {
    try {
      setDownloadingId(courseId);

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${apiBaseUrl}/api/course/${courseId}/certificate/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const contentType = response.headers["content-type"];

      if (!contentType?.includes("application/pdf")) {
        throw new Error("Unable to generate certificate PDF.");
      }

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `certificate-${courseId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Certificate Download Error:", error);

      let message = "Unable to download certificate. Please try again.";

      if (error.response?.data instanceof Blob) {
        try {
          const errorData = JSON.parse(await error.response.data.text());

          message = errorData.message || message;
        } catch {
          // Use default message
        }
      } else if (error.message) {
        message = error.message;
      }

      alert(message);
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading || checkingProgress) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <LoaderCircle
          size={36}
          className="animate-spin text-blue-700 dark:text-blue-400"
        />
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-6 transition-colors duration-300">
        <div className="w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-950 flex items-center justify-center mb-5">
          <GraduationCap
            size={40}
            className="text-blue-800 dark:text-blue-400"
          />
        </div>

        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2 text-center">
          No Courses Yet
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-7 text-center max-w-sm leading-6">
          Looks like you haven't started your learning journey yet. Explore our
          catalog to find the perfect course for you.
        </p>

        <Button
          asChild
          className="bg-blue-900 hover:bg-blue-800 text-white rounded-xl px-7 h-10 text-sm font-semibold shadow-md active:scale-95 transition-all"
        >
          <Link to="/courses">Explore Courses</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-gray-950 py-8 md:py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* PAGE HEADER */}
        <header className="mb-7 md:mb-9">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl md:text-[28px] font-bold text-gray-900 dark:text-white">
                My Courses
              </h1>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Access your purchased courses and continue learning.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg px-3 py-2 w-fit">
              <BookOpen
                size={16}
                className="text-blue-700 dark:text-blue-400"
              />
              <span>
                {courses.length} {courses.length === 1 ? "Course" : "Courses"}
              </span>
            </div>
          </div>
        </header>

        {/* PURCHASED COURSES */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {courses.map((course) => {
            const status = courseStatuses[course.id];
            const isCompleted = status?.isCompleted;

            return (
              <Card
                key={course.id}
                className="group bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-300 overflow-hidden gap-0 py-0"
              >
                {/* COURSE IMAGE */}
                <div className="relative aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <img
                    src={course.image}
                    alt={course.title}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  <div className="absolute top-3 left-3">
                    <span
                      className={`text-white text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-sm ${
                        isCompleted ? "bg-green-600" : "bg-blue-900"
                      }`}
                    >
                      {isCompleted ? "Completed" : "Purchased"}
                    </span>
                  </div>
                </div>

                {/* COURSE CONTENT */}
                <CardContent className="p-4 md:p-5 flex flex-col">
                  <h3 className="font-semibold text-base text-gray-900 dark:text-white line-clamp-2 leading-6 min-h-12">
                    {course.title}
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 leading-5 min-h-10">
                    {course.description}
                  </p>

                  {isCompleted ? (
                    <>
                      {/* COMPLETED PROGRESS */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400">
                            <CheckCircle2 size={15} />
                            Course Completed
                          </span>

                          <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                            100%
                          </span>
                        </div>

                        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full w-full bg-green-600 rounded-full" />
                        </div>
                      </div>

                      {/* COMPLETED COURSE BUTTONS */}
                      <div className="grid grid-cols-2 gap-2 mt-5">
                        <Button
                          asChild
                          className="h-10 bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-semibold"
                        >
                          <Link to={`/course/${course.id}`}>
                            <BookOpen size={16} />
                            View Course
                          </Link>
                        </Button>

                        <Button
                          variant="outline"
                          disabled={downloadingId === course.id}
                          onClick={() => handleDownloadCertificate(course.id)}
                          className="h-10 rounded-lg text-sm font-semibold border-green-600 text-green-700 hover:bg-green-50 dark:text-green-400 dark:border-green-800 dark:hover:bg-green-950"
                        >
                          {downloadingId === course.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : (
                            <Download size={16} />
                          )}

                          {downloadingId === course.id
                            ? "Downloading"
                            : "Certificate"}
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button
                      asChild
                      className="w-full mt-5 h-10 bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-semibold transition-all"
                    >
                      <Link to={`/course/${course.id}`}>Continue Learning</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PurchasesCourse;
