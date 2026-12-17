import jwt from "jsonwebtoken";
import prisma from "../../../PrismaClient.js";
import bcrypt from "bcrypt";
import { createHash, randomUUID } from "crypto";

const hashToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalCourses, totalBlogs] = await prisma.$transaction([
      prisma.user.count(),
      prisma.course.count(),
      prisma.blog.count(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalCourses,
        totalBlogs,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const adminlogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await prisma.user.findUnique({
      where: { email },
    });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin is not found",
      });
    }

    if (admin.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access Denied",
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Admin account is inactive",
      });
    }

    const matchPass = await bcrypt.compare(password, admin.password);

    if (!matchPass) {
      return res.status(401).json({
        success: false,
        message: "Invalid Credentials",
      });
    }

    const accessToken = jwt.sign(
      { id: admin.id, role: admin.role },
      process.env.ADMIN_JWT_TOKEN,
      { expiresIn: "15m" },
    );

    const refreshToken = jwt.sign(
      { id: admin.id, role: admin.role },
      process.env.ADMIN_REFRESH_TOKEN_SECRET,
      {
        expiresIn: "7d",
        jwtid: randomUUID(),
      },
    );

    const tokenHash = hashToken(refreshToken);

    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: admin.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const isProduction = process.env.NODE_ENV === "production";

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    };

    res.cookie("adminAccessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("adminRefreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Admin Login Successfully",
      admin: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
