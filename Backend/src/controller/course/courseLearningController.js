import prisma from "../../../PrismaClient.js";

// GET PURCHASED COURSE LEARNING CONTENT
export const getCourseLearning = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const userId = req.user.userId;

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid Course ID",
      });
    }

    // Check whether this user purchased the course
    const purchase = await prisma.order.findFirst({
      where: {
        userId,
        courseId,
        status: "PAID",
      },
    });

    if (!purchase) {
      return res.status(403).json({
        success: false,
        message: "You have not purchased this course",
      });
    }

    // Fetch course with modules, lessons and user's progress
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              include: {
                progress: {
                  where: { userId },
                  select: {
                    isCompleted: true,
                    completedAt: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Format lessons with current user's progress
    const formattedCourse = {
      ...course,
      modules: course.modules.map((module) => ({
        ...module,
        lessons: module.lessons.map((lesson) => ({
          ...lesson,
          isCompleted: lesson.progress[0]?.isCompleted || false,
          completedAt: lesson.progress[0]?.completedAt || null,
          progress: undefined,
        })),
      })),
    };

    return res.status(200).json({
      success: true,
      message: "Course content fetched successfully",
      data: formattedCourse,
    });
  } catch (error) {
    console.error("Get Course Learning Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateLessonProgress = async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    const userId = req.user.userId;
    const { isCompleted } = req.body;

    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson ID",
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
          select: { courseId: true },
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
        message: "You have not purchased this course",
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
      message: "Lesson progress updated successfully",
      data: progress,
    });
  } catch (error) {
    console.error("Update Lesson Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
