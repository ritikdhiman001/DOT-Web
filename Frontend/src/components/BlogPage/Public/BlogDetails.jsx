import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import DOMPurify from "dompurify";
import { Calendar, User, ArrowLeft, Clock, BookOpen } from "lucide-react";
import { apiBaseUrl } from "@/utils/common";

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${apiBaseUrl}/api/blogs/${id}`);
        setBlog(res.data.data);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to fetch blog");
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading)
    return (
      <div className="theme-page w-full min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="theme-muted font-medium">Loading article...</p>
      </div>
    );

  if (error || !blog)
    return (
      <div className="theme-page w-full min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <BookOpen size={48} className="text-gray-400" />
        <h2 className="theme-heading text-2xl sm:text-3xl">
          Article Not Found
        </h2>
        <p className="theme-muted">{error}</p>
        <button
          onClick={() => navigate("/insights")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition"
        >
          Back to Insights
        </button>
      </div>
    );

  return (
    <div className="theme-page w-full min-h-screen overflow-x-hidden">
      {/* Navigation */}
      <div className="w-full border-b border-gray-200 dark:border-gray-800">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <button
            onClick={() => navigate("/insights")}
            className="flex items-center gap-2 theme-muted hover:text-blue-600 transition font-medium"
          >
            <ArrowLeft size={18} />
            Back to Insights
          </button>
        </div>
      </div>

      {/* Blog Header */}
      <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-16 pb-10">
        <div className="w-full text-center">
          <span className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-5 py-2 rounded-full text-sm font-semibold mb-7">
            <BookOpen size={15} />
            {blog.tag}
          </span>

          <h1 className="theme-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight tracking-tight mb-7 break-words">
            {blog.title}
          </h1>

          <p className="theme-text text-base md:text-lg leading-8 max-w-3xl mx-auto mb-8 break-words">
            {blog.description}
          </p>

          {/* Blog Information */}
          <div className="flex flex-wrap justify-center items-center gap-x-7 gap-y-4 theme-muted text-sm border-y border-gray-200 dark:border-gray-800 py-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 shrink-0 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600">
                <User size={17} />
              </div>
              <div className="text-left">
                <p className="text-xs theme-muted">Written by</p>
                <p className="theme-heading font-semibold">{blog.author}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Calendar size={17} className="text-blue-600 shrink-0" />
              <div className="text-left">
                <p className="text-xs theme-muted">Published on</p>
                <p className="theme-heading font-semibold">
                  {new Date(blog.createdAt).toLocaleDateString("en-GB")}
                </p>
              </div>
            </div>

            {blog.duration && (
              <div className="flex items-center gap-2">
                <Clock size={17} className="text-blue-600 shrink-0" />
                <div className="text-left">
                  <p className="text-xs theme-muted">Reading time</p>
                  <p className="theme-heading font-semibold">{blog.duration}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hero Image */}
      {blog.image && (
        <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 md:pb-12">
          <div className="w-full overflow-hidden rounded-2xl md:rounded-3xl shadow-xl">
            <img
              src={blog.image}
              alt={blog.title}
              className="block w-full h-auto max-h-[550px] object-cover"
            />
          </div>
        </section>
      )}

      {/* Blog Content */}
      <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-20">
        <article className="theme-card w-full min-w-0 rounded-2xl p-4 sm:p-6 md:p-10 lg:p-12">
          <div className="flex items-center gap-3 mb-8">
            <span className="w-1 h-8 shrink-0 rounded-full bg-blue-600" />
            <h2 className="theme-heading text-xl md:text-2xl">
              Article Overview
            </h2>
          </div>

          <p className="theme-text text-base sm:text-lg leading-8 sm:leading-9 mb-10 break-words">
            {blog.description}
          </p>

          <div className="border-t border-gray-200 dark:border-gray-800 pt-9">
            <div
              className="blog-content w-full min-w-0 max-w-full overflow-hidden text-gray-700 dark:text-gray-200 leading-8"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(blog.content || ""),
              }}
            />
          </div>

          {/* Bottom Navigation */}
          <div className="border-t border-gray-200 dark:border-gray-800 mt-12 pt-8">
            <button
              onClick={() => navigate("/insights")}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 sm:px-6 py-3 rounded-xl font-semibold transition-all hover:-translate-y-0.5"
            >
              <ArrowLeft size={18} />
              Explore More Articles
            </button>
          </div>
        </article>
      </section>
    </div>
  );
};

export default BlogDetails;
