import prisma from "../../../PrismaClient.js";
import jwt from "jsonwebtoken";
import { createHash } from "crypto";

const hashToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

export const refreshAdminAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies?.adminRefreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Admin Refresh Token Missing",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.ADMIN_REFRESH_TOKEN_SECRET,
    );

    if (decoded.role !== "ADMIN" || !decoded.id) {
      return res.status(403).json({
        success: false,
        message: "Invalid Admin Refresh Token",
      });
    }

    const tokenHash = hashToken(refreshToken);

    const savedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (
      !savedToken ||
      savedToken.revokedAt ||
      savedToken.expiresAt <= new Date() ||
      savedToken.userId !== decoded.id
    ) {
      return res.status(401).json({
        success: false,
        message: "Admin Refresh Token Invalid or Expired",
      });
    }

    const admin = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!admin || admin.role !== "ADMIN" || !admin.isActive) {
      return res.status(403).json({
        success: false,
        message: "Admin Not Found, Inactive or Unauthorized",
      });
    }

    const accessToken = jwt.sign(
      { id: admin.id, role: admin.role },
      process.env.ADMIN_JWT_TOKEN,
      { expiresIn: "15m" },
    );

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("adminAccessToken", accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Admin Access Token Refreshed Successfully",
      admin,
    });
  } catch (error) {
    console.error("Admin Refresh Token Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Admin Refresh Token",
    });
  }
};
