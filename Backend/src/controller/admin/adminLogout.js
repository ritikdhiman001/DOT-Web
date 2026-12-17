import prisma from "../../../PrismaClient.js";
import jwt from "jsonwebtoken";
import { createHash } from "crypto";

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export const adminLogout = async (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };

  try {
    const refreshToken = req.cookies?.adminRefreshToken;

    if (refreshToken) {
      try {
        // Verify Admin Refresh Token
        const decoded = jwt.verify(
          refreshToken,
          process.env.ADMIN_REFRESH_TOKEN_SECRET,
        );

        if (decoded.role === "ADMIN" && decoded.id) {
          const tokenHash = hashToken(refreshToken);

          // Check token in database
          const savedToken = await prisma.refreshToken.findUnique({
            where: { tokenHash },
          });

          // Revoke only the valid token belonging to this Admin
          if (
            savedToken &&
            savedToken.userId === decoded.id &&
            !savedToken.revokedAt &&
            savedToken.expiresAt > new Date()
          ) {
            await prisma.refreshToken.update({
              where: { tokenHash },
              data: { revokedAt: new Date() },
            });
          }
        }
      } catch (tokenError) {
        console.log("Admin Refresh Token Already Invalid or Expired");
      }
    }

    // Clear Admin Cookies
    res.clearCookie("adminAccessToken", cookieOptions);
    res.clearCookie("adminRefreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Admin Logout Successfully",
    });
  } catch (error) {
    console.error("Admin Logout Error:", error);

    res.clearCookie("adminAccessToken", cookieOptions);
    res.clearCookie("adminRefreshToken", cookieOptions);

    return res.status(500).json({
      success: false,
      message: "Admin Logout Failed",
    });
  }
};
