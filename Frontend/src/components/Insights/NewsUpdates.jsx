import { Calendar, User, ArrowRight } from "lucide-react";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { apiBaseUrl } from "@/utils/common";
import { useNavigate } from "react-router-dom";

const NewsUpdates = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB");
  };

  const fetchBlogs = async () => {
    try {
      const res = await axios.get(`${apiBaseUrl}/api/blogs`);
      setBlogs(res.data.data || []);
    } catch (error) {
      toast.error("Unable to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  return (
    <div className="bg-[#F4F8FC] dark:bg-gray-950 text-center pt-10 px-4 md:px-0 transition-colors duration-300">
      <h1 className="md:text-[30px] text-[22px] font-bold text-gray-900 dark:text-white">
        Latest News & Updates
      </h1>

      <p className="md:text-[23px] text-[16px] text-gray-600 dark:text-gray-400 mt-2">
        Stay current on critical FMCSA regulations and safety news
      </p>

      {loading ? (
        <p className="py-16 text-gray-500 dark:text-gray-400">
          Loading blogs...
        </p>
      ) : blogs.length === 0 ? (
        <p className="py-16 text-gray-500 dark:text-gray-400">
          No blogs available right now.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 p-5 md:p-10 gap-6 md:gap-8 max-w-7xl mx-auto">
          {blogs.map((e) => (
            <div
              key={e.id}
              className="border-2 p-5 border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 flex flex-col justify-between hover:border-blue-700 md:hover:scale-105 transition-all duration-300 shadow-sm"
            >
              <div>
                {e.image && (
                  <img
                    src={e.image}
                    alt={e.title}
                    className="w-full h-48 object-cover rounded-xl mb-5"
                  />
                )}

                <div className="flex justify-between items-center mb-4 gap-2">
                  <span className="bg-blue-800 text-white px-4 py-1 rounded-2xl text-[12px] md:text-[14px] font-medium">
                    {e.tag}
                  </span>

                  <span className="text-[12px] md:text-[13px] text-gray-600 dark:text-gray-400">
                    {e.duration}
                  </span>
                </div>

                <div className="text-left">
                  <h2 className="text-[18px] md:text-[19px] font-bold mb-2 leading-tight text-gray-900 dark:text-white">
                    {e.title}
                  </h2>

                  <p className="text-gray-600 dark:text-gray-400 text-[14px] md:text-[16px] line-clamp-3">
                    {e.description}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <hr className="border-gray-200 dark:border-gray-700 mb-4" />

                <div className="flex items-center justify-between text-gray-600 dark:text-gray-400 text-[13px] md:text-[15px]">
                  <p className="flex items-center gap-1">
                    <User
                      size={16}
                      className="text-blue-800 dark:text-blue-400"
                    />
                    {e.author}
                  </p>

                  <p className="flex items-center gap-1">
                    <Calendar
                      size={16}
                      className="text-blue-800 dark:text-blue-400"
                    />
                    {formatDate(e.createdAt)}
                  </p>
                </div>

                <button
                  onClick={() => navigate(`/insights/${e.id}`)}
                  className="w-full border border-gray-400 dark:border-gray-600 text-gray-800 dark:text-gray-200 rounded-2xl px-4 py-2 text-[14px] mt-5 font-semibold hover:bg-blue-800 hover:text-white hover:border-blue-800 dark:hover:border-blue-800 transition-colors cursor-pointer active:scale-95 flex items-center justify-center gap-2"
                >
                  Read More
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NewsUpdates;
