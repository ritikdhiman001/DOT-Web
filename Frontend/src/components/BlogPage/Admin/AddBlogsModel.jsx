import AnimatedSelect from "@/utils/AnimatedSelect";
import BlogEditor from "@/utils/BlogEditor";
import { apiBaseUrl } from "@/utils/common";
import axios from "axios";
import { X, Loader2, BookOpen } from "lucide-react";
import React, { useState } from "react";
import { toast } from "react-toastify";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const AddBlogsModel = ({ close, refresh }) => {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    tag: "",
    duration: "",
    description: "",
    content: "",
    author: "",
    image: "",
    status: "DRAFT",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const plainContent = formData.content
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();

    if (!formData.title.trim() || !plainContent) {
      toast.error("Title and blog content are required");
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${apiBaseUrl}/api/admin/addblog`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("AdminToken")}`,
        },
      });

      toast.success(
        formData.status === "PUBLISHED"
          ? "Blog published successfully"
          : "Blog saved as draft",
      );

      await refresh();
      close();
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("AdminToken");
        window.location.href = "/admin/login";
      } else {
        toast.error(error.response?.data?.message || "Unable to add blog");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "theme-input h-auto shadow-none";
  const labelClass = "theme-label mb-1";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[150] p-4">
      <div className="absolute inset-0" onClick={close} />

      <div className="theme-modal w-full max-w-2xl relative overflow-hidden">
        {/* Header */}
        <div className="theme-header flex justify-between items-center p-5">
          <div className="flex items-center gap-2">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg">
              <BookOpen
                className="text-blue-600 dark:text-blue-400"
                size={20}
              />
            </div>

            <h1 className="theme-heading text-xl">Create New Blog</h1>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            className="text-gray-400 hover:text-red-500 dark:hover:text-red-400"
          >
            <X size={24} />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2">
            {/* Title */}
            <div>
              <Label className={labelClass}>Blog Title *</Label>

              <Input
                required
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter blog title"
                className={inputClass}
              />
            </div>

            {/* Tag and Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className={labelClass}>Tag *</Label>

                <Input
                  required
                  name="tag"
                  value={formData.tag}
                  onChange={handleChange}
                  placeholder="FMCSA, Safety..."
                  className={inputClass}
                />
              </div>

              <div>
                <Label className={labelClass}>Reading Duration</Label>

                <Input
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="5 min read"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Author */}
            <div>
              <Label className={labelClass}>Author Name *</Label>

              <Input
                required
                name="author"
                value={formData.author}
                onChange={handleChange}
                placeholder="Enter author name"
                className={inputClass}
              />
            </div>

            {/* Image */}
            <div>
              <Label className={labelClass}>Cover Image URL</Label>

              <Input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className={inputClass}
              />

              {formData.image && (
                <img
                  src={formData.image}
                  alt="Blog preview"
                  className="mt-3 w-full h-40 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>

            {/* Description */}
            <div>
              <Label className={labelClass}>Short Description *</Label>

              <textarea
                required
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write a short blog summary..."
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Full Content */}
            <div>
              <Label className={labelClass}>Full Blog Content *</Label>

              <BlogEditor
                value={formData.content}
                onChange={(content) =>
                  setFormData((prev) => ({
                    ...prev,
                    content,
                  }))
                }
              />

              <p className="text-xs theme-muted mt-1">
                Use the toolbar to add headings, bold text, lists, links and
                images.
              </p>
            </div>

            {/* Status */}
            <div>
              <Label className={labelClass}>Blog Status</Label>

              <AnimatedSelect
                value={formData.status}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    status: value,
                  }))
                }
                options={[
                  { label: "Save as Draft", value: "DRAFT" },
                  { label: "Publish Now", value: "PUBLISHED" },
                ]}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6 pt-4 theme-footer">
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
              className="h-auto bg-blue-600 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-blue-700 disabled:bg-blue-400"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}

              {formData.status === "PUBLISHED" ? "Publish Blog" : "Save Draft"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBlogsModel;
