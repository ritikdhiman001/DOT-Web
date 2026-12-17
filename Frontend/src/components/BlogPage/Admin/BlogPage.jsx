import React, { useEffect, useState } from "react";
import AddBlogsModel from "./AddBlogsModel";
import EditBlog from "./EditBlog";
import adminApi from "@/utils/adminAxios";
import { toast } from "react-toastify";

import {
  LoaderCircle,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  User,
  Eye,
  EyeOff,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

const BlogPage = () => {
  const [open, setOpen] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [filter, setFilter] = useState("ALL");

  // Fetch all blogs
  const fetchBlogs = async () => {
    try {
      const res = await adminApi.get("/api/admin/getblog");

      setBlogs(res.data.data || []);
    } catch (error) {
      console.error(
        "Fetch Blogs Error:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Server error. Try again later",
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete blog
  const deleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      await adminApi.delete(`/api/admin/deleteBlog/${id}`);

      setBlogs((prev) => prev.filter((blog) => blog.id !== id));

      toast.success("Blog deleted successfully");
    } catch (error) {
      console.error(
        "Delete Blog Error:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to delete blog");
    }
  };

  // Toggle blog status
  const toggleBlogStatus = async (blog) => {
    const newStatus = blog.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

    try {
      const res = await adminApi.put(`/api/admin/updateBlog/${blog.id}`, {
        status: newStatus,
      });

      setBlogs((prev) =>
        prev.map((b) => (b.id === blog.id ? res.data.data : b)),
      );

      toast.success(
        newStatus === "PUBLISHED"
          ? "Blog published successfully"
          : "Blog moved to draft",
      );
    } catch (error) {
      console.error(
        "Update Blog Status Error:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Unable to update blog status",
      );
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const filteredBlogs = blogs.filter((blog) =>
    filter === "ALL" ? true : (blog.status || "PUBLISHED") === filter,
  );

  const formatDate = (date) => new Date(date).toLocaleDateString("en-GB");

  const isPublished = (status) => status === "PUBLISHED";

  const statusClass = (status) =>
    isPublished(status)
      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400";

  const actionClass = "p-2 rounded-lg transition-colors cursor-pointer";

  const actions = (blog, mobile = false) => (
    <div className={`flex ${mobile ? "gap-1" : "justify-center gap-3"}`}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Edit Blog"
        onClick={() => setSelectedBlog(blog)}
        className={`${actionClass} text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/40`}
      >
        <Pencil size={mobile ? 16 : 18} />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        title={isPublished(blog.status) ? "Move to Draft" : "Publish Blog"}
        onClick={() => toggleBlogStatus(blog)}
        className={`${actionClass} ${
          isPublished(blog.status)
            ? "text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-900/40"
            : "text-green-600 hover:bg-green-100 dark:hover:bg-green-900/40"
        }`}
      >
        {isPublished(blog.status) ? <EyeOff size={18} /> : <Eye size={18} />}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Delete Blog"
        onClick={() => deleteBlog(blog.id)}
        className={`${actionClass} text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40`}
      >
        <Trash2 size={mobile ? 16 : 18} />
      </Button>
    </div>
  );

  const filters = [
    { label: "All Blogs", value: "ALL" },
    { label: "Published", value: "PUBLISHED" },
    { label: "Draft", value: "DRAFT" },
  ];

  if (loading) {
    return (
      <div className="theme-page flex h-64 justify-center items-center">
        <LoaderCircle size={50} className="animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="theme-page p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
        <h1 className="theme-heading text-2xl md:text-3xl">Blog Management</h1>

        <Button
          onClick={() => setOpen(true)}
          className="h-auto w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-lg dark:shadow-none font-semibold"
        >
          <Plus size={20} />
          Add New Blog
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {filters.map((item) => (
          <Button
            key={item.value}
            type="button"
            variant="ghost"
            onClick={() => setFilter(item.value)}
            className={`h-auto px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === item.value
                ? "bg-blue-600 text-white shadow-lg scale-105 hover:bg-blue-700 hover:text-white"
                : "theme-card text-gray-600 dark:text-gray-300 hover:border-blue-400 hover:text-blue-600"
            }`}
          >
            {item.label}

            <span className="ml-2 opacity-80">
              {item.value === "ALL"
                ? blogs.length
                : blogs.filter(
                    (blog) => (blog.status || "PUBLISHED") === item.value,
                  ).length}
            </span>
          </Button>
        ))}
      </div>

      {/* Blog List */}
      {!filteredBlogs.length ? (
        <div className="theme-card text-center py-20 border-2 border-dashed">
          <p className="theme-muted">
            {filter === "ALL"
              ? "No blogs found."
              : `No ${filter.toLowerCase()} blogs found.`}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block theme-card overflow-hidden">
            <Table className="theme-table text-left">
              <TableHeader className="theme-table-header">
                <TableRow className="border-b border-gray-200 dark:border-gray-700 hover:bg-transparent">
                  {[
                    "Sr No",
                    "Title",
                    "Details",
                    "Tag",
                    "Status",
                    "Date",
                    "Action",
                  ].map((heading) => (
                    <TableHead
                      key={heading}
                      className="p-4 h-auto text-xs font-bold uppercase text-gray-500 dark:text-gray-400"
                    >
                      {heading}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredBlogs.map((blog, idx) => (
                  <TableRow key={blog.id} className="theme-table-row">
                    <TableCell className="p-4 text-sm theme-muted">
                      {idx + 1}
                    </TableCell>

                    <TableCell className="p-4 font-semibold theme-heading max-w-50 truncate">
                      {blog.title}
                    </TableCell>

                    <TableCell className="p-4 text-sm theme-text">
                      {blog.author}
                      <div className="text-xs theme-muted">{blog.duration}</div>
                    </TableCell>

                    <TableCell className="p-4">
                      <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded text-xs">
                        {blog.tag}
                      </span>
                    </TableCell>

                    <TableCell className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass(blog.status || "PUBLISHED")}`}
                      >
                        {blog.status || "PUBLISHED"}
                      </span>
                    </TableCell>

                    <TableCell className="p-4 text-sm theme-text">
                      {formatDate(blog.createdAt)}
                    </TableCell>

                    <TableCell className="p-4">{actions(blog)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
            {filteredBlogs.map((blog) => (
              <div key={blog.id} className="theme-card p-5">
                <div className="flex justify-between items-start mb-3">
                  <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-bold uppercase px-2 py-1 rounded">
                    {blog.tag}
                  </span>

                  {actions(blog, true)}
                </div>

                <h3 className="theme-heading mb-2 line-clamp-1">
                  {blog.title}
                </h3>

                <span
                  className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${statusClass(blog.status || "PUBLISHED")}`}
                >
                  {blog.status || "PUBLISHED"}
                </span>

                <p className="text-sm theme-text line-clamp-2 my-3">
                  {blog.description}
                </p>

                <div className="flex items-center justify-between theme-footer pt-4 text-xs theme-muted">
                  <span className="flex items-center gap-1">
                    <User size={14} /> {blog.author}
                  </span>

                  <span className="flex items-center gap-1">
                    <Calendar size={14} /> {formatDate(blog.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modals */}
      {open && (
        <AddBlogsModel close={() => setOpen(false)} refresh={fetchBlogs} />
      )}

      {selectedBlog && (
        <EditBlog
          blogs={selectedBlog}
          close={() => setSelectedBlog(null)}
          setBlogs={setBlogs}
        />
      )}
    </div>
  );
};

export default BlogPage;
