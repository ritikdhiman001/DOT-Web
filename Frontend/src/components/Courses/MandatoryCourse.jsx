import { useEffect, useMemo, useState } from "react";
import axios from "axios";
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
  const { purchasedCourses } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${apiBaseUrl}/api/courses`);
        setCourses(res.data.data);
      } catch (error) {
        console.error("Failed to load courses", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const isInCart = (courseId) => {
    return cart.some((item) => item.id === courseId);
  };

  const isPurchased = (courseId) => {
    return purchasedCourses.some((order) => order.courseId === courseId);
  };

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
        {loading ? (
          <CardSkeleton />
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {filteredCourses.map((course) => {
              const itemExists = isInCart(course.id);
              const alreadyPurchased = isPurchased(course.id);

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
                        className="w-full bg-blue-800 hover:bg-blue-900 dark:bg-blue-700 dark:hover:bg-blue-600 text-white py-2.5 rounded-lg active:scale-[0.98] transition-all font-semibold text-sm cursor-pointer"
                      >
                        {alreadyPurchased
                          ? "Start Learning"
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
