import prisma from "../../../PrismaClient.js";

const isValidId = (id) => {
  const value = Number(id);
  return Number.isInteger(value) && value > 0;
};

const isValidOrder = (order) => {
  const value = Number(order);
  return Number.isInteger(value) && value >= 0;
};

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

// ADD MODULE
export const addCourseModule = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const { title, description = "", order = 0 } = req.body;

    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Course ID",
      });
    }

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Module title is required",
      });
    }

    if (typeof description !== "string" || !isValidOrder(order)) {
      return res.status(400).json({
        success: false,
        message: "Invalid description or module order",
      });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const module = await prisma.courseModule.create({
      data: {
        title: title.trim(),
        description,
        order: Number(order),
        courseId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Module added successfully",
      data: module,
    });
  } catch (error) {
    return handleError(res, error, "Add Course Module Error:");
  }
};

// GET MODULES BY COURSE
export const getCourseModules = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);

    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Course ID",
      });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const modules = await prisma.courseModule.findMany({
      where: { courseId },
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { order: "asc" },
    });

    return res.status(200).json({
      success: true,
      data: modules,
    });
  } catch (error) {
    return handleError(res, error, "Get Course Modules Error:");
  }
};

// UPDATE MODULE
export const updateCourseModule = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, description, order } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Module ID",
      });
    }

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Module title cannot be empty",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid module description",
      });
    }

    if (order !== undefined && !isValidOrder(order)) {
      return res.status(400).json({
        success: false,
        message: "Invalid module order",
      });
    }

    const module = await prisma.courseModule.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(order !== undefined && { order: Number(order) }),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Module updated successfully",
      data: module,
    });
  } catch (error) {
    return handleError(res, error, "Update Course Module Error:");
  }
};

// DELETE MODULE
export const deleteCourseModule = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Module ID",
      });
    }

    const module = await prisma.courseModule.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Module deleted successfully",
      data: module,
    });
  } catch (error) {
    return handleError(res, error, "Delete Course Module Error:");
  }
};
