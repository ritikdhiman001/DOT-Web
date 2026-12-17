import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  CirclePlay,
  LoaderCircle,
  LockKeyhole,
  Menu,
  ChevronRight,
  Play,
  Award,
  Download,
} from "lucide-react";

import { apiBaseUrl } from "@/utils/common";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import DOMPurify from "dompurify";

const getYoutubeEmbedUrl = (url) => {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();

    let videoId = "";

    if (hostname === "youtu.be") {
      videoId = parsedUrl.pathname.split("/").filter(Boolean)[0];
    } else if (
      hostname === "youtube.com" ||
      hostname.endsWith(".youtube.com")
    ) {
      videoId =
        parsedUrl.searchParams.get("v") ||
        parsedUrl.pathname.split("/").filter(Boolean).pop();
    } else {
      return "";
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId || "")) {
      return "";
    }

    return `https://www.youtube.com/embed/${videoId}`;
  } catch {
    return "";
  }
};

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProgress, setSavingProgress] = useState(false);
  const [downloadingCertificate, setDownloadingCertificate] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedModules, setExpandedModules] = useState({});

  const allLessons = useMemo(() => {
    return (
      course?.modules?.flatMap((module) =>
        module.lessons.map((lesson) => ({
          ...lesson,
          moduleTitle: module.title,
        })),
      ) || []
    );
  }, [course]);

  const currentIndex = allLessons.findIndex(
    (lesson) => lesson.id === activeLesson?.id,
  );

  const completedCount = completedLessons.length;

  const progressPercentage = allLessons.length
    ? Math.min(100, Math.round((completedCount / allLessons.length) * 100))
    : 0;

  const isCourseCompleted =
    allLessons.length > 0 && completedCount === allLessons.length;

  // FETCH PURCHASED COURSE
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        setLoading(true);
        setError("");

        const response = await axios.get(
          `${apiBaseUrl}/api/course/${id}/learning`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const courseData = response.data.data;

        setCourse(courseData);

        const lessons =
          courseData.modules?.flatMap((module) => module.lessons) || [];

        const completed = lessons
          .filter((lesson) => lesson.isCompleted)
          .map((lesson) => lesson.id);

        setCompletedLessons(completed);

        if (lessons.length > 0) {
          setActiveLesson(lessons[0]);
        } else {
          setActiveLesson(null);
        }

        setExpandedModules(
          Object.fromEntries(
            courseData.modules.map((module) => [module.id, true]),
          ),
        );
      } catch (err) {
        console.error("Course Fetch Error:", err);

        if (err.response?.status === 401) {
          navigate("/login");
        } else if (err.response?.status === 403) {
          setError("You have not purchased this course.");
        } else if (err.response?.status === 404) {
          setError("Course not found.");
        } else {
          setError("Unable to load course. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id, navigate]);

  // MARK LESSON COMPLETE / INCOMPLETE
  const handleLessonProgress = async () => {
    if (!activeLesson || savingProgress) return;

    const isCompleted = !completedLessons.includes(activeLesson.id);

    try {
      setSavingProgress(true);

      const token = localStorage.getItem("token");

      await axios.put(
        `${apiBaseUrl}/api/course/lessons/${activeLesson.id}/progress`,
        { isCompleted },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setCompletedLessons((prev) =>
        isCompleted
          ? [...prev, activeLesson.id]
          : prev.filter((lessonId) => lessonId !== activeLesson.id),
      );
    } catch (err) {
      console.error("Progress Update Error:", err);
      alert(err.response?.data?.message || "Unable to update progress.");
    } finally {
      setSavingProgress(false);
    }
  };

  // DOWNLOAD COURSE CERTIFICATE
  const handleDownloadCertificate = async () => {
    if (!isCourseCompleted || downloadingCertificate) return;

    try {
      setDownloadingCertificate(true);

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${apiBaseUrl}/api/course/${id}/certificate/download`,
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
      link.download = `certificate-${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("Certificate Download Error:", err);

      let message = "Unable to download certificate. Please try again.";

      if (err.response?.data instanceof Blob) {
        try {
          const errorData = JSON.parse(await err.response.data.text());
          message = errorData.message || message;
        } catch {
          // Keep default error message
        }
      } else if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.message) {
        message = err.message;
      }

      alert(message);
    } finally {
      setDownloadingCertificate(false);
    }
  };

  const selectLesson = (lesson) => {
    setActiveLesson(lesson);
    setSidebarOpen(false);
  };

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      selectLesson(allLessons[currentIndex - 1]);
    }
  };

  const goToNext = () => {
    if (currentIndex < allLessons.length - 1) {
      selectLesson(allLessons[currentIndex + 1]);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="animate-spin text-blue-600" size={38} />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Loading your course...
          </p>
        </div>
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
        <Card className="w-full max-w-md border-gray-200 dark:border-gray-800 dark:bg-gray-900">
          <CardContent className="p-7 text-center">
            <LockKeyhole size={42} className="mx-auto mb-4 text-red-500" />

            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Course Access Denied
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {error}
            </p>

            <Button
              className="mt-5"
              onClick={() => navigate("/purchasescourse")}
            >
              My Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="min-h-screen pt-26 bg-gray-50 dark:bg-gray-950">
      {/* HEADER */}
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/purchasescourse")}
              aria-label="Back to my courses"
            >
              <ArrowLeft size={19} />
            </Button>

            <div className="min-w-0">
              <h1 className="font-semibold text-sm md:text-base text-gray-900 dark:text-white truncate">
                {course.title}
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                My Learning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block text-right">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Course Progress
              </p>
              <p className="text-sm font-semibold text-blue-600">
                {progressPercentage}%
              </p>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle course content"
            >
              <Menu size={19} />
            </Button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-[1600px] mx-auto flex relative">
        {/* LESSON AREA */}
        <main className="flex-1 min-w-0 p-4 md:p-6 lg:p-8">
          {activeLesson ? (
            <>
              {/* VIDEO PLAYER */}
              <div className="w-full overflow-hidden rounded-xl bg-black aspect-video">
                {getYoutubeEmbedUrl(activeLesson.videoUrl) ? (
                  <iframe
                    className="w-full h-full"
                    src={getYoutubeEmbedUrl(activeLesson.videoUrl)}
                    title={activeLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white gap-3">
                    <Play size={40} />
                    <p className="text-sm">Invalid YouTube video URL</p>
                  </div>
                )}
              </div>

              {/* LESSON DETAILS */}
              <div className="mt-6">
                <p className="text-xs font-medium text-blue-600 mb-2">
                  {activeLesson.moduleTitle ||
                    course.modules.find((module) =>
                      module.lessons.some(
                        (lesson) => lesson.id === activeLesson.id,
                      ),
                    )?.title}
                </p>

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                  {activeLesson.title}
                </h2>

                {/* LESSON CONTENT */}
                <Card className="mt-5 border-gray-200 dark:border-gray-800 dark:bg-gray-900">
                  <CardContent className="p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <BookOpen size={18} className="text-blue-600" />
                      <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                        Lesson Content
                      </h3>
                    </div>

                    {activeLesson.content ? (
                      <div
                        className="prose prose-sm max-w-none dark:prose-invert"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(
                            activeLesson.content || "",
                          ),
                        }}
                      />
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        No additional content available for this lesson.
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* COMPLETE LESSON */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant={
                      completedLessons.includes(activeLesson.id)
                        ? "secondary"
                        : "default"
                    }
                    disabled={savingProgress}
                    onClick={handleLessonProgress}
                  >
                    {savingProgress ? (
                      <LoaderCircle className="animate-spin" />
                    ) : completedLessons.includes(activeLesson.id) ? (
                      <CheckCircle2 />
                    ) : (
                      <Check />
                    )}

                    {completedLessons.includes(activeLesson.id)
                      ? "Mark as Incomplete"
                      : "Mark as Complete"}
                  </Button>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      disabled={currentIndex <= 0}
                      onClick={goToPrevious}
                    >
                      <ArrowLeft size={16} />
                      Previous
                    </Button>

                    <Button
                      disabled={currentIndex === allLessons.length - 1}
                      onClick={goToNext}
                    >
                      Next
                      <ArrowRight size={16} />
                    </Button>
                  </div>
                </div>

                {/* COURSE COMPLETION / CERTIFICATE */}
                {isCourseCompleted && (
                  <Card className="mt-6 border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30">
                    <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-full bg-green-100 dark:bg-green-900/50 p-2">
                          <Award
                            className="text-green-600 dark:text-green-400"
                            size={24}
                          />
                        </div>

                        <div>
                          <h3 className="font-semibold text-base text-green-800 dark:text-green-300">
                            Congratulations! Course Completed
                          </h3>
                          <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                            You have successfully completed all lessons. Your
                            certificate is ready.
                          </p>
                        </div>
                      </div>

                      <Button
                        onClick={handleDownloadCertificate}
                        disabled={downloadingCertificate}
                        className="shrink-0"
                      >
                        {downloadingCertificate ? (
                          <LoaderCircle className="animate-spin" />
                        ) : (
                          <Download size={17} />
                        )}

                        {downloadingCertificate
                          ? "Downloading..."
                          : "Download Certificate"}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          ) : (
            <Card className="border-gray-200 dark:border-gray-800 dark:bg-gray-900">
              <CardContent className="py-16 text-center">
                <BookOpen size={40} className="mx-auto text-gray-400 mb-3" />
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  No lessons available yet
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Course lessons will appear here once the instructor adds them.
                </p>
              </CardContent>
            </Card>
          )}
        </main>

        {/* MOBILE SIDEBAR OVERLAY */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* COURSE SIDEBAR */}
        <aside
          className={`
            fixed lg:sticky top-0 right-0 z-50 lg:z-auto
            h-screen lg:h-[calc(100vh-57px)]
            w-[310px] sm:w-[350px] lg:w-[360px]
            shrink-0 bg-white dark:bg-gray-900
            border-l border-gray-200 dark:border-gray-800
            overflow-y-auto transition-transform duration-300
            ${sidebarOpen ? "translate-x-0" : "translate-x-full"}
            lg:translate-x-0
          `}
        >
          <div className="p-5 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                Course Content
              </h3>

              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-gray-500"
                aria-label="Close course content"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-gray-500 dark:text-gray-400">
                {completedCount} of {allLessons.length} lessons completed
              </span>
              <span className="font-semibold text-blue-600">
                {progressPercentage}%
              </span>
            </div>

            <div className="mt-2 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            {isCourseCompleted && (
              <div className="mt-4">
                <Button
                  onClick={handleDownloadCertificate}
                  disabled={downloadingCertificate}
                  className="w-full"
                >
                  {downloadingCertificate ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <Download size={17} />
                  )}

                  {downloadingCertificate
                    ? "Downloading..."
                    : "Download Certificate"}
                </Button>
              </div>
            )}
          </div>

          {/* MODULES */}
          <div className="p-3">
            {course.modules.map((module, index) => {
              const isExpanded = expandedModules[module.id];

              const moduleCompleted = module.lessons.filter((lesson) =>
                completedLessons.includes(lesson.id),
              ).length;

              return (
                <div
                  key={module.id}
                  className="mb-3 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden"
                >
                  <button
                    onClick={() => toggleModule(module.id)}
                    className="w-full flex items-center justify-between gap-3 p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Module {index + 1}
                      </p>

                      <h4 className="font-semibold text-sm text-gray-900 dark:text-white mt-1">
                        {module.title}
                      </h4>

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {moduleCompleted}/{module.lessons.length} completed
                      </p>
                    </div>

                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-gray-500 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="border-t border-gray-200 dark:border-gray-800">
                      {module.lessons.map((lesson, lessonIndex) => {
                        const isActive = activeLesson?.id === lesson.id;
                        const isCompleted = completedLessons.includes(
                          lesson.id,
                        );

                        return (
                          <button
                            key={lesson.id}
                            onClick={() =>
                              selectLesson({
                                ...lesson,
                                moduleTitle: module.title,
                              })
                            }
                            className={`
                              w-full flex items-start gap-3 p-3 text-left
                              border-b last:border-b-0 border-gray-100
                              dark:border-gray-800 transition-colors
                              ${
                                isActive
                                  ? "bg-blue-50 dark:bg-blue-950/40"
                                  : "hover:bg-gray-50 dark:hover:bg-gray-800"
                              }
                            `}
                          >
                            <div className="mt-0.5">
                              {isCompleted ? (
                                <CheckCircle2
                                  size={17}
                                  className="text-green-600"
                                />
                              ) : isActive ? (
                                <CirclePlay
                                  size={17}
                                  className="text-blue-600"
                                />
                              ) : (
                                <Play size={16} className="text-gray-400" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-medium ${
                                  isActive
                                    ? "text-blue-700 dark:text-blue-400"
                                    : "text-gray-700 dark:text-gray-200"
                                }`}
                              >
                                {lessonIndex + 1}. {lesson.title}
                              </p>

                              {isCompleted && (
                                <span className="text-[11px] text-green-600 mt-1 inline-block">
                                  Completed
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}

                      {module.lessons.length === 0 && (
                        <p className="p-3 text-xs text-gray-500 dark:text-gray-400">
                          No lessons added yet.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseDetails;
