import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  PlayCircle,
  Loader2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";

import adminApi from "@/utils/adminAxios";
import BlogEditor from "@/utils/BlogEditor";

const CourseContentManagement = ({ course, close }) => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedModule, setExpandedModule] = useState(null);

  const [moduleForm, setModuleForm] = useState({
    title: "",
    description: "",
  });

  const [editingModule, setEditingModule] = useState(null);

  const [lessonForm, setLessonForm] = useState({
    title: "",
    videoUrl: "",
    content: "",
  });

  const [editingLesson, setEditingLesson] = useState(null);
  const [activeModuleId, setActiveModuleId] = useState(null);

  // Handle authentication errors
  const handleAuthError = (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("AdminToken");
      window.location.href = "/admin/login";
      return true;
    }

    return false;
  };

  // Fetch Modules
  const fetchModules = async () => {
    setLoading(true);

    try {
      const res = await adminApi.get(`/api/admin/courses/${course.id}/modules`);

      const data = res.data.data || [];

      setModules(data);

      if (data.length > 0 && expandedModule === null) {
        setExpandedModule(data[0].id);
      }
    } catch (error) {
      console.error("Fetch modules error:", error);

      if (!handleAuthError(error)) {
        toast.error("Failed to load course modules");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();
  }, [course.id]);

  // Reset Module Form
  const resetModuleForm = () => {
    setModuleForm({
      title: "",
      description: "",
    });

    setEditingModule(null);
  };

  // Save Module
  const saveModule = async (e) => {
    e.preventDefault();

    if (!moduleForm.title.trim()) {
      return toast.warning("Please enter module title");
    }

    setSaving(true);

    try {
      if (editingModule) {
        await adminApi.put(
          `/api/admin/modules/${editingModule.id}`,
          moduleForm,
        );

        toast.success("Module updated successfully");
      } else {
        await adminApi.post(
          `/api/admin/courses/${course.id}/modules`,
          moduleForm,
        );

        toast.success("Module added successfully");
      }

      resetModuleForm();
      await fetchModules();
    } catch (error) {
      console.error("Save module error:", error);

      if (!handleAuthError(error)) {
        toast.error(error.response?.data?.message || "Failed to save module");
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete Module
  const deleteModule = async (moduleId) => {
    if (!window.confirm("Delete this module and all its lessons?")) {
      return;
    }

    try {
      await adminApi.delete(`/api/admin/modules/${moduleId}`);

      toast.success("Module deleted successfully");

      if (expandedModule === moduleId) {
        setExpandedModule(null);
      }

      await fetchModules();
    } catch (error) {
      console.error("Delete module error:", error);

      if (!handleAuthError(error)) {
        toast.error("Failed to delete module");
      }
    }
  };

  // Reset Lesson Form
  const resetLessonForm = () => {
    setLessonForm({
      title: "",
      videoUrl: "",
      content: "",
    });

    setEditingLesson(null);
    setActiveModuleId(null);
  };

  // Open Add Lesson
  const openAddLesson = (moduleId) => {
    resetLessonForm();
    setActiveModuleId(moduleId);
  };

  // Open Edit Lesson
  const openEditLesson = (moduleId, lesson) => {
    setActiveModuleId(moduleId);
    setEditingLesson(lesson);

    setLessonForm({
      title: lesson.title || "",
      videoUrl: lesson.videoUrl || "",
      content: lesson.content || "",
    });
  };

  // Save Lesson
  const saveLesson = async (e) => {
    e.preventDefault();

    if (!lessonForm.title.trim() || !lessonForm.videoUrl.trim()) {
      return toast.warning("Please enter lesson title and video URL");
    }

    setSaving(true);

    try {
      if (editingLesson) {
        await adminApi.put(
          `/api/admin/lessons/${editingLesson.id}`,
          lessonForm,
        );

        toast.success("Lesson updated successfully");
      } else {
        await adminApi.post(
          `/api/admin/modules/${activeModuleId}/lessons`,
          lessonForm,
        );

        toast.success("Lesson added successfully");
      }

      resetLessonForm();
      await fetchModules();
    } catch (error) {
      console.error("Save lesson error:", error);

      if (!handleAuthError(error)) {
        toast.error(error.response?.data?.message || "Failed to save lesson");
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete Lesson
  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Are you sure you want to delete this lesson?")) {
      return;
    }

    try {
      await adminApi.delete(`/api/admin/lessons/${lessonId}`);

      toast.success("Lesson deleted successfully");

      await fetchModules();
    } catch (error) {
      console.error("Delete lesson error:", error);

      if (!handleAuthError(error)) {
        toast.error("Failed to delete lesson");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5">
      <div className="absolute inset-0" onClick={close} />

      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5 dark:border-gray-700">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 dark:bg-blue-950">
              <BookOpen className="text-blue-600" size={22} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 sm:text-xl">
                Course Content
              </h2>

              <p className="truncate text-xs text-gray-500 sm:text-sm">
                {course.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-red-500 dark:hover:bg-gray-800"
          >
            <X size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {/* Module Form */}
          <form
            onSubmit={saveModule}
            className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50"
          >
            <h3 className="font-bold text-gray-900 dark:text-gray-100">
              {editingModule ? "Edit Module" : "Add New Module"}
            </h3>

            <input
              required
              value={moduleForm.title}
              onChange={(e) =>
                setModuleForm((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              placeholder="Module title"
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition-all focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            />

            <textarea
              rows={2}
              value={moduleForm.description}
              onChange={(e) =>
                setModuleForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Module description (optional)"
              className="w-full resize-none rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition-all focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Plus size={16} />
                )}

                {editingModule ? "Update Module" : "Add Module"}
              </button>

              {editingModule && (
                <button
                  type="button"
                  onClick={resetModuleForm}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Modules */}
          <div>
            <h3 className="mb-3 font-bold text-gray-900 dark:text-gray-100">
              Modules ({modules.length})
            </h3>

            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-blue-600" size={30} />
              </div>
            ) : modules.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 py-10 text-center dark:border-gray-700">
                <BookOpen className="mx-auto mb-2 text-gray-400" size={30} />

                <p className="text-sm text-gray-500">No modules added yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {modules.map((module, index) => (
                  <div
                    key={module.id}
                    className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
                  >
                    {/* Module Header */}
                    <div className="flex items-center justify-between gap-3 bg-gray-50 p-4 dark:bg-gray-800/60">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedModule(
                            expandedModule === module.id ? null : module.id,
                          )
                        }
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        {expandedModule === module.id ? (
                          <ChevronDown
                            size={19}
                            className="shrink-0 text-blue-600"
                          />
                        ) : (
                          <ChevronRight
                            size={19}
                            className="shrink-0 text-gray-500"
                          />
                        )}

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            {index + 1}. {module.title}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {module.lessons?.length || 0} Lessons
                          </p>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          title="Edit Module"
                          onClick={() => {
                            setEditingModule(module);

                            setModuleForm({
                              title: module.title,
                              description: module.description || "",
                            });
                          }}
                          className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-100 dark:hover:bg-blue-950"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete Module"
                          onClick={() => deleteModule(module.id)}
                          className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-950"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Module Lessons */}
                    {expandedModule === module.id && (
                      <div className="space-y-3 p-4">
                        <button
                          type="button"
                          onClick={() => openAddLesson(module.id)}
                          className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                          <Plus size={15} />
                          Add Lesson
                        </button>

                        {module.lessons?.length > 0 ? (
                          <div className="space-y-2">
                            {module.lessons.map((lesson, lessonIndex) => (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <PlayCircle
                                    size={19}
                                    className="shrink-0 text-blue-600"
                                  />

                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                                      {lessonIndex + 1}. {lesson.title}
                                    </p>

                                    <p className="truncate text-xs text-gray-500">
                                      {lesson.videoUrl}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    title="Edit Lesson"
                                    onClick={() =>
                                      openEditLesson(module.id, lesson)
                                    }
                                    className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-950"
                                  >
                                    <Pencil size={15} />
                                  </button>

                                  <button
                                    type="button"
                                    title="Delete Lesson"
                                    onClick={() => deleteLesson(lesson.id)}
                                    className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-950"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="py-3 text-xs text-gray-500">
                            No lessons in this module yet.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Lesson Form */}
          {activeModuleId !== null && (
            <form
              onSubmit={saveLesson}
              className="space-y-4 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-950/20 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-gray-900 dark:text-gray-100">
                  {editingLesson ? "Edit Lesson" : "Add New Lesson"}
                </h3>

                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="rounded-lg p-1.5 text-gray-500 transition-colors hover:text-red-500"
                >
                  <X size={19} />
                </button>
              </div>

              <input
                required
                value={lessonForm.title}
                onChange={(e) =>
                  setLessonForm((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="Lesson title"
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition-all focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
              />

              <input
                required
                type="url"
                value={lessonForm.videoUrl}
                onChange={(e) =>
                  setLessonForm((prev) => ({
                    ...prev,
                    videoUrl: e.target.value,
                  }))
                }
                placeholder="YouTube video URL"
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition-all focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
              />

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Lesson Content
                </label>

                <BlogEditor
                  key={editingLesson?.id || `new-${activeModuleId}`}
                  value={lessonForm.content}
                  onChange={(content) =>
                    setLessonForm((prev) => ({
                      ...prev,
                      content,
                    }))
                  }
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}

                  {editingLesson ? "Update Lesson" : "Save Lesson"}
                </button>

                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseContentManagement;
