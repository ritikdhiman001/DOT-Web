import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { CheckCircle2 } from "lucide-react";
import CardSkeleton from "@/skeleton/CardSkeleton";
import { apiBaseUrl } from "@/utils/common";
import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const MandatoryCourse = ({
  title,
  description,
  search = "",
  filter = "All",
}) => {
  const { addToCart, cart } = useCart();
  const navigate = useNavigate();

  const { purchasedCourses = [], loading: authLoading } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseStatuses, setCourseStatuses] = useState({});
  const [checkingProgress, setCheckingProgress] = useState(true);

  // FETCH ALL COURSES
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${apiBaseUrl}/api/courses`);
        setCourses(res.data.data || []);
      } catch (error) {
        console.error("Failed to load courses", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // CHECK PURCHASED COURSE PROGRESS
  useEffect(() => {
    if (authLoading) return;

    let isMounted = true;

    const checkCourseProgress = async () => {
      const token = localStorage.getItem("token");

      if (!token || purchasedCourses.length === 0) {
        if (isMounted) {
          setCourseStatuses({});
          setCheckingProgress(false);
        }
        return;
      }

      setCheckingProgress(true);

      try {
        const results = await Promise.all(
          purchasedCourses.map(async (order) => {
            const courseId = order.courseId || order.course?.id;

            if (!courseId) return null;

            try {
              const response = await axios.get(
                `${apiBaseUrl}/api/course/${courseId}/learning`,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                },
              );

              const courseData =
                response.data.data || response.data.course || response.data;

              const modules = courseData.modules || [];

              const lessons = modules.flatMap((module) => module.lessons || []);

              const completedLessons = lessons.filter(
                (lesson) => lesson.isCompleted === true,
              ).length;

              return {
                courseId: String(courseId),
                isCompleted:
                  lessons.length > 0 && completedLessons === lessons.length,
                totalLessons: lessons.length,
                completedLessons,
              };
            } catch (error) {
              console.error(
                `Progress check failed for course ${courseId}:`,
                error,
              );

              return {
                courseId: String(courseId),
                isCompleted: false,
                totalLessons: 0,
                completedLessons: 0,
              };
            }
          }),
        );

        if (isMounted) {
          const statusMap = {};

          results.filter(Boolean).forEach((result) => {
            statusMap[result.courseId] = result;
          });

          setCourseStatuses(statusMap);
        }
      } finally {
        if (isMounted) {
          setCheckingProgress(false);
        }
      }
    };

    checkCourseProgress();

    return () => {
      isMounted = false;
    };
  }, [purchasedCourses, authLoading]);

  // CHECK COURSE IN CART
  const isInCart = (courseId) => {
    return cart.some((item) => String(item.id) === String(courseId));
  };

  // CHECK COURSE ALREADY PURCHASED
  const isPurchased = (courseId) => {
    return purchasedCourses.some(
      (order) =>
        String(order.courseId || order.course?.id) === String(courseId),
    );
  };

  // FILTER COURSES
  const filteredCourses = useMemo(() => {
    if (!courses || courses.length === 0) return [];

    return courses.filter((course) => {
      const matchesSearch = search
        ? course.title.toLowerCase().includes(search.toLowerCase())
        : true;

      const matchesFilter = filter === "All" ? true : course.type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [courses, search, filter]);

  if (loading || authLoading || checkingProgress) {
    return (
      <section className="w-full min-w-0 overflow-hidden bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 py-7 md:py-9">
        <div className="w-full max-w-4xl mx-auto text-center mb-7">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            {title}
          </h1>

          {description && (
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2">
              {description}
            </p>
          )}
        </div>

        <CardSkeleton />
      </section>
    );
  }

  return (
    <section className="w-full min-w-0 overflow-hidden bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 py-7 md:py-9 transition-colors duration-300">
      {/* Heading */}
      <div className="w-full max-w-4xl mx-auto text-center mb-7">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>

        {description && (
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2">
            {description}
          </p>
        )}
      </div>

      {/* Courses */}
      <div className="w-full max-w-7xl mx-auto">
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {filteredCourses.map((course) => {
              const itemExists = isInCart(course.id);
              const alreadyPurchased = isPurchased(course.id);

              const status = courseStatuses[String(course.id)];
              const isCompleted = status?.isCompleted === true;

              return (
                <div
                  key={course.id}
                  className="min-w-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 overflow-hidden flex flex-col"
                >
                  {/* Course Image */}
                  <div className="relative w-full h-40 sm:h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <img
                      src={course.image}
                      alt={course.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://via.placeholder.com/400x200";
                      }}
                    />

                    {isCompleted && (
                      <div className="absolute top-3 left-3">
                        <span className="flex items-center gap-1.5 bg-green-600 text-white text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-sm">
                          <CheckCircle2 size={13} />
                          Completed
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Course Details */}
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h3>

                    <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm leading-relaxed line-clamp-3 flex-1">
                      {course.description}
                    </p>

                    {/* Price and Button */}
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Price
                        </span>

                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                          {course.type === "Free" ? "Free" : `$${course.price}`}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (alreadyPurchased) {
                            navigate(`/course/${course.id}`);
                          } else if (itemExists) {
                            navigate("/cart");
                          } else {
                            addToCart(course);
                          }
                        }}
                        className={`w-full py-2.5 rounded-lg active:scale-[0.98] transition-all font-semibold text-sm cursor-pointer ${
                          isCompleted
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "bg-blue-800 hover:bg-blue-900 dark:bg-blue-700 dark:hover:bg-blue-600 text-white"
                        }`}
                      >
                        {alreadyPurchased
                          ? isCompleted
                            ? "View Course"
                            : "Continue Learning"
                          : itemExists
                            ? "Go to Cart"
                            : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              No courses found.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default MandatoryCourse;
