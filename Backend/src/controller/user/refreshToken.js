import prisma from "../../../PrismaClient.js";
import jwt from "jsonwebtoken";
import { createHash } from "crypto";

const hashToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

export const refreshAccessToken = async (req, res) => {
  try {
    // 1. Get Refresh Token from Cookie
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token Missing",
      });
    }

    // 2. Verify Refresh Token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    // 3. Hash Refresh Token
    const tokenHash = hashToken(refreshToken);

    // 4. Check Refresh Token in Database
    const savedToken = await prisma.refreshToken.findUnique({
      where: {
        tokenHash,
      },
    });

    if (!savedToken || savedToken.revokedAt) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token Invalid or Revoked",
      });
    }

    // 5. Check database expiry
    if (savedToken.expiresAt <= new Date()) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token Expired",
      });
    }

    // 6. Check user
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User Not Found or Inactive",
      });
    }

    // 7. Generate New Access Token
    const accessToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      },
    );

    // 8. Cookie Configuration
    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    // 9. Send Response
    return res.status(200).json({
      success: true,
      message: "Access Token Refreshed Successfully",
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Refresh Token",
    });
  }
};
