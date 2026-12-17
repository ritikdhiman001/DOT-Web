import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  Award,
  Clock3,
  ArrowRight,
  UserRound,
  Mail,
  Phone,
  Hash,
  TrendingUp,
  CalendarDays,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import api from "@/utils/axios";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const StudentDashboard = () => {
  const { user, purchasedCourses, loading } = useAuth();

  const [courseStatuses, setCourseStatuses] = useState({});
  const [checkingProgress, setCheckingProgress] = useState(true);

  // Only paid courses
  const paidOrders = useMemo(
    () => purchasedCourses?.filter((order) => order.status === "PAID") || [],
    [purchasedCourses],
  );

  const courses = useMemo(
    () => paidOrders.map((order) => order.course).filter(Boolean),
    [paidOrders],
  );

  // Fetch course progress
  useEffect(() => {
    const checkProgress = async () => {
      if (loading) return;

      if (!courses.length) {
        setCourseStatuses({});
        setCheckingProgress(false);
        return;
      }

      setCheckingProgress(true);

      try {
        const results = await Promise.all(
          courses.map(async (course) => {
            try {
              const response = await api.get(
                `/api/course/${course.id}/learning`,
              );

              const modules = response.data.data?.modules || [];
              const lessons = modules.flatMap((module) => module.lessons || []);

              const completedLessons = lessons.filter(
                (lesson) => lesson.isCompleted,
              ).length;

              return {
                courseId: course.id,
                totalLessons: lessons.length,
                completedLessons,
                isCompleted:
                  lessons.length > 0 && completedLessons === lessons.length,
                progress:
                  lessons.length > 0
                    ? Math.round((completedLessons / lessons.length) * 100)
                    : 0,
              };
            } catch (error) {
              console.error(`Progress error for course ${course.id}:`, error);

              return {
                courseId: course.id,
                totalLessons: 0,
                completedLessons: 0,
                isCompleted: false,
                progress: 0,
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

    checkProgress();
  }, [courses, loading]);

  // Dashboard statistics
  const stats = useMemo(() => {
    const completedCourses = courses.filter(
      (course) => courseStatuses[course.id]?.isCompleted,
    ).length;

    const inProgressCourses = courses.filter((course) => {
      const status = courseStatuses[course.id];

      return status && status.progress > 0 && !status.isCompleted;
    }).length;

    const totalLessons = Object.values(courseStatuses).reduce(
      (total, status) => total + status.totalLessons,
      0,
    );

    const completedLessons = Object.values(courseStatuses).reduce(
      (total, status) => total + status.completedLessons,
      0,
    );

    const overallProgress =
      totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    return {
      enrolled: courses.length,
      completed: completedCourses,
      inProgress: inProgressCourses,
      certificates: completedCourses,
      overallProgress,
      totalLessons,
      completedLessons,
    };
  }, [courses, courseStatuses]);

  const continueCourse = courses.find(
    (course) => !courseStatuses[course.id]?.isCompleted,
  );

  const recentCourses = [...paidOrders].slice(0, 4);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading Skeleton
  if (loading || checkingProgress) {
    return (
      <div className="min-h-screen bg-gray-50/70 dark:bg-gray-950 pt-32 pb-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto space-y-7">
          {/* WELCOME SECTION SKELETON */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-3">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-8 w-64 max-w-full" />
              <Skeleton className="h-4 w-80 max-w-full" />
            </div>

            <Skeleton className="h-10 w-36 rounded-lg" />
          </div>

          {/* OVERVIEW CARDS SKELETON */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((item) => (
              <Card
                key={item}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0"
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-3">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-8 w-12" />
                    </div>

                    <Skeleton className="h-12 w-12 rounded-xl" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* PROFILE + LEARNING PROGRESS SKELETON */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* STUDENT INFORMATION */}
            <Card className="lg:col-span-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-20" />
                </div>

                <div className="flex items-center gap-3">
                  <Skeleton className="h-14 w-14 rounded-full" />

                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>

                {[1, 2, 3].map((item) => (
                  <div key={item} className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-48 max-w-full" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* OVERALL LEARNING PROGRESS */}
            <Card className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
              <CardContent className="p-5 md:p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-56" />
                    <Skeleton className="h-4 w-64" />
                  </div>

                  <Skeleton className="h-12 w-12 rounded-xl" />
                </div>

                <div className="flex justify-between">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-8 w-16" />
                </div>

                <Skeleton className="h-3 w-full rounded-full" />

                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-20 rounded-lg" />
                  <Skeleton className="h-20 rounded-lg" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CONTINUE LEARNING SKELETON */}
          <Card className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-44" />
                  <Skeleton className="h-4 w-52" />
                </div>

                <Skeleton className="h-4 w-16" />
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <Skeleton className="w-full sm:w-52 h-36 rounded-xl shrink-0" />

                <div className="flex-1 w-full space-y-4">
                  <Skeleton className="h-5 w-52" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-2 w-full rounded-full" />
                  <Skeleton className="h-10 w-40 rounded-lg" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* RECENT COURSES SKELETON */}
          <Card className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-56" />
                </div>

                <Skeleton className="h-6 w-6 rounded-full" />
              </div>

              <div className="space-y-3">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0 w-full">
                      <Skeleton className="w-14 h-14 rounded-lg shrink-0" />

                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48 max-w-full" />
                        <Skeleton className="h-3 w-36" />
                      </div>
                    </div>

                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Enrolled Courses",
      value: stats.enrolled,
      icon: BookOpen,
      color: "text-blue-700 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/50",
    },
    {
      title: "Completed Courses",
      value: stats.completed,
      icon: GraduationCap,
      color: "text-green-700 dark:text-green-400",
      bg: "bg-green-50 dark:bg-green-950/50",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: Clock3,
      color: "text-amber-700 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950/50",
    },
    {
      title: "Certificates Earned",
      value: stats.certificates,
      icon: Award,
      color: "text-purple-700 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-purple-950/50",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/70 dark:bg-gray-950 pt-32 pb-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-7">
        {/* WELCOME SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400 mb-2">
              STUDENT DASHBOARD
            </p>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Welcome back, {user?.firstName || "Student"}!
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Here's an overview of your learning journey.
            </p>
          </div>

          <Button
            asChild
            className="bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg h-10"
          >
            <Link to="/courses">
              Explore Courses
              <ArrowRight size={16} />
            </Link>
          </Button>
        </div>

        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.title}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0"
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {item.title}
                      </p>

                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                        {item.value}
                      </h2>
                    </div>

                    <div className={`p-3 rounded-xl ${item.bg}`}>
                      <Icon size={24} className={item.color} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* PROFILE + LEARNING PROGRESS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* STUDENT INFORMATION */}
          <Card className="lg:col-span-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Student Information
                </h2>

                <Link
                  to="/profile"
                  className="text-xs font-semibold text-blue-800 dark:text-blue-400 hover:underline"
                >
                  Edit Profile
                </Link>
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div className="h-14 w-14 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                  <UserRound
                    size={28}
                    className="text-blue-800 dark:text-blue-400"
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white truncate">
                    {user?.firstName} {user?.lastName || ""}
                  </h3>

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {user?.role || "Student"}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  {
                    icon: Hash,
                    label: "DOT Number",
                    value: user?.dotNumber,
                  },
                  {
                    icon: Mail,
                    label: "Email Address",
                    value: user?.email,
                  },
                  {
                    icon: Phone,
                    label: "Phone Number",
                    value: user?.phone,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <Icon
                        size={17}
                        className="text-gray-400 mt-0.5 shrink-0"
                      />

                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.label}
                        </p>

                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 break-all mt-0.5">
                          {item.value || "Not provided"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* OVERALL LEARNING PROGRESS */}
          <Card className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
            <CardContent className="p-5 md:p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Overall Learning Progress
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Track your learning achievements.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50">
                  <TrendingUp
                    size={23}
                    className="text-blue-800 dark:text-blue-400"
                  />
                </div>
              </div>

              <div className="flex items-end justify-between mb-3">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Course completion
                </span>

                <span className="text-3xl font-bold text-blue-900 dark:text-blue-400">
                  {stats.overallProgress}%
                </span>
              </div>

              <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-800 dark:bg-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${stats.overallProgress}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-7">
                <div className="bg-gray-50 dark:bg-gray-800/70 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Completed Lessons
                  </p>

                  <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                    {stats.completedLessons}
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800/70 rounded-lg p-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Total Lessons
                  </p>

                  <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                    {stats.totalLessons}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CONTINUE LEARNING */}
        <Card className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
          <CardContent className="p-5 md:p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Continue Learning
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Pick up where you left off.
                </p>
              </div>

              <Link
                to="/purchasescourse"
                className="text-sm font-semibold text-blue-800 dark:text-blue-400 hover:underline"
              >
                View All
              </Link>
            </div>

            {continueCourse ? (
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <img
                  src={continueCourse.image}
                  alt={continueCourse.title}
                  className="w-full sm:w-52 h-36 object-cover rounded-xl bg-gray-100 dark:bg-gray-800"
                />

                <div className="flex-1 w-full">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">
                    {continueCourse.title}
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">
                    {continueCourse.description}
                  </p>

                  <div className="flex justify-between text-xs mt-5 mb-2">
                    <span className="text-gray-500 dark:text-gray-400">
                      Learning Progress
                    </span>

                    <span className="font-semibold text-blue-800 dark:text-blue-400">
                      {courseStatuses[continueCourse.id]?.progress || 0}%
                    </span>
                  </div>

                  <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-800 dark:bg-blue-500 rounded-full"
                      style={{
                        width: `${courseStatuses[continueCourse.id]?.progress || 0}%`,
                      }}
                    />
                  </div>

                  <Button
                    asChild
                    className="mt-5 h-10 bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 text-white rounded-lg"
                  >
                    <Link to={`/course/${continueCourse.id}`}>
                      Continue Learning
                      <ArrowRight size={16} />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen size={35} className="mx-auto text-gray-400 mb-3" />

                <p className="font-semibold text-gray-800 dark:text-gray-200">
                  No course to continue
                </p>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Explore courses and start your learning journey.
                </p>

                <Button asChild className="mt-4 bg-blue-900 text-white">
                  <Link to="/courses">Explore Courses</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* RECENT PURCHASES */}
        <Card className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm rounded-xl gap-0 py-0">
          <CardContent className="p-5 md:p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Recent Courses
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Your recently purchased courses.
                </p>
              </div>

              <CalendarDays
                size={22}
                className="text-blue-800 dark:text-blue-400"
              />
            </div>

            {recentCourses.length > 0 ? (
              <div className="space-y-3">
                {recentCourses.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between border-b border-gray-100 dark:border-gray-800 last:border-0 pb-3 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={order.course?.image}
                        alt={order.course?.title}
                        className="w-14 h-14 rounded-lg object-cover bg-gray-100 dark:bg-gray-800"
                      />

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-1">
                          {order.course?.title}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Purchased: {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/course/${order.course?.id}`}
                      className="text-sm font-semibold text-blue-800 dark:text-blue-400 hover:underline shrink-0"
                    >
                      View Course
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-6">
                No purchased courses found.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboard;
