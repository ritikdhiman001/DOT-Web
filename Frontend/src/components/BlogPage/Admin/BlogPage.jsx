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
import SearchBar from "@/components/ui/SearchBar";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import usePagination from "@/hooks/usePagination";
import TablePagination from "@/components/ui/TablePagination";

const BlogPage = () => {
  const [open, setOpen] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  // Fetch Blogs
  const fetchBlogs = async () => {
    try {
      setLoading(true);

      const res = await adminApi.get("/api/admin/getblog");

      setBlogs(res.data.data || []);
    } catch (error) {
      console.error("Fetch blogs error:", error);
      toast.error(error.response?.data?.message || "Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  // Delete Blog
  const deleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    try {
      await adminApi.delete(`/api/admin/deleteBlog/${id}`);

      setBlogs((prev) => prev.filter((blog) => blog.id !== id));

      toast.success("Blog deleted successfully");
    } catch (error) {
      console.error("Delete blog error:", error);
      toast.error(error.response?.data?.message || "Failed to delete blog");
    }
  };

  // Toggle Blog Status
  const toggleBlogStatus = async (blog) => {
    const newStatus = blog.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

    try {
      const res = await adminApi.put(`/api/admin/updateBlog/${blog.id}`, {
        status: newStatus,
      });

      setBlogs((prev) =>
        prev.map((item) =>
          item.id === blog.id ? { ...item, ...res.data.data } : item,
        ),
      );

      toast.success(
        newStatus === "PUBLISHED"
          ? "Blog published successfully"
          : "Blog moved to draft",
      );
    } catch (error) {
      console.error("Update blog status error:", error);
      toast.error(
        error.response?.data?.message || "Failed to update blog status",
      );
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Filter and Search
  const filteredBlogs = blogs.filter((blog) => {
    const blogStatus = blog.status || "PUBLISHED";

    const matchesFilter = filter === "ALL" || blogStatus === filter;

    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      !searchText ||
      blog.title?.toLowerCase().includes(searchText) ||
      blog.author?.toLowerCase().includes(searchText) ||
      blog.tag?.toLowerCase().includes(searchText) ||
      blog.description?.toLowerCase().includes(searchText) ||
      blogStatus.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  // Pagination
  const {
    paginatedData: paginatedBlogs,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    startItem,
    endItem,
    changePage,
    changePageSize,
  } = usePagination(filteredBlogs);

  // Helpers
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
  };

  const isPublished = (status) => status === "PUBLISHED";

  const statusClass = (status) =>
    isPublished(status)
      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400";

  const actionClass = "h-7 w-7 rounded-md p-0";

  // Action Buttons
  const actions = (blog, mobile = false) => (
    <div className="flex items-center justify-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Edit Blog"
        onClick={() => setSelectedBlog(blog)}
        className={`${actionClass} text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/40`}
      >
        <Pencil size={mobile ? 14 : 15} />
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
        {isPublished(blog.status) ? <EyeOff size={15} /> : <Eye size={15} />}
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Delete Blog"
        onClick={() => deleteBlog(blog.id)}
        className={`${actionClass} text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40`}
      >
        <Trash2 size={mobile ? 14 : 15} />
      </Button>
    </div>
  );

  const filters = [
    { label: "All Blogs", value: "ALL" },
    { label: "Published", value: "PUBLISHED" },
    { label: "Draft", value: "DRAFT" },
  ];

  // Pagination Component
  const pagination = (
    <TablePagination
      currentPage={currentPage}
      totalPages={totalPages}
      pageSize={pageSize}
      totalItems={totalItems}
      startItem={startItem}
      endItem={endItem}
      onPageChange={changePage}
      onPageSizeChange={changePageSize}
    />
  );

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <LoaderCircle size={28} className="animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-100px)] min-h-[100px] w-full min-w-0 max-w-full flex-col gap-3">
      {/* Header */}
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="shrink-0">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Blog Management
          </h3>

          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Create, manage and publish your articles.
          </p>
        </div>

        {/* Search, Filters and Add Button */}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {filters.map((item) => (
            <Button
              key={item.value}
              type="button"
              size="sm"
              variant={filter === item.value ? "default" : "outline"}
              onClick={() => {
                setFilter(item.value);
                changePage(1);
              }}
              className="h-8 rounded-md px-3 text-xs"
            >
              {item.label}
            </Button>
          ))}

          <div className="w-full sm:w-48">
            <SearchBar
              value={search}
              onChange={(value) => {
                setSearch(value);
                changePage(1);
              }}
              placeholder="Search blogs..."
            />
          </div>

          <Button
            type="button"
            onClick={() => setOpen(true)}
            className="h-8 gap-1.5 rounded-md px-3 text-xs font-medium"
          >
            <Plus size={15} />
            Add New Blog
          </Button>
        </div>
      </div>

      {/* Blog List */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 lg:flex">
          <div className="hide-scrollbar min-h-0 flex-1 overflow-auto">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="bg-gray-50 dark:bg-gray-800">
                  <TableHead className="sticky top-0 z-20 w-14 bg-gray-50 text-center dark:bg-gray-800">
                    #
                  </TableHead>

                  <TableHead className="sticky top-0 z-20 bg-gray-50 dark:bg-gray-800">
                    Blog Title
                  </TableHead>

                  <TableHead className="sticky top-0 z-20 bg-gray-50 dark:bg-gray-800">
                    Category
                  </TableHead>

                  <TableHead className="sticky top-0 z-20 bg-gray-50 dark:bg-gray-800">
                    Author
                  </TableHead>

                  <TableHead className="sticky top-0 z-20 bg-gray-50 dark:bg-gray-800">
                    Created Date
                  </TableHead>

                  <TableHead className="sticky top-0 z-20 bg-gray-50 dark:bg-gray-800">
                    Status
                  </TableHead>

                  <TableHead className="sticky top-0 z-20 bg-gray-50 text-center dark:bg-gray-800">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedBlogs.length > 0 ? (
                  paginatedBlogs.map((blog, idx) => (
                    <TableRow
                      key={blog.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <TableCell className="text-center text-xs text-gray-500">
                        {startItem + idx}
                      </TableCell>

                      <TableCell>
                        <div className="max-w-[280px]">
                          <p className="truncate text-xs font-medium text-gray-800 dark:text-gray-200">
                            {blog.title}
                          </p>

                          <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500 dark:text-gray-400">
                            {blog.description}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="text-xs text-gray-600 dark:text-gray-300">
                        {blog.tag || "-"}
                      </TableCell>

                      <TableCell className="text-xs text-gray-600 dark:text-gray-300">
                        {blog.author || "-"}
                      </TableCell>

                      <TableCell className="text-xs text-gray-600 dark:text-gray-300">
                        {formatDate(blog.createdAt)}
                      </TableCell>

                      <TableCell>
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-medium ${statusClass(
                            blog.status || "PUBLISHED",
                          )}`}
                        >
                          {blog.status || "PUBLISHED"}
                        </span>
                      </TableCell>

                      <TableCell>{actions(blog)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-32 text-center text-xs text-gray-500"
                    >
                      No blogs found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Desktop Pagination */}
          <div className="shrink-0 border-t border-gray-200 px-3 py-2 dark:border-gray-800">
            {pagination}
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:hidden">
          <div className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto">
            {paginatedBlogs.length > 0 ? (
              paginatedBlogs.map((blog, idx) => (
                <div
                  key={blog.id}
                  className="rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-[10px] text-gray-400">
                          #{startItem + idx}
                        </span>

                        {blog.tag && (
                          <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                            {blog.tag}
                          </span>
                        )}
                      </div>

                      <h4 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white">
                        {blog.title}
                      </h4>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${statusClass(
                        blog.status || "PUBLISHED",
                      )}`}
                    >
                      {blog.status || "PUBLISHED"}
                    </span>
                  </div>

                  {/* Description */}
                  {blog.description && (
                    <p className="mt-2 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                      {blog.description}
                    </p>
                  )}

                  {/* Card Footer */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2 dark:border-gray-800">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <User size={12} />
                        {blog.author || "Unknown"}
                      </span>

                      <span className="flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <Calendar size={12} />
                        {formatDate(blog.createdAt)}
                      </span>
                    </div>

                    {actions(blog, true)}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex min-h-32 items-center justify-center rounded-lg border border-gray-200 bg-white text-xs text-gray-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
                No blogs found.
              </div>
            )}
          </div>

          {/* Mobile Pagination */}
          <div className="shrink-0 border-t border-gray-200 px-1 py-2 dark:border-gray-800">
            {pagination}
          </div>
        </div>
      </div>

      {/* Add Blog Modal */}
      {open && (
        <AddBlogsModel close={() => setOpen(false)} refresh={fetchBlogs} />
      )}

      {/* Edit Blog Modal */}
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
