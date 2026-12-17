import prisma from "../../../PrismaClient.js";

// Validate positive integer IDs
const isValidId = (id) => {
  const value = Number(id);
  return Number.isInteger(value) && value > 0;
};

// Validate lesson order
const isValidOrder = (order) => {
  const value = Number(order);
  return Number.isInteger(value) && value >= 0;
};

// Handle Prisma record not found
const handleError = (res, error, message) => {
  console.error(message, error);

  if (error.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Requested record not found",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// ADD LESSON
export const addCourseLesson = async (req, res) => {
  try {
    const moduleId = Number(req.params.moduleId);
    const { title, videoUrl, content = "", order = 0 } = req.body;

    if (!isValidId(moduleId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Module ID",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof videoUrl !== "string" ||
      !videoUrl.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Lesson title and YouTube URL are required",
      });
    }

    if (typeof content !== "string" || !isValidOrder(order)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson content or order",
      });
    }

    const module = await prisma.courseModule.findUnique({
      where: { id: moduleId },
    });

    if (!module) {
      return res.status(404).json({
        success: false,
        message: "Course module not found",
      });
    }

    const lesson = await prisma.courseLesson.create({
      data: {
        title: title.trim(),
        videoUrl: videoUrl.trim(),
        content,
        order: Number(order),
        moduleId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Lesson added successfully",
      data: lesson,
    });
  } catch (error) {
    return handleError(res, error, "Add Course Lesson Error:");
  }
};

// UPDATE LESSON
export const updateCourseLesson = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, videoUrl, content, order } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Lesson ID",
      });
    }

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Lesson title cannot be empty",
      });
    }

    if (
      videoUrl !== undefined &&
      (typeof videoUrl !== "string" || !videoUrl.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Video URL cannot be empty",
      });
    }

    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson content",
      });
    }

    if (order !== undefined && !isValidOrder(order)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson order",
      });
    }

    const lesson = await prisma.courseLesson.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(videoUrl !== undefined && { videoUrl: videoUrl.trim() }),
        ...(content !== undefined && { content }),
        ...(order !== undefined && { order: Number(order) }),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Lesson updated successfully",
      data: lesson,
    });
  } catch (error) {
    return handleError(res, error, "Update Course Lesson Error:");
  }
};

// DELETE LESSON
export const deleteCourseLesson = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Lesson ID",
      });
    }

    const lesson = await prisma.courseLesson.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Lesson deleted successfully",
      data: lesson,
    });
  } catch (error) {
    return handleError(res, error, "Delete Course Lesson Error:");
  }
};

// MARK LESSON AS COMPLETED / INCOMPLETE
export const updateLessonProgress = async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    const userId = req.user?.userId;
    const { isCompleted } = req.body;

    if (!isValidId(lessonId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Lesson ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (typeof isCompleted !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isCompleted must be true or false",
      });
    }

    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          select: {
            courseId: true,
          },
        },
      },
    });

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found",
      });
    }

    const purchase = await prisma.order.findFirst({
      where: {
        userId,
        courseId: lesson.module.courseId,
        status: "PAID",
      },
    });

    if (!purchase) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this lesson",
      });
    }

    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
      create: {
        userId,
        lessonId,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
    });

    return res.status(200).json({
      success: true,
      message: isCompleted
        ? "Lesson completed successfully"
        : "Lesson marked incomplete",
      data: progress,
    });
  } catch (error) {
    return handleError(res, error, "Update Lesson Progress Error:");
  }
};
