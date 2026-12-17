import React, { useRef, useState } from "react";
import { Upload, X, ImageIcon, LoaderCircle, ChevronDown } from "lucide-react";
import { toast } from "react-toastify";

import adminApi from "@/utils/adminAxios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EditCourse = ({ course, close, setCourses }) => {
  const fileRef = useRef(null);

  const [formData, setFormData] = useState({
    title: course.title || "",
    type: course.type || "",
    price: course.price ?? "",
  });

  const [imageUrl, setImageUrl] = useState(course.image || "");
  const [preview, setPreview] = useState(course.image || "");
  const [uploading, setUploading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "type" && value === "Free" ? { price: 0 } : {}),
    }));
  };

  // Image Upload
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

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

      toast.success("Image uploaded successfully");
    } catch (error) {
      console.error("Cloudinary upload failed:", error);
      toast.error(error.message || "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // Update Course
  const handleUpdate = async () => {
    if (uploading || updating) return;

    if (!formData.title.trim()) {
      toast.error("Please enter course title");
      return;
    }

    if (!formData.type) {
      toast.error("Please select course type");
      return;
    }

    if (
      formData.type === "Paid" &&
      (formData.price === "" ||
        !Number.isFinite(Number(formData.price)) ||
        Number(formData.price) < 0)
    ) {
      toast.error("Please enter a valid course price");
      return;
    }

    setUpdating(true);

    try {
      const payload = {
        title: formData.title.trim(),
        type: formData.type,
        price: formData.type === "Free" ? 0 : formData.price,
        image: imageUrl,
      };

      const res = await adminApi.put(
        `/api/admin/updateCourse/${course.id}`,
        payload,
      );

      setCourses((prev) =>
        prev?.map((c) => (c.id === course.id ? res.data.data : c)),
      );

      toast.success("Course updated successfully");
      close();
    } catch (error) {
      console.error(
        "Failed to update course:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to update course");
    } finally {
      setUpdating(false);
    }
  };

  const inputClass =
    "h-10 rounded-lg border-gray-200 bg-white text-sm shadow-sm transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300";

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-5">
      {/* Overlay */}
      <div
        className="absolute inset-0 animate-in fade-in duration-300"
        onClick={close}
      />

      {/* Modal */}
      <div className="relative flex max-h-[94dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-300 ease-out dark:border-gray-800 dark:bg-gray-900">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Edit Course
            </h3>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Update course details and cover image.
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            className="h-8 w-8 rounded-lg text-gray-500 transition-all duration-200 hover:rotate-90 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-white"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Form Content */}
        <div className="hide-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Course Image */}
          <div>
            <Label className={labelClass}>Course Cover Image</Label>

            <div
              onClick={() => !uploading && fileRef.current?.click()}
              className={`group relative cursor-pointer overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 transition-all duration-300 hover:border-blue-500 hover:shadow-sm dark:border-gray-700 dark:bg-gray-800/50 ${
                uploading ? "pointer-events-none" : ""
              }`}
            >
              {preview ? (
                <div className="relative h-48 w-full sm:h-56">
                  <img
                    src={preview}
                    alt="Course preview"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <div className="flex items-center gap-2 rounded-lg bg-white/20 px-4 py-2.5 text-sm font-medium text-white shadow-lg backdrop-blur-md">
                      <Upload size={17} />
                      Change Image
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-48 flex-col items-center justify-center gap-3 text-gray-400 transition-colors duration-300 group-hover:bg-blue-50/50 dark:group-hover:bg-blue-900/10 sm:h-56">
                  <div className="rounded-full bg-gray-100 p-4 transition-transform duration-300 group-hover:scale-110 dark:bg-gray-800">
                    <ImageIcon size={30} strokeWidth={1.5} />
                  </div>

                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                      Click to upload image
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      PNG, JPG or WEBP
                    </p>
                  </div>
                </div>
              )}

              {/* Uploading Overlay */}
              {uploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/85 backdrop-blur-sm animate-in fade-in duration-200 dark:bg-gray-900/85">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-blue-600"
                  />

                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Uploading image...
                  </span>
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
          </div>

          {/* Course Title */}
          <div>
            <Label className={labelClass}>Course Title</Label>

            <Input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter course title"
              className={inputClass}
            />
          </div>

          {/* Course Type and Price */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Type Dropdown */}

            <div>
              <Label className={labelClass}>Course Type</Label>

              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    type: value,
                    ...(value === "Free" ? { price: 0 } : {}),
                  }))
                }
              >
                <SelectTrigger className="h-10 w-full rounded-lg border-gray-200 bg-white text-sm shadow-sm transition-all duration-200 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>

                <SelectContent className="z-[130] rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
                  <SelectItem value="Free" className="cursor-pointer text-sm">
                    Free
                  </SelectItem>

                  <SelectItem value="Paid" className="cursor-pointer text-sm">
                    Paid
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price */}
            <div>
              <Label className={labelClass}>Price ($)</Label>

              <Input
                type="number"
                name="price"
                min="0"
                value={formData.price}
                onChange={handleChange}
                disabled={formData.type === "Free"}
                placeholder="Enter price"
                className={`${inputClass} ${
                  formData.type === "Free"
                    ? "cursor-not-allowed bg-gray-100 text-gray-400 dark:bg-gray-800/50"
                    : ""
                }`}
              />
            </div>
          </div>

          {/* Free Course Info */}
          {formData.type === "Free" && (
            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 animate-in fade-in slide-in-from-top-2 duration-200 dark:border-green-900/50 dark:bg-green-900/10">
              <div className="h-2 w-2 rounded-full bg-green-500" />

              <p className="text-xs font-medium text-green-700 dark:text-green-400">
                This course is free. Price is automatically set to $0.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={close}
            disabled={updating}
            className="h-9 rounded-lg px-5 text-xs font-medium transition-all duration-200"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleUpdate}
            disabled={uploading || updating}
            className="h-9 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updating ? (
              <>
                <LoaderCircle size={15} className="mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Course"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditCourse;
