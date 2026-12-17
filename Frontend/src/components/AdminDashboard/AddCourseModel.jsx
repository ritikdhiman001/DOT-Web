import { useState, useRef } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import adminApi from "@/utils/adminAxios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AnimatedSelect from "@/components/ui/AnimatedSelect";

const AddCourseModal = ({ close, refresh }) => {
  const fileRef = useRef(null);

  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    type: "FREE",
  });

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);

    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "DOT_Images");

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dpqggtyjw/image/upload",
        {
          method: "POST",
          body: data,
        },
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error?.message || "Image upload failed");
      }

      setImageUrl(result.secure_url);
      setPreview(result.secure_url);
    } catch (err) {
      toast.error("Image upload failed");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageUrl) {
      return toast.warning("Please upload a course image");
    }

    setSubmitting(true);

    try {
      await adminApi.post("/api/admin/courses", {
        ...form,
        image: imageUrl,
        price: form.type === "FREE" ? 0 : form.price,
      });

      toast.success("Course added successfully!");
      refresh();
      close();
    } catch (error) {
      console.error("Add Course Error:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to save course");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={close} />

      <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Add New Course
            </h2>
            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
              Add course details and cover image.
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            className="h-7 w-7 rounded-md text-gray-500 hover:text-red-500"
          >
            <X size={16} />
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="hide-scrollbar max-h-[85vh] space-y-4 overflow-y-auto p-5"
        >
          {/* Course Image */}
          <div
            onClick={() => fileRef.current?.click()}
            className="group relative flex h-24 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 transition-colors hover:border-blue-500 hover:bg-blue-50/30 dark:border-gray-700 dark:hover:bg-blue-950/20"
          >
            {preview ? (
              <img
                src={preview}
                alt="Course preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="text-center">
                <Upload
                  size={20}
                  className="mx-auto mb-1.5 text-gray-400 transition-colors group-hover:text-blue-600"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Click to upload cover image
                </p>
              </div>
            )}

            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80">
                <Loader2 size={24} className="animate-spin text-blue-600" />
              </div>
            )}
          </div>

          <input
            type="file"
            ref={fileRef}
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />

          {/* Course Title */}
          <div className="space-y-1">
            <Label className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Course Title
            </Label>

            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-8 rounded-md px-2.5 text-xs"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label className="text-xs font-medium text-gray-700 dark:text-gray-300">
              Description
            </Label>

            <textarea
              required
              rows="3"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full resize-none rounded-md border border-gray-300 bg-white px-2.5 py-2 text-xs text-gray-900 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>

          {/* Type and Price */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                Type
              </Label>

              <AnimatedSelect
                value={form.type}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, type: value }))
                }
                placeholder="Select course type"
                options={[
                  { value: "FREE", label: "Free" },
                  { value: "PAID", label: "Paid" },
                ]}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                Price ($)
              </Label>

              <Input
                type="number"
                disabled={form.type === "FREE"}
                value={form.price}
                placeholder="0.00"
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={`h-8 rounded-md px-2.5 text-xs ${
                  form.type === "FREE"
                    ? "cursor-not-allowed bg-gray-100 dark:bg-gray-800"
                    : ""
                }`}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
            <Button
              type="button"
              variant="outline"
              onClick={close}
              className="h-8 flex-1 rounded-md px-3 text-xs"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={uploading || submitting}
              className="h-8 flex-1 rounded-md px-3 text-xs"
            >
              {submitting && (
                <Loader2 size={14} className="mr-1.5 animate-spin" />
              )}
              Save Course
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCourseModal;
