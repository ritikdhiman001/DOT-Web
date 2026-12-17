import AnimatedSelect from "@/components/ui/AnimatedSelect";
import BlogEditor from "@/utils/BlogEditor";
import adminApi from "@/utils/adminAxios";

import { X, Save, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { toast } from "react-toastify";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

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

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (loading) return;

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
      const res = await adminApi.put(`/api/admin/updateBlog/${blogs.id}`, data);

      setBlogs((prev) =>
        prev.map((blog) => (blog.id === blogs.id ? res.data.data : blog)),
      );

      toast.success("Blog updated successfully!");
      close();
    } catch (error) {
      console.error(
        "Update Blog Error:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to update blog");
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

  const inputClass = "theme-input h-auto shadow-none";
  const labelClass = "theme-label mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="theme-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="theme-header flex items-center justify-between p-5">
          <h2 className="theme-heading text-xl">Edit Blog</h2>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            className="theme-muted hover:text-red-500 transition-colors"
          >
            <X size={22} />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleUpdate} className="space-y-4 p-5">
          {/* Title */}
          <div>
            <Label className={labelClass}>Blog Title *</Label>

            <Input
              name="title"
              value={data.title}
              onChange={handleChange}
              placeholder="Enter blog title"
              className={inputClass}
              required
            />
          </div>

          {/* Author and Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className={labelClass}>Author *</Label>

              <Input
                name="author"
                value={data.author}
                onChange={handleChange}
                placeholder="Enter author name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <Label className={labelClass}>Tag *</Label>

              <Input
                name="tag"
                value={data.tag}
                onChange={handleChange}
                placeholder="Enter tag"
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* Other Fields */}
          {fields.slice(1).map((field) => (
            <div key={field.name}>
              <Label className={labelClass}>{field.label}</Label>

              <Input
                type={field.type || "text"}
                name={field.name}
                value={data[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className={inputClass}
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
            <Label className={labelClass}>Description *</Label>

            <textarea
              name="description"
              value={data.description}
              onChange={handleChange}
              placeholder="Enter blog description"
              rows={3}
              className={`${inputClass} resize-none`}
              required
            />
          </div>

          {/* Blog Content */}
          <div>
            <Label className={labelClass}>Blog Content *</Label>

            <BlogEditor
              value={data.content}
              onChange={(content) =>
                setData((prev) => ({
                  ...prev,
                  content,
                }))
              }
            />

            <p className="theme-muted mt-1 text-xs">
              Write your complete blog content here.
            </p>
          </div>

          {/* Status */}
          <div>
            <Label className={labelClass}>Blog Status</Label>

            <AnimatedSelect
              value={data.status}
              onChange={(value) =>
                setData((prev) => ({
                  ...prev,
                  status: value,
                }))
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
            <Button
              type="button"
              variant="outline"
              onClick={close}
              className="theme-btn-secondary"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={loading}
              className="h-auto flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {loading ? "Updating..." : "Update Blog"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBlog;
