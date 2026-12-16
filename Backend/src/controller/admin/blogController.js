import prisma from "../../../PrismaClient.js";

// CREATE BLOG
export const addBlog = async (req, res) => {
  try {
    const {
      tag,
      title,
      description,
      content,
      author,
      duration,
      image,
      status,
    } = req.body;

    if (!tag || !title || !description || !author || !content) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required blog fields",
      });
    }

    const blog = await prisma.blog.create({
      data: {
        tag,
        title,
        description,
        content,
        author,
        duration: duration || "5 min read",
        image: image || null,
        status: status || "DRAFT",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Blog added successfully",
      data: blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// GET ALL BLOGS (ADMIN)
export const getBlog = async (req, res) => {
  try {
    const blogData = await prisma.blog.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: blogData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// GET PUBLISHED BLOGS (PUBLIC)
export const getPublishedBlogs = async (req, res) => {
  try {
    const blogData = await prisma.blog.findMany({
      where: {
        status: "PUBLISHED",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: blogData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// GET SINGLE BLOG
export const getSingleBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await prisma.blog.findUnique({
      where: { id },
    });

    if (!blog || blog.status !== "PUBLISHED") {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// UPDATE BLOG
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      author,
      tag,
      duration,
      content,
      image,
      status,
    } = req.body;

    const updatedBlog = await prisma.blog.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(author !== undefined && { author }),
        ...(tag !== undefined && { tag }),
        ...(duration !== undefined && { duration }),
        ...(content !== undefined && { content }),
        ...(image !== undefined && { image }),
        ...(status !== undefined && { status }),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: updatedBlog,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// DELETE BLOG
export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedBlog = await prisma.blog.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
      data: deletedBlog,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: "Blog not found or could not be deleted",
      error: error.message,
    });
  }
};
