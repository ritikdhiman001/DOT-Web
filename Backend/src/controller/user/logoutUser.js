import prisma from "../../../PrismaClient.js";
import { createHash } from "crypto";

const hashToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

export const logoutUser = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  try {
    // 1. Revoke Refresh Token in database
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);

      await prisma.refreshToken.updateMany({
        where: {
          tokenHash,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    // 2. Cookie configuration
    const isProduction = process.env.NODE_ENV === "production";

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    };

    // 3. Clear Access Token Cookie
    res.clearCookie("accessToken", cookieOptions);

    // 4. Clear Refresh Token Cookie
    res.clearCookie("refreshToken", cookieOptions);

    // 5. Send response
    return res.status(200).json({
      success: true,
      message: "Logout Successful",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    // Clear browser cookies even if database operation fails
    const isProduction = process.env.NODE_ENV === "production";

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    };

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(500).json({
      success: false,
      message: "Logout failed. Please try again.",
    });
  }
};
