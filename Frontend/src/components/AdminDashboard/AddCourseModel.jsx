import { useState, useRef } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import adminApi from "@/utils/adminAxios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-100 p-4">
      <div className="absolute inset-0" onClick={close}></div>

      <div className="bg-white dark:bg-gray-900 w-full max-w-md rounded-2xl shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="text-xl font-bold text-gray-800">Add New Course</h2>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            className="text-gray-400 hover:text-red-500"
          >
            <X size={24} />
          </Button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
        >
          {/* Course Image */}
          <div
            onClick={() => fileRef.current?.click()}
            className="group relative h-25 w-full border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-all overflow-hidden"
          >
            {preview ? (
              <img
                src={preview}
                alt="Course preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center">
                <div className="bg-gray-100 p-3 rounded-full inline-block mb-2 group-hover:bg-blue-100 transition-colors">
                  <Upload
                    className="text-gray-500 group-hover:text-blue-600"
                    size={24}
                  />
                </div>

                <p className="text-sm text-gray-500">
                  Click to upload cover image
                </p>
              </div>
            )}

            {uploading && (
              <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={32} />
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
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Course Title
            </Label>

            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-auto p-2.5 rounded-lg"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Description
            </Label>

            <textarea
              required
              rows="3"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none dark:bg-gray-900 dark:text-white"
            />
          </div>

          {/* Type and Price */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Type
              </Label>

              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-gray-900 dark:text-white"
              >
                <option value="FREE">Free</option>
                <option value="PAID">Paid</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Price ($)
              </Label>

              <Input
                type="number"
                disabled={form.type === "FREE"}
                value={form.price}
                placeholder="0.00"
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={`h-auto p-2.5 rounded-lg ${
                  form.type === "FREE" ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={close}
              className="flex-1 h-auto px-4 py-2.5 rounded-lg font-semibold"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={uploading || submitting}
              className="flex-1 h-auto bg-blue-700 text-white px-4 py-2.5 rounded-lg font-bold hover:bg-blue-800 disabled:bg-blue-400 transition-all"
            >
              {submitting && (
                <Loader2 size={18} className="animate-spin mr-2" />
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
