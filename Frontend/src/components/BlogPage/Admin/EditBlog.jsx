import AnimatedSelect from "@/utils/AnimatedSelect";
import BlogEditor from "@/utils/BlogEditor";
import { apiBaseUrl } from "@/utils/common";
import axios from "axios";
import { X, Save, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { toast } from "react-toastify";

const EditBlog = ({ close, setBlogs, blogs }) => {
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState({
    title: blogs.title || "",
    description: blogs.description || "",
    content: blogs.content || "",
    author: blogs.author || "",
    tag: blogs.tag || "",
    duration: blogs.duration || "",
    image: blogs.image || "",
    status: blogs.status || "DRAFT",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    const plainContent = data.content
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();

    if (!data.title.trim() || !plainContent) {
      toast.error("Title and blog content are required");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.put(
        `${apiBaseUrl}/api/admin/updateBlog/${blogs.id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("AdminToken")}`,
          },
        },
      );

      setBlogs((prev) =>
        prev.map((blog) => (blog.id === blogs.id ? res.data.data : blog)),
      );

      toast.success("Blog updated successfully!");
      close();
    } catch (error) {
      if ([401, 403].includes(error.response?.status)) {
        localStorage.removeItem("AdminToken");
        window.location.href = "/admin/login";
      } else {
        toast.error(error.response?.data?.message || "Failed to update blog");
      }
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      name: "title",
      label: "Blog Title *",
      placeholder: "Enter blog title",
      required: true,
    },
    {
      name: "duration",
      label: "Reading Duration",
      placeholder: "5 min read",
    },
    {
      name: "image",
      label: "Cover Image URL",
      placeholder: "https://example.com/image.jpg",
      type: "url",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="theme-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="theme-header flex items-center justify-between p-5">
          <h2 className="theme-heading text-xl">Edit Blog</h2>

          <button
            type="button"
            onClick={close}
            className="theme-muted hover:text-red-500 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleUpdate} className="space-y-4 p-5">
          {/* Title */}
          <div>
            <label className="theme-label">Blog Title *</label>
            <input
              name="title"
              value={data.title}
              onChange={handleChange}
              placeholder="Enter blog title"
              className="theme-input"
              required
            />
          </div>

          {/* Author and Tag Wrapper */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="theme-label">Author *</label>
              <input
                name="author"
                value={data.author}
                onChange={handleChange}
                placeholder="Enter author name"
                className="theme-input"
                required
              />
            </div>

            <div>
              <label className="theme-label">Tag *</label>
              <input
                name="tag"
                value={data.tag}
                onChange={handleChange}
                placeholder="Enter tag"
                className="theme-input"
                required
              />
            </div>
          </div>

          {/* Other Fields */}
          {fields.slice(1).map((field) => (
            <div key={field.name}>
              <label className="theme-label">{field.label}</label>
              <input
                type={field.type || "text"}
                name={field.name}
                value={data[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="theme-input"
              />

              {field.name === "image" && data.image && (
                <img
                  src={data.image}
                  alt="Blog Preview"
                  className="mt-3 h-36 w-full rounded-lg object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>
          ))}

          {/* Description */}
          <div>
            <label className="theme-label">Description *</label>
            <textarea
              name="description"
              value={data.description}
              onChange={handleChange}
              placeholder="Enter blog description"
              rows={3}
              className="theme-input resize-none"
              required
            />
          </div>

          {/* Blog Content */}
          <div>
            <label className="theme-label">Blog Content *</label>
            <BlogEditor
              value={data.content}
              onChange={(content) => setData((prev) => ({ ...prev, content }))}
            />
            <p className="theme-muted mt-1 text-xs">
              Write your complete blog content here.
            </p>
          </div>

          {/* Status */}
          <div>
            <label className="theme-label">Blog Status</label>
            <AnimatedSelect
              value={data.status}
              onChange={(value) =>
                setData((prev) => ({ ...prev, status: value }))
              }
              options={[
                { label: "Save as Draft", value: "DRAFT" },
                { label: "Publish Now", value: "PUBLISHED" },
              ]}
              placeholder="Select Status"
            />
          </div>

          {/* Footer */}
          <div className="theme-footer flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={close}
              className="theme-btn-secondary"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {loading ? "Updating..." : "Update Blog"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBlog;
