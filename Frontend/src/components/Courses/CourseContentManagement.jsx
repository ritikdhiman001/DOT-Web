import { useEffect, useState } from "react";
import axios from "axios";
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
import { apiBaseUrl } from "@/utils/common";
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

  const token = localStorage.getItem("AdminToken");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const handleAuthError = (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("AdminToken");
      window.location.href = "/admin/login";
      return true;
    }
    return false;
  };

  const fetchModules = async () => {
    setLoading(true);

    try {
      const res = await axios.get(
        `${apiBaseUrl}/api/admin/courses/${course.id}/modules`,
        { headers },
      );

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

  const resetModuleForm = () => {
    setModuleForm({ title: "", description: "" });
    setEditingModule(null);
  };

  const saveModule = async (e) => {
    e.preventDefault();

    if (!moduleForm.title.trim()) {
      return toast.warning("Please enter module title");
    }

    setSaving(true);

    try {
      if (editingModule) {
        await axios.put(
          `${apiBaseUrl}/api/admin/modules/${editingModule.id}`,
          moduleForm,
          { headers },
        );
        toast.success("Module updated successfully");
      } else {
        await axios.post(
          `${apiBaseUrl}/api/admin/courses/${course.id}/modules`,
          moduleForm,
          { headers },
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

  const deleteModule = async (moduleId) => {
    if (!window.confirm("Delete this module and all its lessons?")) return;

    try {
      await axios.delete(`${apiBaseUrl}/api/admin/modules/${moduleId}`, {
        headers,
      });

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

  const resetLessonForm = () => {
    setLessonForm({
      title: "",
      videoUrl: "",
      content: "",
    });
    setEditingLesson(null);
    setActiveModuleId(null);
  };

  const openAddLesson = (moduleId) => {
    resetLessonForm();
    setActiveModuleId(moduleId);
  };

  const openEditLesson = (moduleId, lesson) => {
    setActiveModuleId(moduleId);
    setEditingLesson(lesson);
    setLessonForm({
      title: lesson.title || "",
      videoUrl: lesson.videoUrl || "",
      content: lesson.content || "",
    });
  };

  const saveLesson = async (e) => {
    e.preventDefault();

    if (!lessonForm.title.trim() || !lessonForm.videoUrl.trim()) {
      return toast.warning("Please enter lesson title and video URL");
    }

    setSaving(true);

    try {
      if (editingLesson) {
        await axios.put(
          `${apiBaseUrl}/api/admin/lessons/${editingLesson.id}`,
          lessonForm,
          { headers },
        );
        toast.success("Lesson updated successfully");
      } else {
        await axios.post(
          `${apiBaseUrl}/api/admin/modules/${activeModuleId}/lessons`,
          lessonForm,
          { headers },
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

  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Are you sure you want to delete this lesson?")) return;

    try {
      await axios.delete(`${apiBaseUrl}/api/admin/lessons/${lessonId}`, {
        headers,
      });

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
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="absolute inset-0" onClick={close} />

      <div className="relative bg-white dark:bg-gray-900 w-full max-w-5xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 p-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-blue-100 dark:bg-blue-950 p-3 rounded-xl">
              <BookOpen className="text-blue-600" size={22} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                Course Content
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 truncate">
                {course.title}
              </p>
            </div>
          </div>

          <button
            onClick={close}
            className="p-2 text-gray-500 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <X size={22} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Module Form */}
          <form
            onSubmit={saveModule}
            className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 space-y-3"
          >
            <h3 className="font-bold text-gray-900 dark:text-gray-100">
              {editingModule ? "Edit Module" : "Add New Module"}
            </h3>

            <input
              required
              value={moduleForm.title}
              onChange={(e) =>
                setModuleForm({
                  ...moduleForm,
                  title: e.target.value,
                })
              }
              placeholder="Module title"
              className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <textarea
              rows={2}
              value={moduleForm.description}
              onChange={(e) =>
                setModuleForm({
                  ...moduleForm,
                  description: e.target.value,
                })
              }
              placeholder="Module description (optional)"
              className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

            <div className="flex flex-wrap gap-2">
              <button
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60"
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
                  className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Modules */}
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-3">
              Modules ({modules.length})
            </h3>

            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-blue-600" size={30} />
              </div>
            ) : modules.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
                <BookOpen className="mx-auto text-gray-400 mb-2" size={30} />
                <p className="text-sm text-gray-500">No modules added yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {modules.map((module, index) => (
                  <div
                    key={module.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden"
                  >
                    <div className="p-4 flex items-center justify-between gap-3 bg-gray-50 dark:bg-gray-800/60">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedModule(
                            expandedModule === module.id ? null : module.id,
                          )
                        }
                        className="flex items-center gap-3 min-w-0 text-left flex-1"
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
                          <p className="text-xs text-gray-500 mt-1">
                            {module.lessons?.length || 0} Lessons
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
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
                          className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-950 rounded-lg"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete Module"
                          onClick={() => deleteModule(module.id)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {expandedModule === module.id && (
                      <div className="p-4 space-y-3">
                        <button
                          type="button"
                          onClick={() => openAddLesson(module.id)}
                          className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                        >
                          <Plus size={15} />
                          Add Lesson
                        </button>

                        {module.lessons?.length > 0 ? (
                          <div className="space-y-2">
                            {module.lessons.map((lesson, lessonIndex) => (
                              <div
                                key={lesson.id}
                                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <PlayCircle
                                    size={19}
                                    className="text-blue-600 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                                      {lessonIndex + 1}. {lesson.title}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                      {lesson.videoUrl}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    title="Edit Lesson"
                                    onClick={() =>
                                      openEditLesson(module.id, lesson)
                                    }
                                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"
                                  >
                                    <Pencil size={15} />
                                  </button>

                                  <button
                                    type="button"
                                    title="Delete Lesson"
                                    onClick={() => deleteLesson(lesson.id)}
                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500 py-3">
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
              className="p-4 sm:p-5 border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-gray-900 dark:text-gray-100">
                  {editingLesson ? "Edit Lesson" : "Add New Lesson"}
                </h3>

                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="p-1.5 text-gray-500 hover:text-red-500"
                >
                  <X size={19} />
                </button>
              </div>

              <input
                required
                value={lessonForm.title}
                onChange={(e) =>
                  setLessonForm({
                    ...lessonForm,
                    title: e.target.value,
                  })
                }
                placeholder="Lesson title"
                className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <input
                required
                type="url"
                value={lessonForm.videoUrl}
                onChange={(e) =>
                  setLessonForm({
                    ...lessonForm,
                    videoUrl: e.target.value,
                  })
                }
                placeholder="YouTube video URL"
                className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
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

              <div className="flex gap-2">
                <button
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {editingLesson ? "Update Lesson" : "Save Lesson"}
                </button>

                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="px-5 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-sm"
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
